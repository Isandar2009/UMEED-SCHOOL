import React, { useState } from 'react';
import {
  Users,
  Search,
  UserPlus,
  BookOpen,
  X,
  Check,
  Coins
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Badge } from '../common/Badge';
import { UserRole } from '../../types';

export const UserManagement: React.FC = () => {
  const {
    allUsers,
    groups,
    enrollments,
    enrollStudentInGroup,
    unenrollStudentFromGroup,
    assignTeacherToGroup,
    studentTokens
  } = useData();

  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentForEnroll, setSelectedStudentForEnroll] = useState<string | null>(null);
  const [selectedGroupToEnroll, setSelectedGroupToEnroll] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filtered users
  const filteredUsers = allUsers.filter(u => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesSearch =
      u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForEnroll || !selectedGroupToEnroll) return;

    enrollStudentInGroup(selectedGroupToEnroll, selectedStudentForEnroll);
    const student = allUsers.find(u => u.id === selectedStudentForEnroll);
    const group = groups.find(g => g.id === selectedGroupToEnroll);
    setSuccessMessage(`Enrolled ${student?.full_name} into ${group?.name}!`);
    setSelectedStudentForEnroll(null);
    setSelectedGroupToEnroll('');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const getStudentEnrolledGroups = (studentId: string) => {
    const groupIds = enrollments.filter(e => e.student_id === studentId).map(e => e.group_id);
    return groups.filter(g => groupIds.includes(g.id));
  };

  const getTeacherAssignedGroups = (teacherId: string) => {
    return groups.filter(g => g.teacher_id === teacherId);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-indigo-400" />
            User &amp; Role Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Assign instructors to groups and enroll students across the 4 core courses
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {(['all', 'student', 'teacher', 'admin'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setRoleFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
                roleFilter === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              {tab === 'all' ? 'All Accounts' : `${tab}s`}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Users Table / List */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Course Groups &amp; Assignments</th>
                <th className="py-3 px-4">Tokens (Eng)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-xs">
              {filteredUsers.map(user => {
                const enrolled = getStudentEnrolledGroups(user.id);
                const assigned = getTeacherAssignedGroups(user.id);

                return (
                  <tr key={user.id} className="hover:bg-slate-900/40 transition-colors">
                    {/* User Info */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            user.avatar_url ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.full_name}`
                          }
                          alt={user.full_name}
                          className="w-9 h-9 rounded-full border border-slate-700 object-cover"
                        />
                        <div>
                          <p className="font-bold text-white">{user.full_name}</p>
                          <p className="text-[11px] text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-3 px-4">
                      <Badge type="role" value={user.role} />
                    </td>

                    {/* Enrolled / Assigned Groups */}
                    <td className="py-3 px-4">
                      {user.role === 'student' && (
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {enrolled.length === 0 ? (
                            <span className="text-slate-500 text-[11px] italic">Not enrolled in any groups</span>
                          ) : (
                            enrolled.map(g => (
                              <span
                                key={g.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[11px]"
                              >
                                {g.name}
                                <button
                                  onClick={() => unenrollStudentFromGroup(g.id, user.id)}
                                  className="text-indigo-400 hover:text-rose-400 ml-0.5"
                                  title="Unenroll student"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))
                          )}
                        </div>
                      )}

                      {user.role === 'teacher' && (
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {assigned.length === 0 ? (
                            <span className="text-slate-500 text-[11px] italic">No active assigned groups</span>
                          ) : (
                            assigned.map(g => (
                              <span
                                key={g.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[11px]"
                              >
                                {g.name}
                              </span>
                            ))
                          )}
                        </div>
                      )}

                      {user.role === 'admin' && (
                        <span className="text-purple-400 text-[11px] font-semibold">Center Governor</span>
                      )}
                    </td>

                    {/* Tokens */}
                    <td className="py-3 px-4">
                      {user.role === 'student' ? (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-400">
                          <Coins className="w-3.5 h-3.5" />
                          {studentTokens[user.id] || 0}
                        </span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      {user.role === 'student' && (
                        <button
                          onClick={() => {
                            setSelectedStudentForEnroll(user.id);
                            setSelectedGroupToEnroll(groups[0]?.id || '');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-[11px] font-semibold transition-colors inline-flex items-center gap-1"
                        >
                          <UserPlus className="w-3 h-3" /> Enroll Group
                        </button>
                      )}

                      {user.role === 'teacher' && (
                        <select
                          className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-300 focus:outline-none focus:border-indigo-500"
                          value=""
                          onChange={e => {
                            if (e.target.value) {
                              assignTeacherToGroup(e.target.value, user.id);
                              setSuccessMessage(`Assigned teacher to group!`);
                              setTimeout(() => setSuccessMessage(null), 3000);
                            }
                          }}
                        >
                          <option value="">+ Assign Group</option>
                          {groups.map(g => (
                            <option key={g.id} value={g.id}>
                              {g.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enroll Student Modal */}
      {selectedStudentForEnroll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-slate-700 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Enroll Student in Group
              </h3>
              <button
                onClick={() => setSelectedStudentForEnroll(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEnrollSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Student Name
                </label>
                <p className="text-sm font-bold text-white">
                  {allUsers.find(u => u.id === selectedStudentForEnroll)?.full_name}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Select Course Group (English, SAT, Math, Computer Literacy)
                </label>
                <select
                  value={selectedGroupToEnroll}
                  onChange={e => setSelectedGroupToEnroll(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                >
                  <option value="">Choose a group...</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.course_name}) — {g.schedule}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForEnroll(null)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30"
                >
                  Confirm Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
