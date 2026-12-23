import type { MCQQuestion, MCQSection, MCQTopic } from '../../types';

export const MCQ_DURATION_SECONDS = 45 * 60;

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const SECTION_ORDER: readonly MCQSection[] = ['AI_LITERACY', 'TECHNICAL_ASSESSMENT'];

export const SECTION_META: Record<
  MCQSection,
  { number: string; label: string; shortLabel: string; badgeClass: string }
> = {
  AI_LITERACY: {
    number: '01',
    label: 'AI Literacy',
    shortLabel: 'AI Literacy',
    badgeClass: 'border-indigo-500/35 bg-indigo-500/15 text-indigo-300',
  },
  TECHNICAL_ASSESSMENT: {
    number: '02',
    label: 'Technical Assessment',
    shortLabel: 'Technical',
    badgeClass: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
  },
};

export const TOPICS_BY_SECTION: Record<MCQSection, readonly MCQTopic[]> = {
  AI_LITERACY: [
    'AI Foundations & Generative AI',
    'Prompt Engineering & AI Productivity',
    'Advanced AI Systems',
    'Responsible AI & AI Evaluation',
  ],
  TECHNICAL_ASSESSMENT: [
    'Programming Logic & Problem Solving',
    'Data Structures & Algorithms',
    'Software Engineering Fundamentals',
    'Modern Engineering Awareness',
  ],
};

export const TOPIC_ORDER: readonly MCQTopic[] = [
  ...TOPICS_BY_SECTION.AI_LITERACY,
  ...TOPICS_BY_SECTION.TECHNICAL_ASSESSMENT,
];

export interface MCQScoreSummary {
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
  sectionScores: Record<MCQSection, { correct: number; total: number }>;
  topicScores: Record<MCQTopic, { correct: number; total: number }>;
}

export function computeMCQScore(
  questions: readonly MCQQuestion[],
  answers: Record<string, number>,
): MCQScoreSummary {
  const sectionScores: Record<MCQSection, { correct: number; total: number }> = {
    AI_LITERACY: { correct: 0, total: 0 },
    TECHNICAL_ASSESSMENT: { correct: 0, total: 0 },
  };

  const topicScores: Record<MCQTopic, { correct: number; total: number }> = {
    'AI Foundations & Generative AI': { correct: 0, total: 0 },
    'Prompt Engineering & AI Productivity': { correct: 0, total: 0 },
    'Advanced AI Systems': { correct: 0, total: 0 },
    'Responsible AI & AI Evaluation': { correct: 0, total: 0 },
    'Programming Logic & Problem Solving': { correct: 0, total: 0 },
    'Data Structures & Algorithms': { correct: 0, total: 0 },
    'Software Engineering Fundamentals': { correct: 0, total: 0 },
    'Modern Engineering Awareness': { correct: 0, total: 0 },
  };

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  for (const question of questions) {
    sectionScores[question.section].total += 1;
    topicScores[question.topic].total += 1;
    const selected = answers[question.id];
    if (selected === undefined) {
      unansweredCount += 1;
    } else if (selected === question.correctIndex) {
      correctCount += 1;
      sectionScores[question.section].correct += 1;
      topicScores[question.topic].correct += 1;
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
    sectionScores,
    topicScores,
  };
}
