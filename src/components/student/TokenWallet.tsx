import React from 'react';
import {
  Coins,
  Award,
  Sparkles,
  TrendingUp,
  Gift,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export const TokenWallet: React.FC = () => {
  const { currentUser } = useAuth();
  const { getStudentTokenBalance, submissions, quizzes } = useData();

  if (!currentUser) return null;

  const totalTokens = getStudentTokenBalance(currentUser.id);
  const mySubmissions = submissions.filter(s => s.student_id === currentUser.id);

  // Gamification Tier
  const getTier = (tokens: number) => {
    if (tokens >= 500) return { name: 'Diamond Scholar', next: 1000, color: 'text-cyan-400' };
    if (tokens >= 300) return { name: 'Gold Scholar', next: 500, color: 'text-amber-400' };
    if (tokens >= 150) return { name: 'Silver Scholar', next: 300, color: 'text-slate-300' };
    return { name: 'Bronze Scholar', next: 150, color: 'text-amber-600' };
  };

  const tier = getTier(totalTokens);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
              Gamified Economics
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5 mt-1">
            <Coins className="w-6 h-6 text-amber-400" />
            English Token Wallet &amp; Rewards
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Accumulate tokens through verified English quiz challenges to redeem academic scholarships
          </p>
        </div>
      </div>

      {/* Main Balance Display Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-amber-500/40 bg-gradient-to-br from-amber-950/20 via-slate-900 to-indigo-950/30 glow-amber flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border-2 border-amber-500/40 shadow-xl shadow-amber-500/20">
            <Coins className="w-12 h-12 animate-pulse" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400/90">
              Total Token Balance
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-4xl sm:text-5xl font-black text-amber-300 font-mono tracking-tight">
                {totalTokens}
              </span>
              <span className="text-sm font-semibold text-amber-400">Tokens 🪙</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Current Rank Tier:{' '}
              <span className={`font-bold ${tier.color}`}>{tier.name}</span>
            </p>
          </div>
        </div>

        {/* Tier Progress */}
        <div className="w-full md:w-72 p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Next Tier Progress:</span>
            <span className="text-amber-400 font-bold">{totalTokens} / {tier.next}</span>
          </div>
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-amber-500 to-yellow-300 h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, (totalTokens / tier.next) * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Earn {Math.max(0, tier.next - totalTokens)} more tokens to level up!
          </p>
        </div>
      </div>

      {/* Reward Perks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit">
            <Gift className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white">Full Term Scholarship</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Top 3 students at the end of each semester receive 100% tuition coverage for next term.
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit">
            <Award className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white">Free Mock Exam Vouchers</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Redeem 200 tokens for official Cambridge &amp; British Council full-length mock vouchers.
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 w-fit">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white">Exclusive 1-on-1 Tutoring</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Book private IELTS Speaking or Writing feedback sessions with senior master teachers.
          </p>
        </div>
      </div>

      {/* Token Earning History */}
      <div className="glass-panel rounded-2xl border border-slate-800 p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Token Earning Breakdown &amp; Transaction History
        </h3>

        {mySubmissions.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-4 text-center">
            You haven't completed any quizzes yet. Go to Quiz Center to earn your first tokens!
          </p>
        ) : (
          <div className="divide-y divide-slate-800">
            {mySubmissions.map(sub => {
              const quiz = quizzes.find(q => q.id === sub.quiz_id);
              return (
                <div
                  key={sub.id}
                  className="py-3.5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
                      +{sub.tokens_earned}
                    </div>
                    <div>
                      <p className="font-bold text-white">{quiz?.title || 'English Quiz'}</p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {new Date(sub.submitted_at).toLocaleDateString()} • Score: {sub.score}%
                      </p>
                    </div>
                  </div>

                  <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                    +{sub.tokens_earned} 🪙
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
