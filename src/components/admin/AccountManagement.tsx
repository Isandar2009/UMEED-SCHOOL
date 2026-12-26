import React, { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  Check,
  KeyRound,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
  GraduationCap,
  Award,
  UserCheck,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Group, UserProfile, UserRole } from '../../types';
import { getAvatarDisplayUrl } from '../../lib/avatars';
import { useLanguage } from '../../context/LanguageContext';
import { useData } from '../../context/DataContext';
import { Badge } from '../common/Badge';
import { StatCard } from '../common/StatCard';
import { getSupabaseClient } from '../../lib/supabase';
import { RegistrationPinSettings } from './RegistrationPinSettings';
import { formatDate } from '../../lib/date';
import { confirmMutation } from '../../lib/confirmMutation';

type AccountForm = Pick<UserProfile, 'full_name' | 'email' | 'role'>;

const emptyForm: AccountForm = { full_name: '', email: '', role: 'student' };

export const AccountManagement: React.FC = () => {
  const {
    accountUsers,
    currentUser,
    refreshAccounts,
    createAccount,
    updateAccount,
    setAccountActive,
    deleteAccount,
    sendPasswordReset
  } = useAuth();
  const {
    assignAssistantToGroup: saveAssistantAssignment,
    assignTeacherToGroup: saveTeacherAssignment,
    enrollStudentInGroup,
    unenrollStudentFromGroup
  } = useData();
  const { t, language } = useLanguage();

  const [groups, setGroups] = useState<Group[]>([]);
  const [enrollments, setEnrollments] = useState<{ group_id: string; student_id: string }[]>([]);
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editing, setEditing] = useState<UserProfile | null>(null);
  const [form, setForm] = useState<AccountForm>(emptyForm);
  const [studentGroupSelection, setStudentGroupSelection] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const loadManagementData = async () => {
      try {
        await refreshAccounts();
        const supabase = getSupabaseClient();
        if (!supabase) throw new Error(t('account_database_connection_failed'));
        const [{ data: groupRows, error: groupError }, { data: enrollmentRows, error: enrollmentError }] = await Promise.all([
          supabase.from('groups').select('id,name,schedule,teacher_id,assistant_ids,course_id,courses(name)').order('name'),
          supabase.from('group_students').select('group_id,student_id')
        ]);
        if (groupError) throw new Error(`Could not load course groups: ${groupError.message}`);
        if (enrollmentError) throw new Error(`Could not load student enrollments: ${enrollmentError.message}`);
        const liveGroups = (groupRows || []) as Array<{
          id: string;
          name: string;
          schedule: string;
          teacher_id: string | null;
          course_id: string;
          courses: { name: string } | { name: string }[] | null;
        }>;
        setGroups(liveGroups.map(row => ({
          ...row,
          teacher_id: row.teacher_id || '',
          course_name: Array.isArray(row.courses) ? row.courses[0]?.name : row.courses?.name
        } as Group)));
        setEnrollments(enrollmentRows || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : t('account_load_failed'));
      }
    };
    void loadManagementData();
  }, [refreshAccounts]);

  const filteredUsers = useMemo(() => accountUsers.filter(user => {
    const roleMatches = roleFilter === 'all' || user.role === roleFilter;
    const statusMatches = statusFilter === 'all' ||
      (statusFilter === 'active' ? user.is_active !== false : user.is_active === false);
    const query = search.trim().toLowerCase();
    const searchMatches = !query || user.full_name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query);
    return roleMatches && statusMatches && searchMatches;
  }), [accountUsers, roleFilter, search, statusFilter]);

  const counts = useMemo(() => ({
    all: accountUsers.length,
    active: accountUsers.filter(user => user.is_active !== false).length,
    students: accountUsers.filter(user => user.role === 'student').length,
    teachers: accountUsers.filter(user => user.role === 'teacher' || user.role === 'teacher_assistant').length
  }), [accountUsers]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setModal('create');
  };

  const openEdit = (user: UserProfile) => {
    setEditing(user);
    setForm({
      full_name: user.full_name,
      email: user.email,
      role: user.role
    });
    setError(null);
    setModal('edit');
  };

  const closeModal = () => {
    if (busy) return;
    setModal(null);
    setEditing(null);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const accountName = editing?.full_name || form.full_name;
    if (!confirmMutation(language, 'save', accountName)) return;
    setBusy(true);
    setError(null);
    try {
      if (modal === 'create') await createAccount(form);
      else if (editing) await updateAccount(editing.id, form);
      setNotice(modal === 'create' ? t('invitation_sent') : t('account_details_updated'));
      setModal(null);
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('account_saved'));
    } finally {
      setBusy(false);
    }
  };

  const perform = async (
    action: () => Promise<void>,
    success: string,
    confirmation?: { action: 'save' | 'delete' | 'remove'; subject: string }
  ) => {
    if (confirmation && !confirmMutation(language, confirmation.action, confirmation.subject)) return;
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('account_action_failed'));
    }
  };

  const assignAssistantToGroup = async (groupId: string, assistantId: string, enabled: boolean) => {
    const group = groups.find(item => item.id === groupId);
    const nextIds = enabled
      ? [...new Set([...(group?.assistant_ids || []), assistantId])]
      : (group?.assistant_ids || []).filter(id => id !== assistantId);
    await saveAssistantAssignment(groupId, assistantId, enabled);
    setGroups(current => current.map(item => item.id === groupId ? { ...item, assistant_ids: nextIds } : item));
  };

  const assignToGroup = async (groupId: string, teacherId: string) => {
    await saveTeacherAssignment(groupId, teacherId);
    setGroups(current => current.map(group => group.id === groupId ? { ...group, teacher_id: teacherId } : group));
  };

  const removeTeacherFromGroup = async (groupId: string) => {
    await saveTeacherAssignment(groupId, '');
    setGroups(current => current.map(group => group.id === groupId ? { ...group, teacher_id: '' } : group));
  };

  const addStudentToGroup = async (groupId: string, studentId: string) => {
    await enrollStudentInGroup(groupId, studentId);
    setEnrollments(current => current.some(row => row.group_id === groupId && row.student_id === studentId)
      ? current
      : [...current, { group_id: groupId, student_id: studentId }]);
    setStudentGroupSelection(current => ({ ...current, [studentId]: '' }));
  };

  const removeStudentFromGroup = async (groupId: string, studentId: string) => {
    await unenrollStudentFromGroup(groupId, studentId);
    setEnrollments(current => current.filter(row => !(row.group_id === groupId && row.student_id === studentId)));
  };

  const groupsForStudent = (studentId: string) => {
    const ids = enrollments.filter(row => row.student_id === studentId).map(row => row.group_id);
    return groups.filter(group => ids.includes(group.id));
  };

  const groupsForTeacher = (teacherId: string) => groups.filter(group => group.teacher_id === teacherId);

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl shadow-indigo-950/20">
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                {t('user_governance')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2 flex items-center gap-2.5">
              {t('account_management_title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t('account_management_description')}
            </p>
          </div>

          <button
            onClick={openCreate}
            className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] self-start sm:self-auto shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            <span>{t('create_account')}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div role="status" className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs font-bold text-emerald-300 shadow-lg shadow-emerald-950/20">
          <Check className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}
      {error && !modal && (
        <div role="alert" className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs font-bold text-rose-300 shadow-lg shadow-rose-950/20">
          {error}
        </div>
      )}

      {/* PIN Registration Settings Component */}
      <RegistrationPinSettings />

      {/* 4 Top KPI Cards (Mobile 2-columns, Desktop 4-columns) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        <StatCard
          title={t('total_accounts')}
          value={counts.all}
          subtext={t('total_registered_accounts')}
          icon={Users}
          color="indigo"
          trend={t('total_count_label', { count: counts.all })}
          trendUp={true}
        />

        <StatCard
          title={t('active_accounts')}
          value={counts.active}
          subtext={t('currently_active_profiles')}
          icon={UserCheck}
          color="emerald"
          trend={t('active_count_label', { count: `${counts.active}/${counts.all}` })}
          trendUp={true}
        />

        <StatCard
          title={t('auth_student_role_plural')}
          value={counts.students}
          subtext={t('enrolled_learners')}
          icon={GraduationCap}
          color="cyan"
          trend={t('learner_count_label', { count: counts.students })}
          trendUp={true}
        />

        <StatCard
          title={t('auth_teacher_role_plural')}
          value={counts.teachers}
          subtext={t('faculty_instructors_assistants')}
          icon={Award}
          color="purple"
          trend={t('faculty_count_label', { count: counts.teachers })}
          trendUp={true}
        />
      </div>

      {/* Search, Filter & Users Table */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 backdrop-blur-xl space-y-5 shadow-2xl">
        <div className="flex flex-col lg:flex-row gap-3.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t('search_by_name_email')}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition-colors"
            />
          </div>
          <select
            value={roleFilter}
            onChange={event => setRoleFilter(event.target.value as typeof roleFilter)}
            className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="all">{t('all_roles')}</option>
            <option value="student">{t('auth_student_role_plural')}</option>
            <option value="teacher">{t('auth_teacher_role_plural')}</option>
            <option value="teacher_assistant">{t('role_teacher_assistant')}</option>
            <option value="admin">{t('role_admin')}</option>
          </select>
          <select
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value as typeof statusFilter)}
            className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="all">{t('all_statuses')}</option>
            <option value="active">{t('active_status')}</option>
            <option value="inactive">{t('inactive_status')}</option>
          </select>
        </div>

        <div className="overflow-x-visible md:overflow-x-auto xl:overflow-x-visible">
          <table className="block w-full border-collapse text-left md:table md:min-w-[980px] md:table-fixed xl:min-w-0">
            <colgroup className="hidden md:table-column-group">
              <col className="w-[23%]" />
              <col className="w-[16%]" />
              <col className="w-[40%]" />
              <col className="w-[21%]" />
            </colgroup>
            <thead className="hidden md:table-header-group">
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-950/60">
                <th className="px-3 py-3.5">{t('account_label')}</th>
                <th className="px-3 py-3.5">{t('account_role_status')}</th>
                <th className="px-3 py-3.5">{t('course_groups_label')}</th>
                <th className="sticky-action-header whitespace-nowrap px-2 py-3.5 text-right">{t('account_actions')}</th>
              </tr>
            </thead>
            <tbody className="block text-xs md:table-row-group md:divide-y md:divide-slate-800/80">
              {filteredUsers.map(user => {
                const isActive = user.is_active !== false;
                const assignedGroups = user.role === 'student'
                  ? groupsForStudent(user.id)
                  : user.role === 'teacher'
                    ? groupsForTeacher(user.id)
                    : user.role === 'teacher_assistant'
                      ? groups.filter(group => (group.assistant_ids || []).includes(user.id))
                      : [];
                return (
                  <tr key={user.id} className="mb-3 block overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/40 p-2 align-top transition-colors hover:bg-slate-800/40 md:mb-0 md:table-row md:rounded-none md:border-0 md:p-0">
                    <td className="block border-b border-slate-800/60 px-3 py-3 md:table-cell md:border-0 md:px-4 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('account_label')}</span>
                      <div className="flex items-center gap-3">
                        <img
                          src={getAvatarDisplayUrl(user.avatar_url)}
                          alt={user.full_name}
                          className="h-10 w-10 rounded-full border border-slate-700 object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="break-words text-xs font-bold text-white" title={user.full_name}>{user.full_name}</p>
                          <p className="mt-0.5 break-all text-[11px] text-slate-400" title={user.email}>{user.email}</p>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            {t('joined_date', { date: formatDate(new Date(user.created_at), 'short', language) })}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="block border-b border-slate-800/60 px-3 py-3 md:table-cell md:border-0 md:px-4 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('account_role_status')}</span>
                      <div className="flex flex-col items-start gap-1.5">
                        <Badge type="role" value={user.role} />
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${isActive ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isActive ? <ShieldCheck className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                          {isActive ? t('active_status') : t('inactive_status')}
                        </span>
                      </div>
                    </td>
                    <td className="block border-b border-slate-800/60 px-3 py-3 md:table-cell md:max-w-[420px] md:border-0 md:px-4 md:py-4">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('course_groups_label')}</span>
                      <div className="flex w-full flex-wrap gap-1.5">
                        {assignedGroups.map(group => (
                          <span
                            key={group.id}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-300"
                          >
                            <span>{group.name}</span>
                            {user.role === 'student' && (
                              <button
                                title={t('remove_from_group')}
                                onClick={() => void perform(
                                  () => removeStudentFromGroup(group.id, user.id),
                                  t('student_removed_from_group'),
                                  { action: 'remove', subject: `${user.full_name} · ${group.name}` }
                                )}
                                className="text-indigo-400 hover:text-rose-400 transition-colors"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {user.role === 'teacher' && (
                              <button
                                type="button"
                                title={t('remove_teacher_from_group')}
                                aria-label={t('remove_user_from_group', { name: user.full_name, group: group.name })}
                                onClick={() => void perform(
                                  () => removeTeacherFromGroup(group.id),
                                  t('group_removed_notice', { group: group.name }),
                                  { action: 'remove', subject: `${user.full_name} · ${group.name}` }
                                )}
                                className="text-indigo-400 hover:text-rose-400 transition-colors"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {user.role === 'teacher_assistant' && (
                              <button
                                type="button"
                                title={t('remove_assistant_from_group', { name: user.full_name, group: group.name })}
                                onClick={() => void perform(
                                  () => assignAssistantToGroup(group.id, user.id, false),
                                  t('group_removed_notice', { group: group.name }),
                                  { action: 'remove', subject: `${user.full_name} · ${group.name}` }
                                )}
                                className="text-indigo-400 hover:text-rose-400 transition-colors"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </span>
                        ))}

                        {user.role === 'teacher' && groups.map(group => group.teacher_id === user.id ? null : (
                          <button
                            key={`assign-${group.id}`}
                            title={t('assign_group', { group: group.name })}
                            onClick={() => void perform(
                              () => assignToGroup(group.id, user.id),
                              t('assigned_to_group', { group: group.name }),
                              { action: 'save', subject: `${user.full_name} · ${group.name}` }
                            )}
                            className="shrink-0 rounded-xl border border-slate-700 bg-slate-900/60 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300 transition-colors flex items-center gap-1"
                          >
                            <Plus className="h-3 w-3" />
                            <span>{group.name}</span>
                          </button>
                        ))}

                        {user.role === 'teacher_assistant' && groups.map(group => assignedGroups.some(item => item.id === group.id) ? null : (
                          <button
                            key={`assistant-${group.id}`}
                            title={t('assign_assistant_to_group', { group: group.name })}
                            onClick={() => void perform(
                              () => assignAssistantToGroup(group.id, user.id, true),
                              t('assistant_assigned_to_group', { group: group.name }),
                              { action: 'save', subject: `${user.full_name} · ${group.name}` }
                            )}
                            className="shrink-0 rounded-xl border border-slate-700 bg-slate-900/60 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-indigo-500/40 hover:text-indigo-300 transition-colors flex items-center gap-1"
                          >
                            <Plus className="h-3 w-3" />
                            <span>{group.name}</span>
                          </button>
                        ))}

                        {user.role === 'student' && (
                          groups.length ? (
                            <div className="mt-1 flex w-full flex-wrap items-center gap-2">
                              <select
                                aria-label={t('choose_group_for_student', { name: user.full_name })}
                                value={studentGroupSelection[user.id] || ''}
                                onChange={event => setStudentGroupSelection(current => ({
                                  ...current,
                                  [user.id]: event.target.value
                                }))}
                                className="min-w-[160px] flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                              >
                                <option value="">{t('choose_group')}</option>
                                {groups
                                  .filter(group => !assignedGroups.some(item => item.id === group.id))
                                  .map(group => (
                                    <option key={group.id} value={group.id}>
                                      {group.course_name ? `${group.course_name} · ` : ''}{group.name}
                                    </option>
                                  ))}
                              </select>
                              <button
                                type="button"
                                disabled={!studentGroupSelection[user.id]}
                                onClick={() => {
                                  const groupId = studentGroupSelection[user.id];
                                  const group = groups.find(item => item.id === groupId);
                                  if (!group) return;
                                  void perform(
                                    () => addStudentToGroup(group.id, user.id),
                                    t('enrolled_in_group', { group: group.name }),
                                    { action: 'save', subject: `${user.full_name} · ${group.name}` }
                                  );
                                }}
                                className="shrink-0 rounded-xl border border-indigo-500/30 bg-indigo-600/10 px-3 py-1.5 text-xs font-bold text-indigo-300 hover:bg-indigo-600/20 disabled:cursor-not-allowed disabled:opacity-40 transition-colors flex items-center gap-1"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                <span>{t('assign_group_action')}</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-amber-400 font-medium">{t('create_group_before_enrolling')}</span>
                          )
                        )}

                        {user.role === 'admin' && (
                          <span className="text-xs font-semibold text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-xl border border-slate-700/60">
                            {t('manager_access')}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="sticky-action-cell block px-3 py-3 text-left md:table-cell md:px-2 md:py-4 md:text-right">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500 md:hidden">{t('account_actions')}</span>
                      <div className="flex flex-wrap justify-start gap-1 md:flex-nowrap md:justify-end">
                        <button
                          type="button"
                          aria-label={t('edit_account')}
                          title={t('edit_account')}
                          onClick={() => openEdit(user)}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-400 hover:text-white hover:border-slate-600 transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={t('send_password_reset')}
                          title={t('send_password_reset')}
                          disabled={!isActive}
                          onClick={() => void perform(
                            () => sendPasswordReset(user.email),
                            t('password_reset_sent', { email: user.email }),
                            { action: 'save', subject: `${t('send_password_reset')} · ${user.email}` }
                          )}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-400 hover:text-indigo-300 hover:border-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                        >
                          <KeyRound className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={isActive ? t('deactivate_account') : t('reactivate_account')}
                          title={isActive ? t('deactivate_account') : t('reactivate_account')}
                          disabled={currentUser?.id === user.id}
                          onClick={() => {
                            if (isActive && !confirmMutation(language, 'remove', user.full_name)) return;
                            void perform(
                              () => setAccountActive(user.id, !isActive),
                              isActive ? t('account_deactivated') : t('account_reactivated'),
                              isActive ? undefined : { action: 'save', subject: user.full_name }
                            );
                          }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-400 hover:text-amber-300 hover:border-amber-500/40 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                        >
                          {isActive ? <Ban className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          aria-label={t('delete_account')}
                          title={t('delete_account')}
                          disabled={currentUser?.id === user.id}
                          onClick={() => {
                            if (confirmMutation(language, 'delete', `${user.full_name} · ${user.email}`)) {
                              void perform(() => deleteAccount(user.id), t('account_deleted'));
                            }
                          }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-xs text-slate-500">
                    {t('no_accounts_match')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-fadeIn">
          <form
            onSubmit={event => void handleSubmit(event)}
            className="w-full max-w-lg space-y-4 rounded-3xl bg-slate-900 border border-slate-700 p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                {modal === 'create' ? <UserPlus className="h-4 w-4 text-indigo-400" /> : <Pencil className="h-4 w-4 text-indigo-400" />}
                {modal === 'create' ? t('create_account_title') : t('edit_account_title')}
              </h2>
              <button
                type="button"
                disabled={busy}
                onClick={closeModal}
                className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modal === 'create' && (
              <p className="text-xs text-slate-400">
                {t('send_invitation_to_set_password')}
              </p>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {t('full_name_label')}
              </label>
              <input
                required
                minLength={2}
                value={form.full_name}
                onChange={event => setForm({ ...form, full_name: event.target.value })}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {t('auth_email_label')}
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={event => setForm({ ...form, email: event.target.value })}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {t('role_label')}
              </label>
              <select
                value={form.role}
                onChange={event => setForm({ ...form, role: event.target.value as UserRole })}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none transition-colors"
              >
                <option value="student">{t('auth_student_role')}</option>
                <option value="teacher">{t('auth_teacher_role')}</option>
                <option value="teacher_assistant">{t('role_teacher_assistant')}</option>
                <option value="admin">{t('role_admin')}</option>
              </select>
            </div>

            {form.role === 'teacher_assistant' && (
              <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/10 p-3.5 text-xs text-indigo-300">
                {t('assistant_group_assignment_notice')}
              </div>
            )}

            {error && <p role="alert" className="text-xs font-bold text-rose-400">{error}</p>}

            <div className="flex justify-end gap-2.5 pt-3">
              <button
                type="button"
                disabled={busy}
                onClick={closeModal}
                className="rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                {t('cancel_action')}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 disabled:opacity-60 transition-all hover:scale-[1.02]"
              >
                {modal === 'create' ? <UserPlus className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                <span>{busy ? t('saving_label') : modal === 'create' ? t('create_account_title') : t('save_changes')}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
