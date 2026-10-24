import React from 'react';
import {
  Users,
  Award,
  FolderTree,
  CreditCard,
  Coins,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { StatCard } from '../common/StatCard';
import { Link } from 'react-router-dom';

export const AdminOverview: React.FC = () => {
  const { allUsers, groups, studentTokens, payments, news } = useData();
  const { t, language } = useLanguage();

  const totalStudents = allUsers.filter(u => u.role === 'student').length;
  const totalTeachers = allUsers.filter(u => u.role === 'teacher').length;
  const totalGroups = groups.length;

  // Calculate total distributed tokens
  const totalTokensDistributed = Object.values(studentTokens).reduce(
    (acc, curr) => acc + curr,
    0
  );

  // Payment statistics
  const totalPayments = payments.length;
  const paidCount = payments.filter(p => p.status === 'paid').length;
  const pendingCount = payments.filter(p => p.status === 'pending').length;
  const overdueCount = payments.filter(p => p.status === 'overdue').length;
  const collectionRate = totalPayments > 0 ? Math.round((paidCount / totalPayments) * 100) : 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t('admin_overview_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t('admin_overview_subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/groups"
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <FolderTree className="w-4 h-4 text-indigo-400" />
            {t('manage_groups_btn')}
          </Link>
          <Link
            to="/admin/news"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            {t('publish_announcement_btn')}
          </Link>
        </div>
      </div>

      {/* Top 5 Stat Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title={t('stat_total_students')}
          value={totalStudents}
          subtext={language === 'uz' ? '4 ta fan boʻyicha oʻquvchilar' : 'Enrolled across 4 subjects'}
          icon={Users}
          color="indigo"
          trend="+12% term"
          trendUp={true}
        />

        <StatCard
          title={t('stat_total_teachers')}
          value={totalTeachers}
          subtext={language === 'uz' ? "Markaz o'qituvchilari" : 'Faculty instructors'}
          icon={Award}
          color="emerald"
        />

        <StatCard
          title={t('stat_active_groups')}
          value={totalGroups}
          subtext={language === 'uz' ? 'Joriy dars guruhlari' : 'Classes in session'}
          icon={FolderTree}
          color="cyan"
        />

        <StatCard
          title={t('stat_token_distribution')}
          value={`${totalTokensDistributed.toLocaleString()} 🪙`}
          subtext={language === 'uz' ? 'Ingliz tili test mukofotlari' : 'English Quiz Rewards'}
          icon={Coins}
          color="amber"
          trend="Gamified"
          trendUp={true}
        />

        <StatCard
          title={t('stat_tuition_collection')}
          value={`${collectionRate}%`}
          subtext={`${paidCount} / ${totalPayments} ${language === 'uz' ? "to'langan" : 'paid'}`}
          icon={CreditCard}
          color="purple"
          trend={overdueCount > 0 ? `${overdueCount} Overdue` : 'Healthy'}
          trendUp={overdueCount === 0}
        />
      </div>

      {/* Middle Section: Financial Overview & Group Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Tracker Progress Card */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                Monthly Tuition Status Breakdown
              </h3>
              <p className="text-xs text-slate-400">Current active billing cycle: October 2026</p>
            </div>
            <Link
              to="/admin/payments"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              View details <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Graphical status bar */}
          <div className="space-y-3 mt-4">
            <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden flex border border-slate-800">
              <div
                style={{ width: `${(paidCount / (totalPayments || 1)) * 100}%` }}
                className="bg-emerald-500 h-full transition-all"
                title={`Paid: ${paidCount}`}
              />
              <div
                style={{ width: `${(pendingCount / (totalPayments || 1)) * 100}%` }}
                className="bg-amber-500 h-full transition-all"
                title={`Pending: ${pendingCount}`}
              />
              <div
                style={{ width: `${(overdueCount / (totalPayments || 1)) * 100}%` }}
                className="bg-rose-500 h-full transition-all"
                title={`Overdue: ${overdueCount}`}
              />
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Paid
                </div>
                <p className="text-xl font-bold text-white mt-1">{paidCount} Students</p>
                <p className="text-[11px] text-emerald-400/80">Completed on time</p>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <div className="flex items-center gap-1.5 text-amber-400 text-xs font-semibold">
                  <Clock className="w-4 h-4" /> Pending
                </div>
                <p className="text-xl font-bold text-white mt-1">{pendingCount} Students</p>
                <p className="text-[11px] text-amber-400/80">Approaching due date</p>
              </div>

              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <div className="flex items-center gap-1.5 text-rose-400 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4" /> Overdue
                </div>
                <p className="text-xl font-bold text-white mt-1">{overdueCount} Students</p>
                <p className="text-[11px] text-rose-400/80">Payment follow-up required</p>
              </div>
            </div>
          </div>
        </div>

        {/* English Gamification Quick Card */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider uppercase text-amber-400">
                English Tokenomics
              </span>
              <Coins className="w-5 h-5 text-amber-400" />
            </div>
            <h4 className="text-lg font-bold text-white mt-2">Active Reward Circulation</h4>
            <p className="text-xs text-slate-400 mt-1">
              English students earn tokens through verified automated quiz submissions.
            </p>

            <div className="mt-5 p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Total Awarded:</span>
                <span className="text-white font-bold">{totalTokensDistributed} Tokens</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Leaderboard Leader:</span>
                <span className="text-amber-400 font-bold">Zilola Alimova (380 🪙)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Active Quizzes:</span>
                <span className="text-emerald-400 font-bold">2 Live Quizzes</span>
              </div>
            </div>
          </div>

          <Link
            to="/admin/users"
            className="mt-6 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 text-center border border-slate-700 transition-colors"
          >
            Manage Student Tokens &amp; Rosters
          </Link>
        </div>
      </div>

      {/* Bottom Section: Active Course Groups & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Groups Overview */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-indigo-400" />
              Active Course Groups (4 Core Subjects)
            </h3>
            <Link
              to="/admin/groups"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Manage all &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {groups.map(group => (
              <div
                key={group.id}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{group.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {group.course_name}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Instructor: <span className="text-slate-300">{group.teacher_name || 'Unassigned'}</span> • {group.schedule}
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg">
                  {group.student_count || 4} Students
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Announcements */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              Center Announcements &amp; News
            </h3>
            <Link
              to="/admin/news"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Post news &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {news.slice(0, 3).map(item => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex gap-3 hover:border-slate-700 transition-colors"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-800"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-white truncate">{item.title}</h5>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                    {item.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
