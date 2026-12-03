import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge } from '../common/Badge';

export const AttendanceLog: React.FC = () => {
  const { currentUser } = useAuth();
  const { attendance, groups, enrollments, getStudentAttendanceStats } = useData();
  const { t, language } = useLanguage();

  if (!currentUser) return null;

  // Student's groups
  const myGroupIds = enrollments
    .filter(e => e.student_id === currentUser.id)
    .map(e => e.group_id);
  const myGroups = groups.filter(g => myGroupIds.includes(g.id));

  const [selectedGroupId, setSelectedGroupId] = useState<string>(myGroups[0]?.id || '');

  const stats = getStudentAttendanceStats(currentUser.id, selectedGroupId || undefined);

  // Student's records
  const myRecords = attendance.filter(
    a => a.student_id === currentUser.id && (!selectedGroupId || a.group_id === selectedGroupId)
  );

  // Remaining paid lessons formula: standard monthly quota is 12 lessons
  const STANDARD_MONTHLY_LESSONS = 12;
  const attendedLessons = stats.total;
  const remainingPaidLessons = Math.max(0, STANDARD_MONTHLY_LESSONS - attendedLessons);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <CalendarCheck className="w-6 h-6 text-emerald-400" />
            {t('attendance_log_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t('attendance_log_subtitle')}
          </p>
        </div>

        {myGroups.length > 0 && (
          <select
            value={selectedGroupId}
            onChange={e => setSelectedGroupId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 self-start sm:self-auto"
          >
            <option value="">{language === 'uz' ? 'Barcha kurslarim' : 'All My Enrolled Courses'}</option>
            {myGroups.map(g => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.course_name})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Top 4 Attendance Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Percentage */}
        <div className="glass-panel p-5 rounded-2xl border border-indigo-500/20 bg-indigo-950/10">
          <span className="text-xs font-semibold text-indigo-400 uppercase">
            {t('overall_att_rate')}
          </span>
          <p className="text-3xl font-extrabold text-white mt-1 font-mono">
            {stats.percentage}%
          </p>
          <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mt-3">
            <div
              className="bg-indigo-500 h-full rounded-full"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5">
            {stats.percentage >= 85 ? (language === 'uz' ? '✅ Aʼlo darajadagi qatnashuv' : '✅ Exemplary attendance') : (language === 'uz' ? '⚠️ Davomatni 80% dan yuqori saqlang' : '⚠️ Keep rate above 80%')}
          </p>
        </div>

        {/* Classes Attended */}
        <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 bg-emerald-950/10">
          <span className="text-xs font-semibold text-emerald-400 uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> {t('present_lessons')}
          </span>
          <p className="text-3xl font-extrabold text-emerald-400 mt-1 font-mono">
            {stats.present}
          </p>
          <p className="text-[11px] text-slate-400 mt-3">
            {stats.late} {language === 'uz' ? 'kechikish hisoblangan' : 'late arrivals counted'}
          </p>
        </div>

        {/* Absences */}
        <div className="glass-panel p-5 rounded-2xl border border-rose-500/20 bg-rose-950/10">
          <span className="text-xs font-semibold text-rose-400 uppercase flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> {t('absences_count')}
          </span>
          <p className="text-3xl font-extrabold text-rose-400 mt-1 font-mono">
            {stats.absent}
          </p>
          <p className="text-[11px] text-slate-400 mt-3">{language === 'uz' ? 'Qoldirilgan dars kunlari' : 'Missed course days'}</p>
        </div>

        {/* Remaining Paid Lessons */}
        <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 bg-amber-950/10">
          <span className="text-xs font-semibold text-amber-400 uppercase flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {t('remaining_paid_lessons')}
          </span>
          <p className="text-3xl font-extrabold text-amber-400 mt-1 font-mono">
            {remainingPaidLessons} <span className="text-xs font-sans text-slate-400">/ 12</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-3">
            {remainingPaidLessons > 3 ? (language === 'uz' ? 'Oylik darslar yetarli' : 'Monthly quota sufficient') : (language === 'uz' ? 'Keyingi oy tolovi kutilmoqda' : 'Renewal invoice pending')}
          </p>
        </div>
      </div>

      {/* Detailed History Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            {language === 'uz' ? 'Darslardagi Qatnashuv Yozuvlari' : 'Class Presence Records'}
          </h3>
          <span className="text-xs text-slate-400">
            {myRecords.length} {language === 'uz' ? 'ta qayd etilgan dars' : 'Total recorded sessions'}
          </span>
        </div>

        {myRecords.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            {language === 'uz' ? 'Tanlangan kurs bo‘yicha davomat yozuvlari topilmadi.' : 'No attendance records found for the selected course filter.'}
          </div>
        ) : (
          <div className="divide-y divide-slate-800 text-xs">
            {myRecords.map(rec => {
              const group = groups.find(g => g.id === rec.group_id);
              return (
                <div
                  key={rec.id}
                  className="p-4 flex items-center justify-between hover:bg-slate-900/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white">{rec.date}</p>
                      <p className="text-[11px] text-slate-400">{group?.name || (language === 'uz' ? 'Dars mashg‘uloti' : 'Class Session')}</p>
                    </div>
                  </div>

                  <Badge type="attendance" value={rec.status} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
