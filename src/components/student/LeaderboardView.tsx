import React, { useState } from 'react';
import {
  Trophy,
  Award,
  Coins,
  Crown,
  Medal,
  Users,
  Building
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface LeaderboardViewProps {
  currentGroupId?: string;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ currentGroupId }) => {
  const { currentUser } = useAuth();
  const { getLeaderboard, groups } = useData();
  const { t, language } = useLanguage();

  const englishGroups = groups.filter(
    g => g.course_name === 'English' || g.course_id === 'course-1'
  );

  const [scope, setScope] = useState<'group' | 'center'>(currentGroupId ? 'group' : 'center');
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    currentGroupId || englishGroups[0]?.id || ''
  );

  const leaderboardData = getLeaderboard(scope === 'group' ? selectedGroupId : undefined);

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-500/30 text-xs">
          <Crown className="w-4 h-4" />
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-400 to-slate-200 text-slate-950 flex items-center justify-center font-black shadow-md text-xs">
          <Medal className="w-4 h-4" />
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-700 to-amber-600 text-white flex items-center justify-center font-black shadow-md text-xs">
          <Award className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 text-slate-400 flex items-center justify-center font-bold text-xs">
        #{rank}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
              {language === 'uz' ? 'Ingliz Tili Maxsus Reytingi' : 'Exclusive English Ranking'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5 mt-1">
            <Trophy className="w-6 h-6 text-amber-400" />
            {t('rankings_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t('rankings_subtitle')}
          </p>
        </div>

        {/* Scope Switcher Tabs */}
        <div className="flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setScope('group')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              scope === 'group'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            {t('my_group_ranking')}
          </button>

          <button
            onClick={() => setScope('center')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              scope === 'center'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            {t('center_wide_ranking')}
          </button>
        </div>
      </div>

      {/* Group selector if group scope */}
      {scope === 'group' && (
        <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-semibold">{t('filtering_group')}</span>
          <select
            value={selectedGroupId}
            onChange={e => setSelectedGroupId(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
          >
            {englishGroups.map(g => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Top 3 Podium Cards */}
      {leaderboardData.length >= 3 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          {/* Silver #2 */}
          <div className="order-2 sm:order-1 glass-panel p-5 rounded-2xl border border-slate-700 flex flex-col items-center text-center justify-between">
            <div className="flex flex-col items-center">
              <div className="relative mb-2">
                <img
                  src={
                    leaderboardData[1].avatar_url ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${leaderboardData[1].student_name}`
                  }
                  alt={leaderboardData[1].student_name}
                  className="w-16 h-16 rounded-full border-2 border-slate-300 object-cover"
                />
                <div className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-slate-300 text-slate-900 text-xs font-black flex items-center justify-center">
                  2
                </div>
              </div>
              <p className="font-bold text-white text-sm mt-1">{leaderboardData[1].student_name}</p>
              <p className="text-[11px] text-slate-400">{leaderboardData[1].group_name}</p>
            </div>
            <div className="mt-3 py-1.5 px-3 rounded-full bg-slate-800 text-slate-200 font-bold text-xs flex items-center gap-1 border border-slate-700">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              {leaderboardData[1].total_tokens} Tokens
            </div>
          </div>

          {/* Gold #1 */}
          <div className="order-1 sm:order-2 glass-panel p-6 rounded-2xl border-2 border-amber-500/50 bg-gradient-to-b from-amber-950/20 to-slate-900 flex flex-col items-center text-center justify-between glow-amber scale-105">
            <div className="flex flex-col items-center">
              <Crown className="w-6 h-6 text-amber-400 animate-bounce mb-1" />
              <div className="relative mb-2">
                <img
                  src={
                    leaderboardData[0].avatar_url ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${leaderboardData[0].student_name}`
                  }
                  alt={leaderboardData[0].student_name}
                  className="w-20 h-20 rounded-full border-2 border-amber-400 object-cover"
                />
                <div className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center shadow-lg">
                  1
                </div>
              </div>
              <p className="font-extrabold text-white text-base mt-1">
                {leaderboardData[0].student_name}
              </p>
              <p className="text-xs text-amber-300/80">{leaderboardData[0].group_name}</p>
            </div>
            <div className="mt-4 py-2 px-4 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/30">
              <Coins className="w-4 h-4" />
              {leaderboardData[0].total_tokens} Tokens
            </div>
          </div>

          {/* Bronze #3 */}
          <div className="order-3 glass-panel p-5 rounded-2xl border border-amber-800/40 flex flex-col items-center text-center justify-between">
            <div className="flex flex-col items-center">
              <div className="relative mb-2">
                <img
                  src={
                    leaderboardData[2].avatar_url ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${leaderboardData[2].student_name}`
                  }
                  alt={leaderboardData[2].student_name}
                  className="w-16 h-16 rounded-full border-2 border-amber-700 object-cover"
                />
                <div className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-amber-700 text-white text-xs font-black flex items-center justify-center">
                  3
                </div>
              </div>
              <p className="font-bold text-white text-sm mt-1">{leaderboardData[2].student_name}</p>
              <p className="text-[11px] text-slate-400">{leaderboardData[2].group_name}</p>
            </div>
            <div className="mt-3 py-1.5 px-3 rounded-full bg-slate-800 text-slate-200 font-bold text-xs flex items-center gap-1 border border-slate-700">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              {leaderboardData[2].total_tokens} Tokens
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="divide-y divide-slate-800">
          {leaderboardData.map(entry => {
            const isMe = entry.student_id === currentUser?.id;

            return (
              <div
                key={entry.student_id}
                className={`p-4 flex items-center justify-between transition-colors ${
                  isMe
                    ? 'bg-amber-500/10 border-l-4 border-amber-500'
                    : 'hover:bg-slate-900/30'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {getRankBadge(entry.rank)}

                  <img
                    src={
                      entry.avatar_url ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.student_name}`
                    }
                    alt={entry.student_name}
                    className="w-10 h-10 rounded-full border border-slate-700 object-cover"
                  />

                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-white">{entry.student_name}</p>
                      {isMe && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                          YOU
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{entry.group_name}</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono font-extrabold text-amber-400 text-base flex items-center justify-end gap-1">
                    <Coins className="w-4 h-4" />
                    {entry.total_tokens}
                  </div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                    Tokens Earned
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
