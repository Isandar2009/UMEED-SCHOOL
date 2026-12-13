import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  Wifi,
  WifiOff,
  History
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { getAvatarDisplayUrl } from '../../lib/avatars';
import { getAccessibleGroupIds } from '../../lib/roles';
import {
  formatDuration,
  formatLastSeen,
  formatSessionRange,
  getSessionDurationSeconds,
  isSessionEffectivelyOnline,
  toLocalDateKey
} from '../../lib/onlineSessions';
import { StatCard } from './StatCard';
import { StudentOnlineSession } from '../../types';

type DateRangeFilter = 'today' | 'week' | 'all' | 'custom';
type StatusFilter = 'all' | 'online' | 'offline';

export const StudentOnlineActivity: React.FC = () => {
  const { currentUser, role } = useAuth();
  const { allUsers, groups, enrollments, onlineSessions, refreshOnlineSessions } = useData();
  const { t, language } = useLanguage();

  const todayKey = toLocalDateKey(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('week');
  const [customDate, setCustomDate] = useState<string>(todayKey);
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Tick live timer every 15s so currently-online session durations increment smoothly
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  // Determine accessible groups and visible students strictly by role
  const isManager = role === 'admin';
  const accessibleGroupIds = useMemo(
    () => (isManager ? groups.map(g => g.id) : getAccessibleGroupIds(currentUser, groups)),
    [isManager, currentUser, groups]
  );

  const visibleGroups = useMemo(
    () => (isManager ? groups : groups.filter(g => accessibleGroupIds.includes(g.id))),
    [isManager, groups, accessibleGroupIds]
  );

  const visibleStudents = useMemo(() => {
    const allStudents = allUsers.filter(u => u.role === 'student');
    if (isManager || accessibleGroupIds.length === 0) {
      // Managers see all students; teachers/assistants fall back to all students only if no group assignment exists
      return allStudents;
    }
    const allowedStudentIds = new Set(
      enrollments
        .filter(e => accessibleGroupIds.includes(e.group_id))
        .map(e => e.student_id)
    );
    return allStudents.filter(s => allowedStudentIds.has(s.id));
  }, [allUsers, isManager, accessibleGroupIds, enrollments]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshOnlineSessions();
      setNowMs(Date.now());
    } finally {
      setIsRefreshing(false);
    }
  };

  const weekStartMs = useMemo(() => {
    const d = new Date(nowMs);
    d.setDate(d.getDate() - 6);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, [nowMs]);

  const matchesDateFilter = (session: StudentOnlineSession): boolean => {
    const startDate = new Date(session.started_at);
    if (Number.isNaN(startDate.getTime())) return false;
    const sessionDayKey = toLocalDateKey(startDate);

    if (dateRange === 'today') return sessionDayKey === todayKey;
    if (dateRange === 'week') return startDate.getTime() >= weekStartMs;
    if (dateRange === 'custom') return !customDate || sessionDayKey === customDate;
    return true;
  };

  // Pre-compute per-student presence metrics
  const studentMetrics = useMemo(() => {
    return visibleStudents
      .filter(student => {
        if (selectedGroupId) {
          const inGroup = enrollments.some(
            e => e.group_id === selectedGroupId && e.student_id === student.id
          );
          if (!inGroup) return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          if (
            !student.full_name.toLowerCase().includes(q) &&
            !student.email.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .map(student => {
        const studentAllSessions = onlineSessions
          .filter(s => s.student_id === student.id)
          .sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at));

        const activeSession =
          studentAllSessions.find(s => isSessionEffectivelyOnline(s, nowMs)) || null;
        const isOnline = Boolean(activeSession);

        const lastSession = studentAllSessions[0] || null;
        const lastSeenAt = activeSession
          ? activeSession.last_active_at
          : lastSession?.ended_at || lastSession?.last_active_at || null;

        const todaySeconds = studentAllSessions
          .filter(s => toLocalDateKey(new Date(s.started_at)) === todayKey)
          .reduce((acc, s) => acc + getSessionDurationSeconds(s, nowMs), 0);

        const weekSeconds = studentAllSessions
          .filter(s => Date.parse(s.started_at) >= weekStartMs)
          .reduce((acc, s) => acc + getSessionDurationSeconds(s, nowMs), 0);

        const filteredSessions = studentAllSessions.filter(matchesDateFilter);
        const filteredSeconds = filteredSessions.reduce(
          (acc, s) => acc + getSessionDurationSeconds(s, nowMs),
          0
        );

        const studentGroupNames = enrollments
          .filter(
            e =>
              e.student_id === student.id &&
              (isManager || accessibleGroupIds.length === 0 || accessibleGroupIds.includes(e.group_id))
          )
          .map(e => groups.find(g => g.id === e.group_id)?.name)
          .filter((name): name is string => Boolean(name));

        return {
          student,
          isOnline,
          activeSession,
          lastSeenAt,
          todaySeconds,
          weekSeconds,
          filteredSeconds,
          filteredSessions,
          studentGroupNames: [...new Set(studentGroupNames)]
        };
      })
      .filter(item => {
        if (statusFilter === 'online') return item.isOnline;
        if (statusFilter === 'offline') return !item.isOnline;
        return true;
      })
      .sort((a, b) => {
        if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
        return b.todaySeconds - a.todaySeconds || a.student.full_name.localeCompare(b.student.full_name);
      });
  }, [
    visibleStudents,
    selectedGroupId,
    searchQuery,
    enrollments,
    onlineSessions,
    nowMs,
    todayKey,
    weekStartMs,
    dateRange,
    customDate,
    statusFilter,
    isManager,
    accessibleGroupIds,
    groups
  ]);

  // Global KPI summary across visible (unfiltered by status) students
  const summaryStats = useMemo(() => {
    const visibleIds = new Set(visibleStudents.map(s => s.id));
    const relevantSessions = onlineSessions.filter(s => visibleIds.has(s.student_id));
    const onlineStudentsSet = new Set(
      relevantSessions.filter(s => isSessionEffectivelyOnline(s, nowMs)).map(s => s.student_id)
    );
    const todaySessions = relevantSessions.filter(
      s => toLocalDateKey(new Date(s.started_at)) === todayKey
    );
    const totalTodaySeconds = todaySessions.reduce(
      (acc, s) => acc + getSessionDurationSeconds(s, nowMs),
      0
    );
    const totalWeekSeconds = relevantSessions
      .filter(s => Date.parse(s.started_at) >= weekStartMs)
      .reduce((acc, s) => acc + getSessionDurationSeconds(s, nowMs), 0);

    return {
      onlineCount: onlineStudentsSet.size,
      totalStudents: visibleStudents.length,
      todaySessionsCount: todaySessions.length,
      totalTodaySeconds,
      totalWeekSeconds
    };
  }, [visibleStudents, onlineSessions, nowMs, todayKey, weekStartMs]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn pb-12">
      {/* Spatial Header Banner */}
      <div className="spatial-card relative overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-white/10 p-4 sm:p-6 lg:p-8 shadow-2xl backdrop-blur-2xl specular-top">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                {t('online_presence_live_badge')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                {isManager
                  ? t('online_scope_all')
                  : accessibleGroupIds.length > 0
                  ? t('online_scope_assigned')
                  : t('online_scope_all')}
              </span>
            </div>

            <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <Activity className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-400 shrink-0" />
              <span className="text-holographic">{t('online_activity_title')}</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {t('online_activity_subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleManualRefresh()}
            disabled={isRefreshing}
            className="px-4 py-2.5 rounded-xl sm:rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-xs font-bold text-slate-100 border border-white/10 hover:border-emerald-500/40 flex items-center justify-center gap-2 transition-all self-start lg:self-auto shrink-0 min-h-[42px] touch-manipulation active:scale-95"
          >
            <RefreshCw className={`w-4 h-4 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{t('refresh_activity')}</span>
          </button>
        </div>
      </div>

      {/* Top 4 Telemetry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        <StatCard
          title={t('currently_online')}
          value={summaryStats.onlineCount}
          subtext={t('of_total_students', { total: summaryStats.totalStudents })}
          icon={Wifi}
          color="emerald"
          trend={summaryStats.onlineCount > 0 ? t('live_now_label') : t('none_online_label')}
          trendUp={summaryStats.onlineCount > 0}
        />

        <StatCard
          title={t('today_total_time')}
          value={formatDuration(summaryStats.totalTodaySeconds, language)}
          subtext={t('today_active_duration_desc')}
          icon={Clock}
          color="cyan"
          trend={t('today_label')}
          trendUp={true}
        />

        <StatCard
          title={t('weekly_total_time')}
          value={formatDuration(summaryStats.totalWeekSeconds, language)}
          subtext={t('last_7_days_desc')}
          icon={Calendar}
          color="indigo"
          trend={t('weekly_label')}
          trendUp={true}
        />

        <StatCard
          title={t('today_sessions_count')}
          value={summaryStats.todaySessionsCount}
          subtext={t('recorded_logins_today')}
          icon={Users}
          color="purple"
          trend={t('heartbeat_active_label')}
          trendUp={true}
        />
      </div>

      {/* Filters & Search Bar */}
      <div className="spatial-card rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-white/10 p-4 sm:p-5 backdrop-blur-2xl space-y-4 shadow-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('search_by_name_email')}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Group Filter */}
          <select
            value={selectedGroupId}
            onChange={e => setSelectedGroupId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="">{t('all_groups_option')}</option>
            {visibleGroups.map(group => (
              <option key={group.id} value={group.id}>
                {group.name} ({group.course_name})
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as StatusFilter)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="all">{t('all_statuses')}</option>
            <option value="online">🟢 Online</option>
            <option value="offline">⚪ Offline</option>
          </select>

          {/* Date Range Filter */}
          <div className="flex items-center gap-2">
            <select
              value={dateRange}
              onChange={e => setDateRange(e.target.value as DateRangeFilter)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="today">{t('today_label')}</option>
              <option value="week">{t('last_7_days_label')}</option>
              <option value="all">{t('all_time_label')}</option>
              <option value="custom">{t('specific_date_label')}</option>
            </select>
            {dateRange === 'custom' && (
              <input
                type="date"
                value={customDate}
                onChange={e => setCustomDate(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500 shrink-0"
              />
            )}
          </div>
        </div>
      </div>

      {/* Student Online Roster & Session History */}
      <div className="spatial-card rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-white/10 overflow-hidden shadow-2xl backdrop-blur-2xl">
        <div className="p-4 sm:p-5 border-b border-white/10 bg-slate-950/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <History className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm sm:text-base font-black text-white tracking-tight">
              {t('student_sessions_roster')}
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-400">
            {t('students_count', { count: studentMetrics.length })}
          </span>
        </div>

        {studentMetrics.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-xs">
            <WifiOff className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            {t('no_matching_student_activity')}
          </div>
        ) : (
          <div className="overflow-x-visible md:overflow-x-auto">
            <table className="block w-full border-collapse text-left md:table">
              <thead className="hidden md:table-header-group">
                <tr className="border-b border-white/10 bg-slate-950/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">{t('student_column')}</th>
                  <th className="px-4 py-3.5">{t('presence_status_column')}</th>
                  <th className="px-4 py-3.5">{t('today_time_column')}</th>
                  <th className="px-4 py-3.5">{t('weekly_time_column')}</th>
                  <th className="px-5 py-3.5 text-right">{t('sessions_history_column')}</th>
                </tr>
              </thead>
              <tbody className="block divide-y divide-white/5 text-xs md:table-row-group">
                {studentMetrics.map(item => {
                  const isExpanded = expandedStudentId === item.student.id;
                  const latestPeriodSession = item.filteredSessions[0];

                  return (
                    <React.Fragment key={item.student.id}>
                      <tr className="block p-4 md:table-row md:p-0 hover:bg-slate-800/35 transition-colors">
                        {/* Student Info */}
                        <td className="block pb-3 md:table-cell md:px-5 md:py-4 border-b border-white/5 md:border-0">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative shrink-0">
                              <img
                                src={getAvatarDisplayUrl(item.student.avatar_url)}
                                alt={item.student.full_name}
                                className="w-10 h-10 rounded-full object-cover border border-white/15"
                              />
                              <span
                                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-slate-950 ${
                                  item.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                                }`}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-white text-sm truncate">
                                {item.student.full_name}
                              </p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {item.studentGroupNames.slice(0, 2).map(name => (
                                  <span
                                    key={name}
                                    className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 truncate max-w-[170px]"
                                  >
                                    {name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Live Status & Current/Last Session */}
                        <td className="block py-3 md:table-cell md:px-4 md:py-4 border-b border-white/5 md:border-0">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 md:hidden">
                            {t('presence_status_column')}
                          </span>
                          {item.isOnline && item.activeSession ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                Online
                              </span>
                              <p className="text-[11px] text-emerald-300/90 font-mono">
                                {formatSessionRange(item.activeSession, language, nowMs)}
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-800/90 text-slate-300 border border-white/10">
                                <span className="w-2 h-2 rounded-full bg-slate-500" />
                                Offline
                              </span>
                              <p className="text-[11px] text-slate-400">
                                {t('last_seen_label')}: <span className="text-slate-200 font-semibold">{formatLastSeen(item.lastSeenAt, language)}</span>
                              </p>
                            </div>
                          )}
                        </td>

                        {/* Today + Weekly Metrics (side-by-side on mobile, separate columns on desktop) */}
                        <td className="block py-3 md:table-cell md:px-4 md:py-4 border-b border-white/5 md:border-0">
                          <div className="grid grid-cols-2 gap-3 md:block">
                            <div>
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5 md:hidden">
                                {t('today_time_column')}
                              </span>
                              <span className="font-mono font-black text-cyan-300 text-xs sm:text-sm">
                                {formatDuration(item.todaySeconds, language)}
                              </span>
                            </div>
                            <div className="md:hidden">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                                {t('weekly_time_column')}
                              </span>
                              <span className="font-mono font-black text-indigo-300 text-xs sm:text-sm">
                                {formatDuration(item.weekSeconds, language)}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="hidden md:table-cell px-4 py-4">
                          <span className="font-mono font-black text-indigo-300 text-sm">
                            {formatDuration(item.weekSeconds, language)}
                          </span>
                        </td>

                        {/* History Toggle & Latest Session Preview */}
                        <td className="block pt-3 md:table-cell md:px-5 md:py-4 md:text-right">
                          <div className="flex items-center justify-between md:justify-end gap-3">
                            {latestPeriodSession && (
                              <span className="text-[11px] text-slate-400 md:hidden truncate max-w-[190px]">
                                {formatSessionRange(latestPeriodSession, language, nowMs)}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedStudentId(isExpanded ? null : item.student.id)
                              }
                              className="px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-white/10 inline-flex items-center gap-1.5 transition-all touch-manipulation active:scale-95 ml-auto"
                            >
                              <span>
                                {t('sessions_count_badge', { count: item.filteredSessions.length })}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Session History Drawer */}
                      {isExpanded && (
                        <tr className="block md:table-row bg-slate-950/75">
                          <td colSpan={5} className="block md:table-cell px-4 py-4 sm:px-6">
                            <div className="rounded-2xl border border-white/10 bg-slate-900/90 p-4 space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/10">
                                <p className="text-xs font-black text-white flex items-center gap-2">
                                  <History className="w-4 h-4 text-cyan-400" />
                                  {t('session_history_for', { name: item.student.full_name })}
                                </p>
                                <span className="text-[11px] font-mono font-bold text-emerald-300">
                                  {t('selected_period_total')}: {formatDuration(item.filteredSeconds, language)}
                                </span>
                              </div>

                              {item.filteredSessions.length === 0 ? (
                                <p className="text-xs text-slate-400 italic py-2">
                                  {t('no_sessions_in_period')}
                                </p>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                                  {item.filteredSessions.map(sess => {
                                    const sessOnline = isSessionEffectivelyOnline(sess, nowMs);
                                    return (
                                      <div
                                        key={sess.id}
                                        className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                                          sessOnline
                                            ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                                            : 'bg-slate-950/70 border-white/10 text-slate-300'
                                        }`}
                                      >
                                        <div className="min-w-0">
                                          <p className="font-mono font-bold text-[11px] text-white truncate">
                                            {formatSessionRange(sess, language, nowMs)}
                                          </p>
                                          <p className="text-[10px] text-slate-400 mt-0.5">
                                            {sessOnline ? t('active_session_now') : t('completed_session')}
                                          </p>
                                        </div>
                                        <span
                                          className={`w-2 h-2 rounded-full shrink-0 ${
                                            sessOnline ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
                                          }`}
                                        />
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
