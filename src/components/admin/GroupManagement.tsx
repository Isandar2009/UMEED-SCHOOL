import React, { useState } from 'react';
import {
  FolderTree,
  Plus,
  Users,
  Calendar,
  Check,
  X
} from 'lucide-react';
import { useData } from '../../context/DataContext';

export const GroupManagement: React.FC = () => {
  const { courses, groups, allUsers, createGroup, enrollments } = useData();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [teacherId, setTeacherId] = useState('');
  const [name, setName] = useState('');
  const [schedule, setSchedule] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const teachers = allUsers.filter(u => u.role === 'teacher');

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !courseId) return;

    createGroup({
      course_id: courseId,
      teacher_id: teacherId,
      name,
      schedule: schedule || 'Mon, Wed, Fri • 16:00'
    });

    setSuccessMsg(`Group "${name}" successfully created!`);
    setIsCreateModalOpen(false);
    setName('');
    setSchedule('');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const getStudentCount = (groupId: string) => {
    return enrollments.filter(e => e.group_id === groupId).length;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <FolderTree className="w-6 h-6 text-indigo-400" />
            Course Groups Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Organize student cohorts across the strictly supported 4 courses
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create New Group
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 4 Core Courses Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {courses.map(course => {
          const courseGroups = groups.filter(g => g.course_id === course.id || g.course_name === course.name);
          const totalEnrollments = courseGroups.reduce((acc, g) => acc + getStudentCount(g.id), 0);

          return (
            <div
              key={course.id}
              className="glass-panel p-5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider uppercase text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                  {course.name}
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  {courseGroups.length} {courseGroups.length === 1 ? 'Group' : 'Groups'}
                </span>
              </div>

              <h4 className="text-base font-bold text-white mt-3">{course.name}</h4>
              <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                {course.description}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Total Students:</span>
                <span className="font-bold text-white">{totalEnrollments} Students</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Groups Grid List */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">All Active Cohorts</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map(group => {
            const count = getStudentCount(group.id);
            return (
              <div
                key={group.id}
                className="glass-panel rounded-2xl p-5 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-indigo-400 border border-slate-700">
                      {group.course_name}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      {count} Students
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white leading-snug">{group.name}</h4>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">Teacher:</span>
                      <span className="font-medium text-slate-200">
                        {group.teacher_name || 'Unassigned'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">{group.schedule}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    Active Session
                  </span>
                  <span className="text-[11px] text-slate-400">ID: {group.id.slice(0, 10)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Create Group Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-slate-700 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                Create New Course Group
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Core Course Subject
                </label>
                <select
                  value={courseId}
                  onChange={e => setCourseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Group Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. English — IELTS Band 8 Intensive"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Assign Teacher
                </label>
                <select
                  value={teacherId}
                  onChange={e => setTeacherId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Unassigned</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.full_name} ({t.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Weekly Schedule
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tue, Thu, Sat • 16:00 - 18:00"
                  value={schedule}
                  onChange={e => setSchedule(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30"
                >
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
