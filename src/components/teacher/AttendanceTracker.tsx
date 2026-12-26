import React, { useEffect, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  Check,
  Users,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatGroupSchedule, getGroupSchedule } from '../../lib/groupSchedule';
import { AttendanceStatus } from '../../types';
import { getAvatarDisplayUrl } from '../../lib/avatars';
import { getAccessibleGroupIds } from '../../lib/roles';
import { confirmMutation } from '../../lib/confirmMutation';

export const AttendanceTracker: React.FC = () => {
  const { currentUser } = useAuth();
  const { groups, enrollments, allUsers, attendance, markAttendance } = useData();
  const { t, language } = useLanguage();
  const weekdays = [
    t('weekday_monday'), t('weekday_tuesday'), t('weekday_wednesday'), t('weekday_thursday'),
    t('weekday_friday'), t('weekday_saturday'), t('weekday_sunday')
  ];
  const displaySchedule = (group: NonNullable<typeof selectedGroup>) => getGroupSchedule(group)
    ? formatGroupSchedule(group, weekdays)
    : t('schedule_legacy_fallback', { schedule: group.schedule });
  const accessibleGroupIds = getAccessibleGroupIds(currentUser, groups);

  // Isolated groups for this teacher or assigned assistant
  const myGroups = groups.filter(g => accessibleGroupIds.includes(g.id));
  const [selectedGroupId, setSelectedGroupId] = useState<string>(myGroups[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (myGroups.length && !myGroups.some(group => group.id === selectedGroupId)) {
      setSelectedGroupId(myGroups[0].id);
    }
  }, [myGroups, selectedGroupId]);

  // Students in selected group
  const groupStudentIds = enrollments
    .filter(e => e.group_id === selectedGroupId)
    .map(e => e.student_id);
  const enrolledStudents = allUsers.filter(u => groupStudentIds.includes(u.id));

  // Get current status for student on selectedDate
  const getStudentStatus = (studentId: string): AttendanceStatus | null => {
    const record = attendance.find(
      a => a.group_id === selectedGroupId && a.student_id === studentId && a.date === selectedDate
    );
    return record?.status || null;
  };

  const handleSetStatus = async (studentId: string, status: AttendanceStatus) => {
    const student = enrolledStudents.find(item => item.id === studentId);
    if (!confirmMutation(language, 'save', `${student?.full_name || ''} · ${selectedDate}`)) return;
    setSaveErrorMsg(null);
    try {
      await markAttendance(selectedGroupId, studentId, selectedDate, status);
    } catch (error) {
      setSaveErrorMsg(error instanceof Error ? error.message : 'Could not save attendance.');
    }
  };

  const handleMarkAllPresent = async () => {
    if (!confirmMutation(language, 'save', `${selectedGroup?.name || ''} · ${selectedDate}`)) return;
    setSaveErrorMsg(null);
    try {
      await Promise.all(enrolledStudents.map(student =>
        markAttendance(selectedGroupId, student.id, selectedDate, 'present')
      ));
      setSaveSuccessMsg(
        language === 'uz'
          ? `${selectedDate} sanasi uchun barcha o‘quvchilar "Hozir" deb belgilandi.`
          : `All students marked Present for ${selectedDate}`
      );
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    } catch (error) {
      setSaveErrorMsg(error instanceof Error ? error.message : 'Could not save attendance.');
    }
  };

  const selectedGroup = myGroups.find(g => g.id === selectedGroupId);

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950/30 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl shadow-emerald-950/20">
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <CalendarCheck className="w-3.5 h-3.5" />
                {language === 'uz' ? 'Davomat Nazorati' : 'Attendance Registry'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2 flex items-center gap-2.5">
              {t('attendance_tracker_title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t('attendance_tracker_subtitle')}
            </p>
          </div>

          {enrolledStudents.length > 0 && (
            <button
              onClick={handleMarkAllPresent}
              className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] self-start sm:self-auto shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{t('mark_all_present')}</span>
            </button>
          )}
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-bold flex items-center gap-2.5 shadow-lg shadow-emerald-950/20">
          <Check className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}
      {saveErrorMsg && (
        <div role="alert" className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs font-bold text-rose-300 shadow-lg shadow-rose-950/20">
          {saveErrorMsg}
        </div>
      )}

      {/* Group & Date Selectors */}
      <div className="rounded-3xl bg-slate-900/80 p-5 sm:p-6 border border-slate-800 backdrop-blur-xl grid grid-cols-1 md:grid-cols-2 gap-4 items-center shadow-xl">
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">
            {t('select_cohort_group')}
          </label>
          <select
            value={selectedGroupId}
            onChange={e => setSelectedGroupId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
          >
            {myGroups.map(g => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.course_name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">
            {t('attendance_date')}
          </label>
          <div className="relative">
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Attendance Roster Table */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-2xl backdrop-blur-xl">
        <div className="p-5 border-b border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              {selectedGroup?.name || (language === 'uz' ? 'Guruh O‘quvchilari Ro‘yxati' : 'Class Roster')}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              <span>{language === 'uz' ? 'Sana:' : 'Date:'} </span>
              <span className="text-emerald-400 font-bold">{selectedDate}</span>
              <span className="text-slate-600"> • </span>
              <span>{language === 'uz' ? 'Jadval:' : 'Schedule:'} </span>
              <span className="text-slate-300 font-semibold">{selectedGroup ? displaySchedule(selectedGroup) : ''}</span>
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-900 text-slate-300 border border-slate-800 self-start sm:self-auto">
            {enrolledStudents.length} {language === 'uz' ? 'nafar o‘quvchi' : 'Students Enrolled'}
          </span>
        </div>

        {enrolledStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            {language === 'uz'
              ? 'Bu guruhga hali o‘quvchilar biriktirilmagan. Guruhga talabalarni biriktirish uchun Admin bo‘limiga murojaat qiling.'
              : 'No students enrolled in this group. Enroll students in Admin > Account Management.'}
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {enrolledStudents.map(student => {
              const currentStatus = getStudentStatus(student.id);

              return (
                <div
                  key={student.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={getAvatarDisplayUrl(student.avatar_url)}
                      alt={student.full_name}
                      className="w-11 h-11 rounded-full border border-slate-700 object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate max-w-[220px] sm:max-w-md">{student.full_name}</p>
                      <p className="text-xs text-slate-400 truncate max-w-[220px] sm:max-w-md">{student.email}</p>
                    </div>
                  </div>

                  {/* Attendance status toggles: 3-column touch bar on mobile, flex row on tablet/desktop */}
                  <div className="grid grid-cols-3 gap-1.5 w-full sm:w-auto sm:flex sm:items-center sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleSetStatus(student.id, 'present')}
                      className={`px-2 sm:px-3.5 py-2.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all touch-manipulation active:scale-95 ${
                        currentStatus === 'present'
                          ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 ring-1 ring-emerald-400'
                          : 'bg-slate-950 text-slate-400 hover:text-emerald-300 hover:bg-emerald-950/20 border border-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('att_present')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSetStatus(student.id, 'late')}
                      className={`px-2 sm:px-3.5 py-2.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all touch-manipulation active:scale-95 ${
                        currentStatus === 'late'
                          ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 ring-1 ring-amber-400'
                          : 'bg-slate-950 text-slate-400 hover:text-amber-300 hover:bg-amber-950/20 border border-slate-800'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('att_late')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSetStatus(student.id, 'absent')}
                      className={`px-2 sm:px-3.5 py-2.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all touch-manipulation active:scale-95 ${
                        currentStatus === 'absent'
                          ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30 ring-1 ring-rose-400'
                          : 'bg-slate-950 text-slate-400 hover:text-rose-300 hover:bg-rose-950/20 border border-slate-800'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('att_absent')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
