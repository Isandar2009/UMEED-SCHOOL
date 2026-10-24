import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { AttendanceStatus } from '../../types';

export const AttendanceTracker: React.FC = () => {
  const { currentUser } = useAuth();
  const { groups, enrollments, allUsers, attendance, markAttendance } = useData();
  const { t, language } = useLanguage();

  // Isolated groups for this teacher
  const myGroups = groups.filter(g => g.teacher_id === currentUser?.id);
  const [selectedGroupId, setSelectedGroupId] = useState<string>(myGroups[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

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

  const handleSetStatus = (studentId: string, status: AttendanceStatus) => {
    markAttendance(selectedGroupId, studentId, selectedDate, status);
  };

  const handleMarkAllPresent = () => {
    enrolledStudents.forEach(s => {
      markAttendance(selectedGroupId, s.id, selectedDate, 'present');
    });
    setSaveSuccessMsg('All students marked Present for ' + selectedDate);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const selectedGroup = myGroups.find(g => g.id === selectedGroupId);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <CalendarCheck className="w-6 h-6 text-emerald-400" />
            {t('attendance_tracker_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t('attendance_tracker_subtitle')}
          </p>
        </div>

        {enrolledStudents.length > 0 && (
          <button
            onClick={handleMarkAllPresent}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-colors self-start sm:self-auto"
          >
            <CheckCircle2 className="w-4 h-4" />
            {t('mark_all_present')}
          </button>
        )}
      </div>

      {saveSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Group & Date Selectors */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            {t('select_cohort_group')}
          </label>
          <select
            value={selectedGroupId}
            onChange={e => setSelectedGroupId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            {myGroups.map(g => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.course_name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            {t('attendance_date')}
          </label>
          <div className="relative">
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Attendance Roster Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">
              {selectedGroup?.name || 'Class Roster'}
            </h3>
            <p className="text-xs text-slate-400">
              Date: <span className="text-indigo-400 font-semibold">{selectedDate}</span> • Schedule: {selectedGroup?.schedule}
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">
            {enrolledStudents.length} Students
          </span>
        </div>

        {enrolledStudents.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No students enrolled in this group. Enroll students in Admin &gt; User Management.
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {enrolledStudents.map(student => {
              const currentStatus = getStudentStatus(student.id);

              return (
                <div
                  key={student.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        student.avatar_url ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.full_name}`
                      }
                      alt={student.full_name}
                      className="w-10 h-10 rounded-full border border-slate-700 object-cover"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">{student.full_name}</p>
                      <p className="text-xs text-slate-400">{student.email}</p>
                    </div>
                  </div>

                  {/* Attendance status toggles */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetStatus(student.id, 'present')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        currentStatus === 'present'
                          ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                          : 'bg-slate-900 text-slate-400 hover:text-emerald-400 hover:bg-emerald-950/20 border border-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Present
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSetStatus(student.id, 'late')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        currentStatus === 'late'
                          ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                          : 'bg-slate-900 text-slate-400 hover:text-amber-400 hover:bg-amber-950/20 border border-slate-800'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Late
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSetStatus(student.id, 'absent')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        currentStatus === 'absent'
                          ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                          : 'bg-slate-900 text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 border border-slate-800'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Absent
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
