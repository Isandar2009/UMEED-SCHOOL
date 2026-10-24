import React, { useState } from 'react';
import {
  Award,
  Clock,
  Coins,
  CheckCircle2,
  AlertCircle,
  Play
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Quiz } from '../../types';
import { QuizPlayerModal } from './QuizPlayerModal';

export const QuizCenter: React.FC = () => {
  const { currentUser } = useAuth();
  const { quizzes, submissions, groups, enrollments } = useData();

  const [activeQuizForPlayer, setActiveQuizForPlayer] = useState<Quiz | null>(null);

  // Groups student is enrolled in
  const myEnrolledGroupIds = enrollments
    .filter(e => e.student_id === currentUser?.id)
    .map(e => e.group_id);

  // Available English quizzes for the student
  const englishQuizzes = quizzes.filter(q => {
    // English group quizzes
    const group = groups.find(g => g.id === q.group_id);
    const isEng = group?.course_name === 'English' || group?.course_id === 'course-1';
    return isEng && (myEnrolledGroupIds.includes(q.group_id) || myEnrolledGroupIds.length === 0);
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
              English Exclusive Feature
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5 mt-1">
            <Award className="w-6 h-6 text-amber-400" />
            English Quiz Center &amp; Rewards
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Solve grammar, vocabulary, and reading challenges before deadlines to win tokens and climb the ranks
          </p>
        </div>
      </div>

      {/* Quizzes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {englishQuizzes.map(quiz => {
          const isExpired = new Date(quiz.deadline) < new Date();
          const submission = submissions.find(
            s => s.quiz_id === quiz.id && s.student_id === currentUser?.id
          );
          const hasSubmitted = Boolean(submission);

          return (
            <div
              key={quiz.id}
              className={`glass-panel rounded-2xl p-6 border transition-all flex flex-col justify-between ${
                hasSubmitted
                  ? 'border-emerald-500/30 bg-emerald-950/10'
                  : isExpired
                  ? 'border-slate-800 opacity-60'
                  : 'border-amber-500/40 glow-amber'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700 uppercase">
                    {quiz.group_name || 'English Group'}
                  </span>

                  {hasSubmitted ? (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Completed ({submission?.score}%)
                    </span>
                  ) : isExpired ? (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Expired &amp; Locked
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1 animate-pulse">
                      <Clock className="w-3.5 h-3.5" /> Live Challenge
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-white leading-snug">{quiz.title}</h3>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Reward Tokens
                    </span>
                    <span className="text-amber-400 font-extrabold flex items-center gap-1 mt-0.5">
                      <Coins className="w-3.5 h-3.5" />
                      +{quiz.token_reward} Tokens
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Challenge Format
                    </span>
                    <span className="text-white font-extrabold mt-0.5">
                      {quiz.questions.length} Questions
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  Submission Deadline: {new Date(quiz.deadline).toLocaleString()}
                </p>
              </div>

              {/* Action Button */}
              <div className="mt-6 pt-4 border-t border-slate-800/80">
                {hasSubmitted ? (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Tokens Credited:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1 font-mono">
                      +{submission?.tokens_earned} Tokens 🪙
                    </span>
                  </div>
                ) : isExpired ? (
                  <button
                    disabled
                    className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-500 text-xs font-semibold cursor-not-allowed"
                  >
                    Deadline Expired (Submissions Closed)
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveQuizForPlayer(quiz)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 transition-all"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Take Quiz Now
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quiz Modal */}
      {activeQuizForPlayer && (
        <QuizPlayerModal
          quiz={activeQuizForPlayer}
          isOpen={Boolean(activeQuizForPlayer)}
          onClose={() => setActiveQuizForPlayer(null)}
        />
      )}
    </div>
  );
};
