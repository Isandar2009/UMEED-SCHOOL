import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  Download,
  Edit3,
  Search,
  Users,
  X
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { TranslationKey, useLanguage } from '../../context/LanguageContext';
import { AttendanceRecord, AttendanceStatus, Group } from '../../types';
import { formatDate } from '../../lib/date';
import { confirmMutation } from '../../lib/confirmMutation';
import {
  AttendanceRange,
  escapeCsvCell,
  getAttendanceDateRange,
  getAttendancePercentage,
  getConsecutiveAbsenceCounts,
  toDateKey
} from '../../lib/attendance';
import { StatCard } from '../common/StatCard';

export const ManagerAttendance: React.FC = () => {
  const {
    allUsers,
    attendance,
    attendanceLoading,
    groups,
    updateAttendanceRecord
  } = useData();
  const { t, language } = useLanguage();
  const today = toDateKey(new Date());
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [range, setRange] = useState<AttendanceRange>('month');
  const [customStart, setCustomStart] = useState(today);
  const [customEnd, setCustomEnd] = useState(today);
  const [studentQuery, setStudentQuery] = useState('');
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [editStatus, setEditStatus] = useState<AttendanceStatus>('present');
  const [editNote, setEditNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const userById = useMemo(() => new Map(allUsers.map(user => [user.id, user])), [allUsers]);
  const groupById = useMemo(() => new Map(groups.map(group => [group.id, group])), [groups]);
  const teacherOptions = useMemo(() => allUsers.filter(user => user.role === 'teacher')
    .sort((a, b) => a.full_name.localeCompare(b.full_name)), [allUsers]);
  const subjects = useMemo(() => [...new Set(groups.map(group => group.course_name).filter(Boolean))].sort(), [groups]);

  const baseRecords = useMemo(() => attendance.filter(record => {
    const group = groupById.get(record.group_id);
    if (selectedGroup && record.group_id !== selectedGroup) return false;
    if (selectedSubject && group?.course_name !== selectedSubject) return false;
    if (selectedTeacher && group?.teacher_id !== selectedTeacher) return false;
    if (studentQuery.trim()) {
      const name = userById.get(record.student_id)?.full_name || record.student_name || '';
      if (!name.toLocaleLowerCase().includes(studentQuery.trim().toLocaleLowerCase())) return false;
    }
    return true;
  }), [attendance, groupById, selectedGroup, selectedSubject, selectedTeacher, studentQuery, userById]);

  const dateRange = useMemo(() => getAttendanceDateRange(range, new Date(), customStart, customEnd), [
    range, customStart, customEnd
  ]);
  const filteredRecords = useMemo(() => baseRecords
    .filter(record => record.date >= dateRange.start && record.date <= dateRange.end)
    .sort((a, b) => b.date.localeCompare(a.date) ||
      (userById.get(a.student_id)?.full_name || '').localeCompare(userById.get(b.student_id)?.full_name || '')),
  [baseRecords, dateRange, userById]);

  const todayRecords = baseRecords.filter(record => record.date === today);
  const presentCount = filteredRecords.filter(record => record.status === 'present').length;
  const absentCount = filteredRecords.filter(record => record.status === 'absent').length;
  const lateCount = filteredRecords.filter(record => record.status === 'late').length;
  const absenceStreaks = useMemo(() => getConsecutiveAbsenceCounts(
    baseRecords.filter(record => record.date <= today)
  ), [baseRecords, today]);
  const studentsWithLongStreak = new Set(
    [...absenceStreaks.entries()]
      .filter(([, count]) => count >= 3)
      .map(([key]) => key.slice(key.indexOf(':') + 1))
  ).size;

  const groupMonthlyRecords = useMemo(() => {
    const monthStart = `${today.slice(0, 7)}-01`;
    return baseRecords.filter(record => record.date >= monthStart && record.date <= today);
  }, [baseRecords, today]);
  const monthlyGroups = groups.filter(group =>
    (!selectedGroup || group.id === selectedGroup) &&
    (!selectedSubject || group.course_name === selectedSubject) &&
    (!selectedTeacher || group.teacher_id === selectedTeacher)
  );
  const lowAttendance = useMemo(() => {
    const byStudentGroup = new Map<string, AttendanceRecord[]>();
    filteredRecords.forEach(record => {
      const key = `${record.group_id}:${record.student_id}`;
      byStudentGroup.set(key, [...(byStudentGroup.get(key) || []), record]);
    });
    return [...byStudentGroup.entries()]
      .map(([key, records]) => ({
        key,
        studentName: userById.get(records[0].student_id)?.full_name || records[0].student_name || '',
        groupName: groupById.get(records[0].group_id)?.name || '',
        percentage: getAttendancePercentage(records)
      }))
      .filter(item => item.percentage < 70)
      .sort((a, b) => a.percentage - b.percentage || a.studentName.localeCompare(b.studentName));
  }, [filteredRecords, groupById, userById]);

  const getStatusLabel = (status: AttendanceStatus) => {
    const keys: Record<AttendanceStatus, TranslationKey> = {
      present: 'attendance_present_label',
      absent: 'attendance_absent_label',
      late: 'attendance_late_label',
      excused: 'attendance_excused_label'
    };
    return t(keys[status]);
  };
  const getSubjectLabel = (subject?: string) => {
    if (subject === 'English') return t('course_english_name');
    if (subject === 'SAT') return t('course_sat_name');
    if (subject === 'Mathematics') return t('course_mathematics');
    if (subject === 'Computer Literacy') return t('course_computer_literacy');
    return subject || '—';
  };
  const formatAttendanceDate = (date: string) => formatDate(new Date(`${date}T00:00:00`), 'short', language);

  const openEditor = (record: AttendanceRecord) => {
    setEditingRecord(record);
    setEditStatus(record.status);
    setEditNote(record.note || '');
    setSaveError('');
  };

  const saveCorrection = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingRecord) return;
    if (!confirmMutation(language, 'save', `${editingRecord.student_name || ''} · ${formatAttendanceDate(editingRecord.date)}`)) return;
    setSaveError('');
    setIsSaving(true);
    try {
      await updateAttendanceRecord(editingRecord.id, editStatus, editNote);
      setEditingRecord(null);
      setSaveSuccess(true);
      window.setTimeout(() => setSaveSuccess(false), 3500);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : t('attendance_save_error'));
    } finally {
      setIsSaving(false);
    }
  };

  const exportCsv = () => {
    const headers = [
      t('attendance_student'),
      t('attendance_group'),
      t('attendance_date'),
      t('attendance_status'),
      t('attendance_marked_by'),
      t('attendance_note')
    ];
    const rows = filteredRecords.map(record => [
      userById.get(record.student_id)?.full_name || record.student_name || '',
      groupById.get(record.group_id)?.name || '',
      record.date,
      getStatusLabel(record.status),
      userById.get(record.marked_by || '')?.full_name || record.marked_by_name || '',
      record.note || ''
    ]);
    const csv = [headers, ...rows].map(row => row.map(escapeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${t('attendance_export_filename')}-${today}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const statusOptions = [
    ['present', 'attendance_present_label'],
    ['absent', 'attendance_absent_label'],
    ['late', 'attendance_late_label'],
    ['excused', 'attendance_excused_label']
  ] as const;

  return (
    <div className="min-w-0 space-y-6 pb-12">
      <header className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-emerald-950/30 to-slate-900 p-5 shadow-xl sm:p-7">
        <div className="relative flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <CalendarCheck className="h-4 w-4" />
              {t('nav_manager_attendance')}
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
              {t('manager_attendance_title')}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
              {t('manager_attendance_subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            disabled={attendanceLoading || filteredRecords.length === 0}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200 transition-colors hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {t('attendance_export_csv')}
          </button>
        </div>
      </header>

      {saveSuccess && (
        <div role="status" className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          {t('attendance_update_success')}
        </div>
      )}

      <section aria-label={t('attendance_monthly_summary')} className="grid auto-rows-fr grid-cols-2 items-stretch gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
        <StatCard title={t('attendance_today_rate')} value={attendanceLoading ? '—' : `${getAttendancePercentage(todayRecords)}%`} subtext={t('attendance_range_today')} icon={CalendarCheck} color="emerald" />
        <StatCard title={t('attendance_total_present')} value={attendanceLoading ? '—' : presentCount} subtext={t('attendance_records_title')} icon={Users} color="indigo" />
        <StatCard title={t('attendance_total_absent')} value={attendanceLoading ? '—' : absentCount} subtext={t('attendance_records_title')} icon={Users} color="rose" />
        <StatCard title={t('attendance_total_late')} value={attendanceLoading ? '—' : lateCount} subtext={t('attendance_records_title')} icon={CalendarCheck} color="amber" />
        <StatCard title={t('attendance_absence_streaks')} value={attendanceLoading ? '—' : studentsWithLongStreak} subtext={t('attendance_student')} icon={Users} color="purple" />
      </section>

      <section aria-label={t('attendance_filter_period')} className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:grid-cols-2 lg:grid-cols-8">
        <FilterField label={t('attendance_filter_group')}>
          <select value={selectedGroup} onChange={event => setSelectedGroup(event.target.value)} className={selectClass}>
            <option value="">{t('attendance_all_groups')}</option>
            {groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
          </select>
        </FilterField>
        <FilterField label={t('attendance_filter_subject')}>
          <select value={selectedSubject} onChange={event => setSelectedSubject(event.target.value)} className={selectClass}>
            <option value="">{t('attendance_all_subjects')}</option>
            {subjects.map(subject => <option key={subject} value={subject}>{getSubjectLabel(subject)}</option>)}
          </select>
        </FilterField>
        <FilterField label={t('attendance_filter_teacher')}>
          <select value={selectedTeacher} onChange={event => setSelectedTeacher(event.target.value)} className={selectClass}>
            <option value="">{t('attendance_all_teachers')}</option>
            {teacherOptions.map(teacher => <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>)}
          </select>
        </FilterField>
        <FilterField label={t('attendance_filter_period')}>
          <select value={range} onChange={event => setRange(event.target.value as AttendanceRange)} className={selectClass}>
            <option value="today">{t('attendance_range_today')}</option>
            <option value="week">{t('attendance_range_week')}</option>
            <option value="month">{t('attendance_range_month')}</option>
            <option value="custom">{t('attendance_range_custom')}</option>
          </select>
        </FilterField>
        <div className={`grid grid-cols-1 gap-2 sm:col-span-2 sm:grid-cols-2 lg:col-span-2 ${range === 'custom' ? '' : 'hidden'}`}>
          <FilterField label={t('attendance_start_date')}>
            <input type="date" value={customStart} onChange={event => setCustomStart(event.target.value)} className={selectClass} />
          </FilterField>
          <FilterField label={t('attendance_end_date')}>
            <input type="date" value={customEnd} onChange={event => setCustomEnd(event.target.value)} className={selectClass} />
          </FilterField>
        </div>
        <FilterField label={t('attendance_search_student')} className="sm:col-span-2 lg:col-span-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={studentQuery} onChange={event => setStudentQuery(event.target.value)} placeholder={t('attendance_search_student')} className={`${selectClass} pl-9`} />
          </div>
        </FilterField>
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
        <div className="flex flex-col gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-white">{t('attendance_records_title')}</h2>
            <p className="mt-1 text-xs text-slate-400">
              {formatAttendanceDate(dateRange.start)} – {formatAttendanceDate(dateRange.end)}
            </p>
          </div>
          <span className="self-start rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-300 sm:self-auto">
            {filteredRecords.length}
          </span>
        </div>
        {attendanceLoading ? (
          <div aria-label={t('attendance_loading')} className="space-y-3 p-4">
            {[0, 1, 2].map(item => <div key={item} className="h-24 animate-pulse rounded-xl bg-slate-800/70" />)}
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-slate-400">{t('attendance_no_records')}</div>
        ) : (
          <>
            <div className="space-y-3 p-3 xl:hidden">
              {filteredRecords.map(record => (
                <AttendanceRecordCard
                  key={record.id}
                  record={record}
                  group={groupById.get(record.group_id)}
                  studentName={userById.get(record.student_id)?.full_name || record.student_name || ''}
                  markerName={userById.get(record.marked_by || '')?.full_name || record.marked_by_name || ''}
                  updatedByName={userById.get(record.updated_by || '')?.full_name || record.updated_by_name || ''}
                  formatDate={formatAttendanceDate}
                  getStatusLabel={getStatusLabel}
                  onEdit={openEditor}
                  t={t}
                />
              ))}
            </div>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full table-fixed text-left text-xs">
                <thead className="bg-slate-950/70 text-[10px] uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="w-[18%] px-4 py-3">{t('attendance_student')}</th>
                    <th className="w-[16%] px-4 py-3">{t('attendance_group')}</th>
                    <th className="w-[12%] px-4 py-3">{t('attendance_date')}</th>
                    <th className="w-[13%] px-4 py-3">{t('attendance_status')}</th>
                    <th className="w-[16%] px-4 py-3">{t('attendance_marked_by')}</th>
                    <th className="w-[15%] px-4 py-3">{t('attendance_note')}</th>
                    <th className="w-[10%] px-3 py-3 text-right">{t('attendance_actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredRecords.map(record => (
                    <tr key={record.id} className="align-top text-slate-300 hover:bg-slate-800/30">
                      <td className="break-words px-4 py-3 font-semibold text-white">{userById.get(record.student_id)?.full_name || record.student_name}</td>
                      <td className="break-words px-4 py-3">{groupById.get(record.group_id)?.name || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatAttendanceDate(record.date)}</td>
                      <td className="px-4 py-3"><AttendanceStatusBadge status={record.status} label={getStatusLabel(record.status)} /></td>
                      <td className="break-words px-4 py-3">
                        {userById.get(record.marked_by || '')?.full_name || record.marked_by_name || '—'}
                        {record.updated_at && record.updated_by && (
                          <span className="mt-1 block text-[10px] text-slate-500">
                            {t('attendance_updated_by')}: {userById.get(record.updated_by)?.full_name || record.updated_by_name || '—'}
                          </span>
                        )}
                      </td>
                      <td className="break-words px-4 py-3">{record.note || '—'}</td>
                      <td className="px-3 py-3 text-right">
                        <button type="button" onClick={() => openEditor(record)} aria-label={t('attendance_edit_record')} title={t('attendance_edit_record')} className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-950 text-indigo-300 hover:border-indigo-500/50 hover:bg-indigo-500/10">
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
          <h2 className="font-bold text-white">{t('attendance_group_monthly_title')}</h2>
          <p className="mt-1 text-xs text-slate-400">{formatDate(new Date(`${today.slice(0, 7)}-01T00:00:00`), 'month-year', language)}</p>
          {attendanceLoading ? (
            <div className="mt-4 h-24 animate-pulse rounded-xl bg-slate-800/70" />
          ) : monthlyGroups.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">{t('attendance_no_records')}</p>
          ) : (
            <div className="mt-4 space-y-3">
              {monthlyGroups.map(group => {
                const records = groupMonthlyRecords.filter(record => record.group_id === group.id);
                return (
                  <div key={group.id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-white">{group.name}</p>
                        <p className="mt-1 text-xs text-slate-400">{getSubjectLabel(group.course_name)} · {t('attendance_records_count', { count: records.length })}</p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-sm font-bold text-emerald-300">
                        {getAttendancePercentage(records)}%
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${getAttendancePercentage(records)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-bold text-white">{t('attendance_low_students_title')}</h2>
              <p className="mt-1 text-xs text-slate-400">{formatAttendanceDate(dateRange.start)} – {formatAttendanceDate(dateRange.end)}</p>
            </div>
            <span className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-300">{lowAttendance.length}</span>
          </div>
          {attendanceLoading ? (
            <div className="mt-4 h-24 animate-pulse rounded-xl bg-slate-800/70" />
          ) : lowAttendance.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">{t('attendance_no_low_students')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-800/80">
              {lowAttendance.map(item => (
                <li key={item.key} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-white">{item.studentName}</p>
                    <p className="mt-0.5 break-words text-xs text-slate-400">{item.groupName}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-rose-500/10 px-2.5 py-1 text-sm font-bold text-rose-300">{item.percentage}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {editingRecord && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={event => {
          if (event.target === event.currentTarget && !isSaving) setEditingRecord(null);
        }}>
          <form onSubmit={saveCorrection} role="dialog" aria-modal="true" aria-labelledby="attendance-edit-title" className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-700 bg-slate-900 p-5 shadow-2xl sm:rounded-2xl sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 id="attendance-edit-title" className="text-lg font-bold text-white">{t('attendance_edit_title')}</h2>
                <p className="mt-1 break-words text-xs text-slate-400">
                  {userById.get(editingRecord.student_id)?.full_name || editingRecord.student_name} · {formatAttendanceDate(editingRecord.date)}
                </p>
              </div>
              <button type="button" onClick={() => setEditingRecord(null)} disabled={isSaving} aria-label={t('attendance_cancel')} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50">
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mb-4 block text-xs font-semibold text-slate-300">
              {t('attendance_status')}
              <select value={editStatus} onChange={event => setEditStatus(event.target.value as AttendanceStatus)} className={`${selectClass} mt-1.5`}>
                {statusOptions.map(([value, key]) => <option key={value} value={value}>{t(key)}</option>)}
              </select>
            </label>
            <label className="mb-5 block text-xs font-semibold text-slate-300">
              {t('attendance_note')}
              <textarea value={editNote} onChange={event => setEditNote(event.target.value)} maxLength={500} rows={4} className={`${selectClass} mt-1.5 resize-y`} />
              <span className="mt-1 block text-right text-[10px] font-normal text-slate-500">{editNote.length}/500</span>
            </label>
            {editingRecord.updated_at && (
              <p className="mb-4 rounded-lg border border-slate-800 bg-slate-950/50 p-3 text-xs text-slate-400">
                {t('attendance_updated_by')}: {userById.get(editingRecord.updated_by || '')?.full_name || '—'} · {formatDate(new Date(editingRecord.updated_at), 'date-time', language)}
              </p>
            )}
            {saveError && <p role="alert" className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-200">{saveError}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setEditingRecord(null)} disabled={isSaving} className="rounded-xl border border-slate-700 px-4 py-3 text-xs font-bold text-slate-300 hover:bg-slate-800 disabled:opacity-50">{t('attendance_cancel')}</button>
              <button type="submit" disabled={isSaving} className="rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50">
                {isSaving ? t('attendance_saving') : t('attendance_save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const selectClass = 'w-full min-w-0 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white outline-none transition-colors focus:border-indigo-500';

const FilterField: React.FC<{ label: string; className?: string; children: React.ReactNode }> = ({
  label, className = '', children
}) => (
  <label className={`block min-w-0 text-[11px] font-semibold text-slate-400 ${className}`}>
    <span className="mb-1.5 block">{label}</span>
    {children}
  </label>
);

const AttendanceStatusBadge: React.FC<{ status: AttendanceStatus; label: string }> = ({ status, label }) => {
  const styles: Record<AttendanceStatus, string> = {
    present: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    absent: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    late: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    excused: 'border-sky-500/30 bg-sky-500/10 text-sky-300'
  };
  return <span className={`inline-flex max-w-full rounded-full border px-2.5 py-1 text-center text-[11px] font-semibold ${styles[status]}`}>{label}</span>;
};

const AttendanceRecordCard: React.FC<{
  record: AttendanceRecord;
  group?: Group;
  studentName: string;
  markerName: string;
  updatedByName: string;
  formatDate: (date: string) => string;
  getStatusLabel: (status: AttendanceStatus) => string;
  onEdit: (record: AttendanceRecord) => void;
  t: (key: TranslationKey) => string;
}> = ({ record, group, studentName, markerName, updatedByName, formatDate, getStatusLabel, onEdit, t }) => (
  <article className="min-w-0 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
    <div className="flex min-w-0 items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="break-words text-sm font-bold text-white">{studentName}</h3>
        <p className="mt-1 break-words text-xs text-slate-400">{group?.name || '—'}</p>
      </div>
      <AttendanceStatusBadge status={record.status} label={getStatusLabel(record.status)} />
    </div>
    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-slate-800 pt-3 text-xs">
      <div><dt className="text-slate-500">{t('attendance_date')}</dt><dd className="mt-0.5 text-slate-300">{formatDate(record.date)}</dd></div>
      <div><dt className="text-slate-500">{t('attendance_marked_by')}</dt><dd className="mt-0.5 break-words text-slate-300">{markerName || '—'}</dd></div>
      <div className="col-span-2"><dt className="text-slate-500">{t('attendance_note')}</dt><dd className="mt-0.5 break-words text-slate-300">{record.note || '—'}</dd></div>
      {record.updated_at && record.updated_by && <div className="col-span-2"><dt className="text-slate-500">{t('attendance_updated_by')}</dt><dd className="mt-0.5 break-words text-slate-300">{updatedByName || '—'}</dd></div>}
    </dl>
    <button type="button" onClick={() => onEdit(record)} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-xs font-semibold text-indigo-300 hover:border-indigo-500/50 hover:bg-indigo-500/10">
      <Edit3 className="h-3.5 w-3.5" />
      {t('attendance_edit_record')}
    </button>
  </article>
);
