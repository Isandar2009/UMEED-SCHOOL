export interface GradedQuizQuestion {
  id: string;
  correct_answer: string;
}

export interface QuizGrade {
  score: number;
  tokensEarned: number;
  passed: boolean;
  correctAnswers: Record<string, string>;
}

export function gradeQuiz(
  questions: GradedQuizQuestion[],
  answers: Record<string, string>,
  passingScore: number,
  tokenReward: number
): QuizGrade {
  if (!questions.length) throw new Error('A quiz must contain at least one question.');
  if (!Number.isInteger(passingScore) || passingScore < 0 || passingScore > 100 ||
    !Number.isInteger(tokenReward) || tokenReward < 0 || tokenReward > 10000) {
    throw new Error('Quiz reward settings are invalid.');
  }

  const correctAnswers = Object.fromEntries(questions.map(question => [
    question.id,
    question.correct_answer
  ]));
  const correctCount = questions.reduce((count, question) => {
    const submitted = (answers[question.id] || '').trim().toLowerCase();
    return count + Number(submitted === question.correct_answer.trim().toLowerCase());
  }, 0);
  const score = Math.round((correctCount / questions.length) * 100);
  const passed = score >= passingScore;
  const tokensEarned = passed
    ? tokenReward + (score === 100 ? Math.round(tokenReward * 0.25) : 0)
    : Math.round(tokenReward * 0.1);

  return { score, tokensEarned, passed, correctAnswers };
}
