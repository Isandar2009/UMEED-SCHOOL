import React, { useState } from 'react';
import {
  Award,
  Clock,
  Coins,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronLeft,
  X,
  AlertCircle
} from 'lucide-react';
import { Quiz } from '../../types';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface QuizPlayerModalProps {
  quiz: Quiz;
  isOpen: boolean;
  onClose: () => void;
}

export const QuizPlayerModal: React.FC<QuizPlayerModalProps> = ({
  quiz,
  isOpen,
  onClose
}) => {
  const { currentUser } = useAuth();
  const { submitQuiz } = useData();
  const { t, language } = useLanguage();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    score: number;
    tokensEarned: number;
    passed: boolean;
    correctAnswers: Record<string, string>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const questions = quiz.questions;
  const currentQ = questions[currentIdx];
  const isLastQuestion = currentIdx === questions.length - 1;

  const handleSelectAnswer = (ans: string) => {
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: ans
    }));
  };

  const handleSubmit = async () => {
    if (!currentUser) return;
    setError(null);
    try {
      setResult(await submitQuiz(quiz.id, answers));
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not submit quiz.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel w-full max-w-xl rounded-2xl sm:rounded-3xl border border-slate-700 p-4 sm:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                {language === 'uz' ? 'Ingliz Tili Test Sinovi' : 'English Quiz Challenge'}
              </span>
              <span className="text-xs font-semibold text-amber-300 flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-400" /> {quiz.token_reward} {t('tokens_unit')}
              </span>
            </div>
            {error && <div role="alert" className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">{error}</div>}
            <h3 className="text-base font-bold text-white mt-1 leading-snug">
              {quiz.title}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {!result ? (
          <div className="mt-6 space-y-6">
            {/* Progress Bar & Stepper */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {t('question_of', { current: currentIdx + 1, total: questions.length })}
                </span>
                <span className="flex items-center gap-1 text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  {t('passing_score')}: {quiz.passing_score || 70}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-gradient-to-r from-amber-500 to-indigo-500 h-full transition-all duration-300"
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Current Question */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
              <h4 className="text-base font-bold text-white leading-relaxed">
                {currentQ.question}
              </h4>

              {currentQ.type === 'multiple_choice' && currentQ.options ? (
                <div className="space-y-2.5">
                  {currentQ.options.map((opt, i) => {
                    const isSelected = answers[currentQ.id] === opt;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectAnswer(opt)}
                        className={`w-full p-3.5 rounded-xl text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between border ${
                          isSelected
                            ? 'bg-amber-500/20 text-white border-amber-500/80 shadow-md shadow-amber-500/10'
                            : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span>{opt}</span>
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'border-amber-400 bg-amber-400'
                              : 'border-slate-600'
                          }`}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    {t('type_answer')}
                  </label>
                  <input
                    type="text"
                    placeholder={language === 'uz' ? 'Javob soʻzini kiriting...' : 'Single term or short phrase...'}
                    value={answers[currentQ.id] || ''}
                    onChange={e => handleSelectAnswer(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}
            </div>

            {/* Stepper Navigation */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(prev => prev - 1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-30 flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> {t('previous_btn')}
              </button>

              {isLastQuestion ? (
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/30 flex items-center gap-1.5 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" /> {t('submit_quiz_now')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentIdx(prev => prev + 1)}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
                >
                  {t('next_btn')} <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Automated Grading Results Display */
          <div className="mt-6 text-center space-y-5 animate-fadeIn">
            <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-xl border ${
              result.passed
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
            }`}>
              {result.passed ? (
                <Award className="w-10 h-10 animate-bounce" />
              ) : (
                <AlertCircle className="w-10 h-10" />
              )}
            </div>

            <div>
              <span
                className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                  result.passed
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}
              >
                {result.passed ? t('challenge_passed') : t('below_threshold')}
              </span>

              <h3 className="text-3xl font-extrabold text-white mt-3 font-mono">
                {result.score}%
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {t('passing_score')}: {quiz.passing_score || 70}%
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 max-w-sm mx-auto">
              <p className="text-xs font-semibold text-amber-300">
                {language === 'uz' ? 'Hamyoningizga oʻtkazilgan tokenlar:' : 'Tokens Awarded to Your Wallet:'}
              </p>
              <p className="text-2xl font-extrabold text-amber-400 mt-1 flex items-center justify-center gap-1.5">
                <Coins className="w-6 h-6" /> +{result.tokensEarned} Tokens
              </p>
              <p className="text-[11px] text-amber-400/80 mt-1">
                {language === 'uz' ? 'Ingliz tili reytingingiz yangilandi!' : 'Your ranking on the English Leaderboard has been refreshed!'}
              </p>
            </div>

            {/* Answer Breakdown Review */}
            <div className="text-left space-y-2 max-h-48 overflow-y-auto pr-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {t('question_breakdown')}
              </p>
              {questions.map((q, idx) => {
                const userAns = (answers[q.id] || '').trim().toLowerCase();
                const correctAnswer = result.correctAnswers[q.id] || '';
                const correctAns = correctAnswer.trim().toLowerCase();
                const isCorrect = userAns === correctAns;

                return (
                  <div
                    key={q.id}
                    className={`p-3 rounded-xl border text-xs ${
                      isCorrect
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">
                        {idx + 1}. {q.question}
                      </span>
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] mt-1 text-slate-300">
                      {t('your_answer')}{' '}
                      <span className="font-mono text-white">{answers[q.id] || '(Boʻsh)'}</span>
                      {!isCorrect && (
                        <> • {t('correct_answer_label')}{' '}
                          <span className="font-mono text-emerald-400">{correctAnswer}</span>
                        </>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition-all"
            >
              {t('close_and_check_leaderboard')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
