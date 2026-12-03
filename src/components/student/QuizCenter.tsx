import React, { useState } from 'react';
import {
  Award,
  Clock,
  Coins,
  CheckCircle2,
  AlertCircle,
  Play,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { Quiz } from '../../types';
import { QuizPlayerModal } from './QuizPlayerModal';
import { formatDate } from '../../lib/date';

export const QuizCenter: React.FC = () => {
  const { currentUser } = useAuth();
  const { quizzes, submissions, groups, enrollments } = useData();
  const { t, language } = useLanguage();

  const [activeQuizForPlayer, setActiveQuizForPlayer] = useState<Quiz | null>(null);

  // Groups student is enrolled in
  const myEnrolledGroupIds = enrollments
    .filter(e => e.student_id === currentUser?.id)
    .map(e => e.group_id);

  // Available English quizzes for the student
  const englishQuizzes = quizzes.filter(q => {
    const group = groups.find(g => g.id === q.group_id);
    const isEng = group?.course_name === 'English' || group?.course_id === 'course-1';
    return isEng && myEnrolledGroupIds.includes(q.group_id);
  });

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl shadow-amber-950/20">
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                {language === 'uz' ? 'Ingliz Tili Maxsus Bo‘limi' : 'English Exclusive Feature'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2 flex items-center gap-2.5">
              {language === 'uz' ? 'Ingliz Tili Test Markazi va Mukofotlar' : 'English Quiz Center & Rewards'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {language === 'uz'
                ? 'Grammatika, lug‘at va o‘qish testlarini muddatidan oldin yechib, tokenlar yuting va reytingda ko‘tariling.'
                : 'Solve grammar, vocabulary, and reading challenges before deadlines to win tokens and climb the ranks.'}
            </p>
          </div>
        </div>
      </div>

      {/* Quizzes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {englishQuizzes.length === 0 ? (
          <div className="rounded-3xl p-12 text-center bg-slate-900/60 border border-slate-800 text-slate-400 text-xs md:col-span-2">
            <Award className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            {language === 'uz'
              ? 'Hozircha sizning guruhlaringiz uchun yangi testlar yo‘q.'
              : 'No English quizzes available for your enrolled groups at the moment.'}
          </div>
        ) : (
          englishQuizzes.map(quiz => {
            const isExpired = new Date(quiz.deadline) < new Date();
            const submission = submissions.find(
              s => s.quiz_id === quiz.id && s.student_id === currentUser?.id
            );
            const hasSubmitted = Boolean(submission);

            return (
              <div
                key={quiz.id}
                className={`rounded-3xl p-6 sm:p-7 border backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between shadow-xl ${
                  hasSubmitted
                    ? 'border-emerald-500/30 bg-emerald-950/15'
                    : isExpired
                    ? 'border-slate-800/80 bg-slate-950/60 opacity-70'
                    : 'border-amber-500/40 bg-gradient-to-b from-slate-900/90 to-amber-950/20 shadow-amber-950/15'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3.5">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-xl bg-slate-950 text-amber-400 border border-slate-800 uppercase tracking-wider">
                      {quiz.group_name || 'English Cohort'}
                    </span>

                    {hasSubmitted ? (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{language === 'uz' ? `Bajarildi (${submission?.score}%)` : `Completed (${submission?.score}%)`}</span>
                      </span>
                    ) : isExpired ? (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-300 border border-rose-500/25 flex items-center gap-1.5 whitespace-nowrap">
                        <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                        <span>{language === 'uz' ? 'Muddati tugagan' : 'Expired & Locked'}</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 whitespace-nowrap animate-pulse">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{language === 'uz' ? 'Faol Test' : 'Live Challenge'}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-black text-white leading-snug tracking-tight">{quiz.title}</h3>

                  <div className="mt-4 grid grid-cols-2 gap-3.5 text-xs">
                    <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                        {language === 'uz' ? 'Mukofot Tokenlari' : 'Reward Tokens'}
                      </span>
                      <span className="text-amber-300 font-black text-sm flex items-center gap-1.5 mt-1">
                        <Coins className="w-4 h-4 text-amber-400" />
                        +{quiz.token_reward} {t('tokens_unit')}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                        {language === 'uz' ? 'Test Formati' : 'Challenge Format'}
                      </span>
                      <span className="text-white font-black text-sm flex items-center gap-1.5 mt-1">
                        <HelpCircle className="w-4 h-4 text-indigo-400" />
                        {quiz.questions.length} {language === 'uz' ? 'ta savol' : 'Questions'}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{language === 'uz' ? 'Topshirish muddati:' : 'Submission Deadline:'} </span>
                    <span className="text-slate-300 font-semibold">{formatDate(new Date(quiz.deadline), 'date-time', language)}</span>
                  </p>
                </div>

                {/* Action Button */}
                <div className="mt-6 pt-4 border-t border-slate-800/80">
                  {hasSubmitted ? (
                    <div className="flex items-center justify-between text-xs p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-slate-400 font-medium">{t('tokens_credited')}</span>
                      <span className="text-emerald-400 font-black flex items-center gap-1 font-mono text-sm">
                        +{submission?.tokens_earned} Tokens 🪙
                      </span>
                    </div>
                  ) : isExpired ? (
                    <button
                      disabled
                      className="w-full py-3 rounded-2xl bg-slate-950 text-slate-500 text-xs font-bold border border-slate-800 cursor-not-allowed"
                    >
                      {language === 'uz' ? 'Muddati tugagan (Qabul yopilgan)' : 'Deadline Expired (Submissions Closed)'}
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveQuizForPlayer(quiz)}
                      className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{language === 'uz' ? `Testni Boshlash (+${quiz.token_reward} 🪙)` : `Take Quiz Now (+${quiz.token_reward} 🪙)`}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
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
