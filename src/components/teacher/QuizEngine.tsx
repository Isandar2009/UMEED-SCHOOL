import React, { useEffect, useState } from 'react';
import {
  Award,
  Plus,
  Clock,
  Coins,
  CheckCircle2,
  Trash2,
  X,
  FileQuestion,
  Users,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../lib/date';
import { QuizQuestion } from '../../types';
import { getAccessibleGroupIds } from '../../lib/roles';
import { confirmMutation } from '../../lib/confirmMutation';

export const QuizEngine: React.FC = () => {
  const { currentUser } = useAuth();
  const { groups, quizzes, allUsers, addQuiz, deleteQuiz, submissions } = useData();
  const { t, language } = useLanguage();
  const accessibleGroupIds = getAccessibleGroupIds(currentUser, groups);

  // English groups assigned to this teacher or assistant
  const englishGroups = groups.filter(
    g =>
      (g.course_name === 'English' || g.course_id === 'course-1') &&
      accessibleGroupIds.includes(g.id)
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState(englishGroups[0]?.id || '');
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('2026-11-10T23:59');
  const [tokenReward, setTokenReward] = useState('50');
  const [passingScore, setPassingScore] = useState('75');

  useEffect(() => {
    if (englishGroups.length && !englishGroups.some(group => group.id === selectedGroupId)) {
      setSelectedGroupId(englishGroups[0].id);
    }
  }, [englishGroups, selectedGroupId]);

  const [questions, setQuestions] = useState<QuizQuestion[]>([
    {
      id: 'q-1',
      question: 'Choose the antonym for "meticulous":',
      type: 'multiple_choice',
      options: ['Careless', 'Thorough', 'Precise', 'Diligent'],
      correct_answer: 'Careless',
      points: 25
    },
    {
      id: 'q-2',
      question: 'Noun form of the verb "persevere":',
      type: 'short_answer',
      correct_answer: 'perseverance',
      points: 25
    }
  ]);

  const [activeTab, setActiveTab] = useState<'quizzes' | 'submissions'>('quizzes');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New question form helpers
  const [qType, setQType] = useState<'multiple_choice' | 'short_answer'>('multiple_choice');
  const [qPrompt, setQPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [qCorrect, setQCorrect] = useState('');

  const handleAddQuestion = () => {
    if (!qPrompt || !qCorrect) return;

    const newQ: QuizQuestion = {
      id: `q-${Date.now()}`,
      question: qPrompt,
      type: qType,
      options: qType === 'multiple_choice' ? [optA, optB, optC, optD].filter(Boolean) : undefined,
      correct_answer: qCorrect,
      points: 20
    };

    setQuestions([...questions, newQ]);
    setQPrompt('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setQCorrect('');
  };

  const handleRemoveQuestion = (id: string) => {
    const question = questions.find(item => item.id === id);
    if (!confirmMutation(language, 'remove', question?.question || id)) return;
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || questions.length === 0 || !selectedGroupId) return;
    if (!confirmMutation(language, 'save', title)) return;

    setErrorMsg(null);
    try {
      await addQuiz({
        group_id: selectedGroupId,
        title,
        deadline: new Date(deadline).toISOString(),
        token_reward: Number(tokenReward),
        passing_score: Number(passingScore),
        questions
      });

      setSuccessMsg(
        language === 'uz'
          ? `"${title}" testi ${tokenReward} token mukofoti bilan muvaffaqiyatli yaratildi!`
          : `Quiz "${title}" created with ${tokenReward} Token rewards!`
      );
      setIsModalOpen(false);
      setTitle('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not create quiz.');
    }
  };

  const handleDeleteQuiz = async (id: string) => {
    const quiz = quizzes.find(item => item.id === id);
    if (!confirmMutation(language, 'delete', quiz?.title || id)) return;
    setErrorMsg(null);
    try {
      await deleteQuiz(id);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not delete quiz.');
    }
  };

  const englishQuizzes = quizzes.filter(q =>
    englishGroups.some(eg => eg.id === q.group_id)
  );

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl shadow-amber-950/20">
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                {t('quiz_engine_exclusive_badge')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2 flex items-center gap-2.5">
              {t('quiz_engine_title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {t('quiz_engine_subtitle')}
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>{t('create_english_quiz_btn')}</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-bold flex items-center gap-2.5 shadow-lg shadow-emerald-950/20">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs font-bold text-rose-300 shadow-lg shadow-rose-950/20">
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2.5 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('quizzes')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${
            activeTab === 'quizzes'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
          }`}
        >
          {t('active_past_quizzes')} ({englishQuizzes.length})
        </button>
        <button
          onClick={() => setActiveTab('submissions')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${
            activeTab === 'submissions'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
          }`}
        >
          {t('student_submissions_log')} ({submissions.length})
        </button>
      </div>

      {/* Quizzes List */}
      {activeTab === 'quizzes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {englishQuizzes.length === 0 ? (
            <div className="rounded-3xl p-12 text-center bg-slate-900/60 border border-slate-800 text-slate-400 text-xs md:col-span-2">
              <Award className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              {language === 'uz'
                ? 'Hozircha testlar mavjud emas. Yuqoridagi tugma orqali yangi test yarating.'
                : 'No quizzes published yet. Click the button above to create your first quiz.'}
            </div>
          ) : (
            englishQuizzes.map(quiz => {
              const isExpired = new Date(quiz.deadline) < new Date();
              const quizSubs = submissions.filter(s => s.quiz_id === quiz.id);

              return (
                <div
                  key={quiz.id}
                  className={`rounded-3xl p-6 sm:p-7 border backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between shadow-xl ${
                    isExpired
                      ? 'border-slate-800/80 bg-slate-950/60 opacity-80'
                      : 'border-amber-500/30 bg-gradient-to-b from-slate-900/90 to-amber-950/20 shadow-amber-950/15'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold px-3 py-1 rounded-xl bg-slate-950 text-indigo-400 border border-slate-800 uppercase tracking-wider">
                        {quiz.group_name || 'English Group'}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
                          isExpired
                            ? 'bg-rose-500/10 text-rose-300 border-rose-500/25'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25 animate-pulse'
                        }`}
                      >
                        {isExpired
                          ? (language === 'uz' ? 'Qabul Yopilgan (Muddati o‘tgan)' : 'Submission Locked (Expired)')
                          : (language === 'uz' ? 'Faol & Qabul qilinmoqda' : 'Live & Accepting')}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-white mt-2 leading-snug tracking-tight">{quiz.title}</h3>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                          {language === 'uz' ? 'Mukofot Fondi' : 'Reward Pool'}
                        </span>
                        <span className="text-amber-300 font-black text-sm flex items-center gap-1.5 mt-1">
                          <Coins className="w-4 h-4 text-amber-400" />
                          +{quiz.token_reward} {t('tokens_unit')}
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                          {language === 'uz' ? 'O‘tish Bali' : 'Passing Score'}
                        </span>
                        <span className="text-white font-black text-sm mt-1 block">
                          {quiz.passing_score || 70}% {language === 'uz' ? 'talab qilinadi' : 'required'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 text-xs text-slate-400 flex items-center justify-between pt-3 border-t border-slate-800/80">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{t('deadline_label')} {formatDate(new Date(quiz.deadline), 'date-time', language)}</span>
                      </span>
                      <span className="font-bold text-slate-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                        {quiz.questions.length} {t('questions_count')}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs text-indigo-300 font-bold flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-indigo-400" />
                      {t('submissions_graded', { count: quizSubs.length })}
                    </span>

                    <button
                      onClick={() => void handleDeleteQuiz(quiz.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 transition-colors"
                      title={t('delete_quiz_title')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Submissions Log Tab */}
      {activeTab === 'submissions' && (
        <div className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-2xl backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-5">{t('student_label')}</th>
                  <th className="py-4 px-5">{t('quiz_title_label')}</th>
                  <th className="py-4 px-5">{t('score_label')}</th>
                  <th className="py-4 px-5">{t('tokens_awarded')}</th>
                  <th className="py-4 px-5">{t('submitted_at')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs">
                {submissions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-xs text-slate-500">
                      {language === 'uz' ? 'Hozircha topshirilgan testlar mavjud emas.' : 'No student quiz submissions recorded yet.'}
                    </td>
                  </tr>
                ) : (
                  submissions.map(s => {
                    const quiz = quizzes.find(q => q.id === s.quiz_id);
                    return (
                      <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-5 font-bold text-white">{s.student_name}</td>
                        <td className="py-4 px-5 text-slate-300 font-medium">{quiz?.title || s.quiz_id}</td>
                        <td className="py-4 px-5">
                          <span
                            className={`font-mono font-bold px-2.5 py-1 rounded-xl text-xs ${
                              s.score >= (quiz?.passing_score || 70)
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {s.score}%
                          </span>
                        </td>
                        <td className="py-4 px-5 font-black text-amber-300">
                          +{s.tokens_earned} Tokens 🪙
                        </td>
                        <td className="py-4 px-5 text-slate-400">
                          {formatDate(new Date(s.submitted_at), 'date-time', language)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Quiz Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-700 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span>
                  {language === 'uz'
                    ? 'Ingliz Tili Testi va Avtomatik Token Mukofotlari Yaratish'
                    : 'Build English Quiz with Automated Token Rewards'}
                </span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={event => void handleCreateQuiz(event)} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {language === 'uz' ? 'Mo‘ljallangan Ingliz tili guruhi' : 'Target English Group'}
                </label>
                <select
                  value={selectedGroupId}
                  onChange={e => setSelectedGroupId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  required
                >
                  {englishGroups.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {language === 'uz' ? 'Test Sarlavhasi' : 'Quiz Title'}
                </label>
                <input
                  type="text"
                  placeholder={language === 'uz' ? 'Masalan: 🎯 Advanced IELTS Inversion & Phrasal Verbs' : 'e.g. 🎯 Advanced IELTS Inversion & Phrasal Verbs'}
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {language === 'uz' ? 'Qat’iy Tugash Muddati' : 'Strict Deadline'}
                  </label>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {language === 'uz' ? 'Mukofot Tokeni (🪙)' : 'Token Reward (🪙)'}
                  </label>
                  <input
                    type="number"
                    value={tokenReward}
                    onChange={e => setTokenReward(e.target.value)}
                    className="w-full px-3 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {language === 'uz' ? 'O‘tish Bali %' : 'Passing Score %'}
                  </label>
                  <input
                    type="number"
                    value={passingScore}
                    onChange={e => setPassingScore(e.target.value)}
                    className="w-full px-3 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Current Questions List */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-white uppercase tracking-wider">
                    {language === 'uz' ? 'Savollar' : 'Questions'} ({questions.length})
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {language === 'uz' ? 'Topshirilganda avtomatik baholanadi' : 'Auto-graded instantly on submission'}
                  </span>
                </div>

                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">
                          {idx + 1}. {q.question}
                        </p>
                        <p className="text-[11px] text-emerald-400 mt-1">
                          {language === 'uz' ? 'To‘g‘ri javob:' : 'Correct Answer:'} <span className="font-mono font-bold">{q.correct_answer}</span> ({q.type})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(q.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Question Sub-form */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <FileQuestion className="w-4 h-4" />
                  <span>{language === 'uz' ? 'Testga Yangi Savol Qo‘shish' : 'Add Question to Quiz'}</span>
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setQType('multiple_choice')}
                    className={`p-2.5 rounded-xl text-xs font-bold transition-all border ${
                      qType === 'multiple_choice'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {language === 'uz' ? 'Variantli Savol (4 ta)' : 'Multiple Choice (4 Options)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQType('short_answer')}
                    className={`p-2.5 rounded-xl text-xs font-bold transition-all border ${
                      qType === 'short_answer'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {t('short_answer_exact_term')}
                  </button>
                </div>

                <input
                  type="text"
                  placeholder={t('question_placeholder')}
                  value={qPrompt}
                  onChange={e => setQPrompt(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />

                {qType === 'multiple_choice' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder={t('option_a')}
                      value={optA}
                      onChange={e => setOptA(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
                    />
                    <input
                      type="text"
                      placeholder={t('option_b')}
                      value={optB}
                      onChange={e => setOptB(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
                    />
                    <input
                      type="text"
                      placeholder={t('option_c')}
                      value={optC}
                      onChange={e => setOptC(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
                    />
                    <input
                      type="text"
                      placeholder={t('option_d')}
                      value={optD}
                      onChange={e => setOptD(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
                    />
                  </div>
                ) : null}

                <input
                  type="text"
                  placeholder={t('exact_correct_answer')}
                  value={qCorrect}
                  onChange={e => setQCorrect(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-emerald-500/40 text-xs text-emerald-300 placeholder-slate-500 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition-colors"
                >
                  {t('append_question')}
                </button>
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  {t('cancel_action')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 transition-all hover:scale-[1.02]"
                >
                  {language === 'uz' ? 'Ingliz tili testini chop etish' : 'Publish English Quiz'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
