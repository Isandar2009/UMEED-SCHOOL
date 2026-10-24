import React, { useState } from 'react';
import {
  Award,
  Plus,
  Clock,
  Coins,
  CheckCircle2,
  Trash2,
  X,
  FileQuestion,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { QuizQuestion } from '../../types';

export const QuizEngine: React.FC = () => {
  const { currentUser } = useAuth();
  const { groups, quizzes, addQuiz, deleteQuiz, submissions } = useData();
  const { t, language } = useLanguage();

  // English groups assigned to this teacher (or all English groups if testing)
  const englishGroups = groups.filter(
    g =>
      (g.course_name === 'English' || g.course_id === 'course-1') &&
      (g.teacher_id === currentUser?.id || currentUser?.role === 'admin')
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState(englishGroups[0]?.id || '');
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('2026-11-05T23:59');
  const [tokenReward, setTokenReward] = useState('50');
  const [passingScore, setPassingScore] = useState('75');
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
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleCreateQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || questions.length === 0 || !selectedGroupId) return;

    addQuiz({
      group_id: selectedGroupId,
      title,
      deadline: new Date(deadline).toISOString(),
      token_reward: Number(tokenReward),
      passing_score: Number(passingScore),
      questions
    });

    setSuccessMsg(`Quiz "${title}" created with ${tokenReward} Token rewards!`);
    setIsModalOpen(false);
    setTitle('');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const englishQuizzes = quizzes.filter(q =>
    englishGroups.some(eg => eg.id === q.group_id)
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
              {t('quiz_engine_exclusive_badge')}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5 mt-1">
            <Award className="w-6 h-6 text-amber-400" />
            {t('quiz_engine_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t('quiz_engine_subtitle')}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('create_english_quiz_btn')}
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('quizzes')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'quizzes'
              ? 'bg-amber-500 text-slate-950 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          {t('active_past_quizzes')} ({englishQuizzes.length})
        </button>
        <button
          onClick={() => setActiveTab('submissions')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'submissions'
              ? 'bg-amber-500 text-slate-950 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          {t('student_submissions_log')} ({submissions.length})
        </button>
      </div>

      {/* Quizzes List */}
      {activeTab === 'quizzes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {englishQuizzes.map(quiz => {
            const isExpired = new Date(quiz.deadline) < new Date();
            const quizSubs = submissions.filter(s => s.quiz_id === quiz.id);

            return (
              <div
                key={quiz.id}
                className={`glass-panel rounded-2xl p-6 border transition-all flex flex-col justify-between ${
                  isExpired ? 'border-slate-800 opacity-80' : 'border-amber-500/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
                      {quiz.group_name || 'English Group'}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isExpired
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 animate-pulse'
                      }`}
                    >
                      {isExpired ? 'Submission Locked (Expired)' : 'Live & Accepting'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mt-2">{quiz.title}</h3>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">
                        Reward Pool
                      </span>
                      <span className="text-amber-400 font-extrabold flex items-center gap-1 mt-0.5">
                        <Coins className="w-3.5 h-3.5" />
                        {quiz.token_reward} Tokens
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">
                        Passing Score
                      </span>
                      <span className="text-white font-extrabold mt-0.5">
                        {quiz.passing_score || 70}% required
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Deadline: {new Date(quiz.deadline).toLocaleString()}
                    </span>
                    <span className="font-semibold text-slate-300">
                      {quiz.questions.length} Questions
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs text-indigo-400 font-semibold flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {quizSubs.length} Submissions Graded
                  </span>

                  <button
                    onClick={() => deleteQuiz(quiz.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Quiz"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submissions Log Tab */}
      {activeTab === 'submissions' && (
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Quiz Title</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Tokens Awarded</th>
                  <th className="py-3 px-4">Submitted At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs">
                {submissions.map(s => {
                  const quiz = quizzes.find(q => q.id === s.quiz_id);
                  return (
                    <tr key={s.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-white">{s.student_name}</td>
                      <td className="py-3 px-4 text-slate-300">{quiz?.title || s.quiz_id}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-mono font-bold px-2 py-0.5 rounded-md ${
                            s.score >= (quiz?.passing_score || 70)
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {s.score}%
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-amber-400">
                        +{s.tokens_earned} Tokens 🪙
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {new Date(s.submitted_at).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Quiz Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel w-full max-w-2xl rounded-2xl border border-slate-700 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                Build English Quiz with Automated Token Rewards
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateQuiz} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Target English Group
                </label>
                <select
                  value={selectedGroupId}
                  onChange={e => setSelectedGroupId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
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
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Quiz Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. 🎯 Advanced IELTS Inversion & Phrasal Verbs"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Strict Deadline
                  </label>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Token Reward (🪙)
                  </label>
                  <input
                    type="number"
                    value={tokenReward}
                    onChange={e => setTokenReward(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Passing Score %
                  </label>
                  <input
                    type="number"
                    value={passingScore}
                    onChange={e => setPassingScore(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* Current Questions List */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-white uppercase tracking-wider">
                    Questions ({questions.length})
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Auto-graded instantly on submission
                  </span>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-start justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {idx + 1}. {q.question}
                        </p>
                        <p className="text-[11px] text-emerald-400 mt-0.5">
                          Correct Answer: {q.correct_answer} ({q.type})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(q.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Question Sub-form */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <FileQuestion className="w-3.5 h-3.5" /> Add Question to Quiz
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setQType('multiple_choice')}
                    className={`p-2 rounded-lg text-xs font-semibold ${
                      qType === 'multiple_choice'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Multiple Choice (4 Options)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQType('short_answer')}
                    className={`p-2 rounded-lg text-xs font-semibold ${
                      qType === 'short_answer'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Short Answer (Exact Term)
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Question statement / sentence with blank..."
                  value={qPrompt}
                  onChange={e => setQPrompt(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />

                {qType === 'multiple_choice' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Option A"
                      value={optA}
                      onChange={e => setOptA(e.target.value)}
                      className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Option B"
                      value={optB}
                      onChange={e => setOptB(e.target.value)}
                      className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Option C"
                      value={optC}
                      onChange={e => setOptC(e.target.value)}
                      className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Option D"
                      value={optD}
                      onChange={e => setOptD(e.target.value)}
                      className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                  </div>
                ) : null}

                <input
                  type="text"
                  placeholder="Exact Correct Answer"
                  value={qCorrect}
                  onChange={e => setQCorrect(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-emerald-500/40 text-xs text-emerald-300"
                />

                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700"
                >
                  + Append Question
                </button>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20"
                >
                  Publish English Quiz
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
