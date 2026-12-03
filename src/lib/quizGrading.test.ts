import { describe, expect, it } from 'vitest';
import { gradeQuiz } from './quizGrading';

describe('gradeQuiz', () => {
  const questions = [
    { id: 'one', correct_answer: 'Careless' },
    { id: 'two', correct_answer: 'perseverance' }
  ];

  it('grades answers and calculates the passing reward on the server', () => {
    expect(gradeQuiz(questions, { one: ' careless ', two: 'wrong' }, 50, 50)).toEqual({
      score: 50,
      tokensEarned: 50,
      passed: true,
      correctAnswers: { one: 'Careless', two: 'perseverance' }
    });
  });

  it('keeps participation rewards for a failed quiz and bonuses perfect scores', () => {
    expect(gradeQuiz(questions, {}, 70, 50).tokensEarned).toBe(5);
    expect(gradeQuiz(questions, { one: 'Careless', two: 'perseverance' }, 70, 50).tokensEarned).toBe(63);
  });

  it('rejects invalid reward settings', () => {
    expect(() => gradeQuiz(questions, {}, 101, 50)).toThrow('Quiz reward settings are invalid.');
    expect(() => gradeQuiz(questions, {}, 70, -1)).toThrow('Quiz reward settings are invalid.');
  });
});
