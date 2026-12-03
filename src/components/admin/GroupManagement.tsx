import React, { useEffect, useState } from 'react';
import {
  FolderTree,
  Plus,
  Users,
  Calendar,
  Check,
  X,
  BookOpen,
  Sparkles,
  ChevronRight,
  Clock,
  GraduationCap
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatGroupSchedule, getGroupSchedule } from '../../lib/groupSchedule';

export const GroupManagement: React.FC = () => {
  const { courses, groups, allUsers, createGroup, enrollments } = useData();
  const { t } = useLanguage();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [teacherId, setTeacherId] = useState('');
  const [name, setName] = useState('');
  const [scheduleDays, setScheduleDays] = useState<number[]>([]);
  const [scheduleStartTime, setScheduleStartTime] = useState('');
  const [scheduleEndTime, setScheduleEndTime] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const teachers = allUsers.filter(u => (u.role === 'teacher' || u.role === 'teacher_assistant') && u.is_active !== false);

  useEffect(() => {
    if (courses.length && !courses.some(course => course.id === courseId)) {
      setCourseId(courses[0].id);
    }
  }, [courseId, courses]);

  const getCourseName = (courseName: string) => {
    const courseKeys: Record<string, Parameters<typeof t>[0]> = {
      English: 'course_english_name',
      SAT: 'course_sat_name',
      Mathematics: 'course_mathematics',
      'Computer Literacy': 'course_computer_literacy'
    };
    const key = courseKeys[courseName];
    return key ? t(key) : courseName;
  };

  const getCourseDescription = (courseName: string) => {
    const descriptionKeys: Record<string, Parameters<typeof t>[0]> = {
      English: 'course_english_description',
      SAT: 'course_sat_description',
      Mathematics: 'course_mathematics_description',
      'Computer Literacy': 'course_computer_literacy_description'
    };
    const key = descriptionKeys[courseName];
    return key ? t(key) : '';
  };

  const weekdays = [
    t('weekday_monday'),
    t('weekday_tuesday'),
    t('weekday_wednesday'),
    t('weekday_thursday'),
    t('weekday_friday'),
    t('weekday_saturday'),
    t('weekday_sunday')
  ];
  const weekdayKeys = [
    'weekday_monday', 'weekday_tuesday', 'weekday_wednesday', 'weekday_thursday',
    'weekday_friday', 'weekday_saturday', 'weekday_sunday'
  ] as const;
  const toggleScheduleDay = (day: number) => {
    setScheduleDays(current => current.includes(day)
      ? current.filter(item => item !== day)
      : [...current, day].sort((first, second) => first - second));
  };

  const formatSchedule = (group: (typeof groups)[number]) => {
    if (!getGroupSchedule(group)) {
      return t('schedule_legacy_fallback', { schedule: group.schedule });
    }
    return formatGroupSchedule(group, weekdays);
  };

  const courseMeta: Record<string, { icon: string; accent: string; badge: string; bg: string }> = {
    English: {
      icon: '🇬🇧',
      accent: 'from-indigo-500/20 via-slate-900 to-slate-950',
      badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      bg: 'border-indigo-500/20 hover:border-indigo-500/40'
    },
    SAT: {
      icon: '🎯',
      accent: 'from-purple-500/20 via-slate-900 to-slate-950',
      badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      bg: 'border-purple-500/20 hover:border-purple-500/40'
    },
    Mathematics: {
      icon: '📐',
      accent: 'from-emerald-500/20 via-slate-900 to-slate-950',
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      bg: 'border-emerald-500/20 hover:border-emerald-500/40'
    },
    'Computer Literacy': {
      icon: '💻',
      accent: 'from-cyan-500/20 via-slate-900 to-slate-950',
      badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      bg: 'border-cyan-500/20 hover:border-cyan-500/40'
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !courseId || !scheduleStartTime || !scheduleEndTime) return;
    if (!scheduleDays.length) {
      setErrorMsg(t('select_schedule_days'));
      return;
    }
    if (scheduleEndTime <= scheduleStartTime) {
      setErrorMsg(t('schedule_end_after_start'));
      return;
    }

    setErrorMsg(null);
    try {
      await createGroup({
        course_id: courseId,
        teacher_id: teacherId,
        name,
        schedule: `${scheduleDays.join(',')} • ${scheduleStartTime}-${scheduleEndTime}`,
        schedule_days: scheduleDays,
        schedule_start_time: scheduleStartTime,
        schedule_end_time: scheduleEndTime
      });

      setSuccessMsg(t('group_created_successfully', { name }));
      setIsCreateModalOpen(false);
      setName('');
      setScheduleDays([]);
      setScheduleStartTime('');
      setScheduleEndTime('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : t('group_create_failed'));
    }
  };

  const getStudentCount = (groupId: string) => {
    return enrollments.filter(e => e.group_id === groupId).length;
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl shadow-indigo-950/20">
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                <FolderTree className="w-3.5 h-3.5" />
                {t('group_governance')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2 flex items-center gap-2.5">
              {t('course_groups_management')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t('course_group_description')}
            </p>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t('create_new_group')}</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-bold flex items-center gap-2.5 shadow-lg shadow-emerald-950/20">
          <Check className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs font-bold text-rose-300 shadow-lg shadow-rose-950/20">
          {errorMsg}
        </div>
      )}

      {/* 4 Core Courses Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {courses.map(course => {
          const courseGroups = groups.filter(g => g.course_id === course.id || g.course_name === course.name);
          const totalEnrollments = courseGroups.reduce((acc, g) => acc + getStudentCount(g.id), 0);
          const meta = courseMeta[course.name] || courseMeta.English;

          return (
            <div
              key={course.id}
              className={`rounded-3xl bg-gradient-to-b ${meta.accent} p-6 border ${meta.bg} backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{meta.icon}</span>
                  <span className="text-xs text-slate-300 font-bold bg-slate-900/80 px-2.5 py-1 rounded-xl border border-slate-700/60">
                    {courseGroups.length} {t(courseGroups.length === 1 ? 'group_label' : 'groups_label')}
                  </span>
                </div>

                <h4 className="text-lg font-black text-white mt-3 tracking-tight">{getCourseName(course.name)}</h4>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {getCourseDescription(course.name)}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">{t('total_students_label')}</span>
                <span className="font-mono font-black text-white text-sm bg-slate-950/60 px-2.5 py-0.5 rounded-lg border border-slate-800">
                  {t('students_count', { count: totalEnrollments })}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Groups Grid List */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-400" />
            {t('all_active_cohorts')}
          </h3>
          <span className="text-xs text-slate-400 font-medium">
            {t('group_count_active', { count: groups.length })}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map(group => {
            const count = getStudentCount(group.id);
            const meta = courseMeta[group.course_name || 'English'] || courseMeta.English;

            return (
              <div
                key={group.id}
                className="rounded-3xl bg-slate-900/80 p-6 border border-slate-800 backdrop-blur-xl shadow-xl hover:border-slate-700 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border uppercase tracking-wider ${meta.badge}`}>
                      {getCourseName(group.course_name || '')}
                    </span>
                    <span className="text-xs font-bold text-slate-300 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      {t('students_count', { count })}
                    </span>
                  </div>

                  <h4 className="text-base font-black text-white tracking-tight leading-snug">{group.name}</h4>

                  <div className="mt-4 space-y-2 text-xs text-slate-400 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">{t('teacher_label')}</span>
                      <span className="font-bold text-slate-200">
                        {group.teacher_name || t('unassigned')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-800/80">
                      <span className="text-slate-500 font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {t('weekly_schedule')}
                      </span>
                      <span className="max-w-[200px] text-right font-semibold text-slate-300">
                        {formatSchedule(group)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {t('active_session')}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">ID: {group.id.slice(0, 8)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Create Group Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700 p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                {t('create_new_course_group')}
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={event => void handleCreateGroup(event)} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('core_course_subject')}
                </label>
                <select
                  value={courseId}
                  onChange={e => setCourseId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {getCourseName(c.name)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('group_name_label')}
                </label>
                <input
                  type="text"
                  placeholder={t('group_name_placeholder')}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('assign_teacher')}
                </label>
                <select
                  value={teacherId}
                  onChange={e => setTeacherId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="">{t('unassigned')}</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.full_name} ({teacher.email})
                    </option>
                  ))}
                </select>
              </div>

              <fieldset>
                <legend className="mb-1.5 block text-xs font-bold text-slate-300">{t('schedule_days_label')}</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {weekdays.map((weekday, index) => (
                    <label key={weekdayKeys[index]} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={scheduleDays.includes(index + 1)}
                        onChange={() => toggleScheduleDay(index + 1)}
                        className="accent-indigo-500"
                      />
                      {weekday}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-bold text-slate-300">
                  {t('schedule_start_time')}
                  <input
                    type="time"
                    value={scheduleStartTime}
                    onChange={event => setScheduleStartTime(event.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                    required
                  />
                </label>
                <label className="block text-xs font-bold text-slate-300">
                  {t('schedule_end_time')}
                  <input
                    type="time"
                    value={scheduleEndTime}
                    onChange={event => setScheduleEndTime(event.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                    required
                  />
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  {t('cancel_action')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
                >
                  {t('create_group_action')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
