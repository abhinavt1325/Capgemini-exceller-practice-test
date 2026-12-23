import type { MCQCategory, MCQQuestion } from '../../types';

export const MCQ_DURATION_SECONDS = 25 * 60;

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const CATEGORY_LABELS: Record<MCQCategory, string> = {
  AI_LITERACY: 'AI Literacy',
  CORE_CS: 'Core CS',
  PSEUDOCODE: 'Pseudocode',
};

export const CATEGORY_ORDER: readonly MCQCategory[] = ['AI_LITERACY', 'CORE_CS', 'PSEUDOCODE'];

export const CATEGORY_BADGE_CLASSES: Record<MCQCategory, string> = {
  AI_LITERACY: 'border-indigo-500/35 bg-indigo-500/15 text-indigo-300',
  CORE_CS: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
  PSEUDOCODE: 'border-purple-500/35 bg-purple-500/15 text-purple-300',
};

export interface MCQScoreSummary {
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
  categoryScores: Record<MCQCategory, { correct: number; total: number }>;
}

export function computeMCQScore(
  questions: readonly MCQQuestion[],
  answers: Record<string, number>,
): MCQScoreSummary {
  const categoryScores: Record<MCQCategory, { correct: number; total: number }> = {
    AI_LITERACY: { correct: 0, total: 0 },
    CORE_CS: { correct: 0, total: 0 },
    PSEUDOCODE: { correct: 0, total: 0 },
  };

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  for (const question of questions) {
    categoryScores[question.category].total += 1;
    const selected = answers[question.id];
    if (selected === undefined) {
      unansweredCount += 1;
    } else if (selected === question.correctIndex) {
      correctCount += 1;
      categoryScores[question.category].correct += 1;
    } else {
      incorrectCount += 1;
    }
  }

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    percentage,
    categoryScores,
  };
}
