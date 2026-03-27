export type Dimension = 'empathic' | 'moral' | 'creative' | 'physical' | 'social' | 'contextual';

export interface QuizOption {
  text: string;
  score: number;
}

export interface QuizQuestion {
  id: number;
  dimension: Dimension;
  question: string;
  options: QuizOption[];
}

export const dimensionLabels: Record<Dimension, string> = {
  empathic: 'Empathic Reasoning',
  moral: 'Moral Judgment',
  creative: 'Creative Intuition',
  physical: 'Physical Presence',
  social: 'Social Influence',
  contextual: 'Contextual Trust',
};

export const dimensionDescriptions: Record<Dimension, string> = {
  empathic: 'Reading emotion, building trust',
  moral: 'Ethics in ambiguous situations',
  creative: 'Making leaps without data',
  physical: 'Embodied, tactile skills',
  social: 'Leadership, persuasion, charisma',
  contextual: 'Relationships that cannot be transferred',
};

export const quizQuestions: QuizQuestion[] = [
  // EMPATHIC REASONING (3 questions)
  {
    id: 1,
    dimension: 'empathic',
    question: 'A colleague seems distracted in a meeting but isn\'t saying anything. What do you do?',
    options: [
      { text: 'Continue the meeting — not my place to ask', score: 1 },
      { text: 'Note it and check in privately afterwards', score: 3 },
      { text: 'Gently create space for them to speak if they want to', score: 5 },
      { text: 'Pause the meeting and address the room', score: 4 },
    ],
  },
  {
    id: 2,
    dimension: 'empathic',
    question: 'A client delivers harsh feedback in a call. How do you respond in the moment?',
    options: [
      { text: 'Defend my work with facts and data', score: 1 },
      { text: 'Acknowledge their frustration before responding', score: 5 },
      { text: 'Stay quiet and let them finish', score: 2 },
      { text: 'Redirect to solutions immediately', score: 3 },
    ],
  },
  {
    id: 3,
    dimension: 'empathic',
    question: 'You meet someone once at a conference and remember them 2 years later. How do you recall them?',
    options: [
      { text: 'I rarely remember people I\'ve only met once', score: 1 },
      { text: 'I remember their name and what they did', score: 2 },
      { text: 'I remember details about what they said and felt', score: 4 },
      { text: 'I remember them vividly — their energy, concerns, ambitions', score: 5 },
    ],
  },
  // MORAL JUDGMENT (3 questions)
  {
    id: 4,
    dimension: 'moral',
    question: 'Your company asks you to omit a risk from a client report to close a deal. You:',
    options: [
      { text: 'Comply — it\'s my manager\'s call, not mine', score: 1 },
      { text: 'Ask clarifying questions before deciding', score: 2 },
      { text: 'Raise it internally before the report goes out', score: 4 },
      { text: 'Refuse and escalate if needed', score: 5 },
    ],
  },
  {
    id: 5,
    dimension: 'moral',
    question: 'Two team members are equally qualified for a promotion. One needs it more personally. You:',
    options: [
      { text: 'Recommend purely on performance metrics', score: 2 },
      { text: 'Consider context alongside performance', score: 4 },
      { text: 'Escalate to HR — this is too complex', score: 1 },
      { text: 'Discuss openly with both before deciding', score: 5 },
    ],
  },
  {
    id: 6,
    dimension: 'moral',
    question: 'An AI tool gives you a decision faster than a human process. How do you use it?',
    options: [
      { text: 'Trust it fully — data is more reliable than gut', score: 1 },
      { text: 'Use it as input, validate with human judgment', score: 5 },
      { text: 'Use it only for low-stakes decisions', score: 3 },
      { text: 'Ignore it — I prefer my own process', score: 2 },
    ],
  },
  // CREATIVE INTUITION (2 questions)
  {
    id: 7,
    dimension: 'creative',
    question: 'You need a solution to a problem no one has solved before. Your first instinct is to:',
    options: [
      { text: 'Research what others have done', score: 2 },
      { text: 'Brainstorm independently first, then research', score: 4 },
      { text: 'Trust a sudden mental image or feeling', score: 5 },
      { text: 'Ask a team to ideate with me', score: 3 },
    ],
  },
  {
    id: 8,
    dimension: 'creative',
    question: 'How often do you have ideas that feel "wrong" on paper but right in your gut?',
    options: [
      { text: 'Rarely — I work from evidence', score: 1 },
      { text: 'Sometimes, but I usually dismiss them', score: 2 },
      { text: 'Often — I test them before sharing', score: 4 },
      { text: 'Constantly — my best ideas start this way', score: 5 },
    ],
  },
  // PHYSICAL PRESENCE (2 questions)
  {
    id: 9,
    dimension: 'physical',
    question: 'In a room full of people, others tend to:',
    options: [
      { text: 'Not notice me particularly', score: 1 },
      { text: 'Notice me when I speak', score: 2 },
      { text: 'Gravitate toward me before I say anything', score: 5 },
      { text: 'Seek my opinion when things get tense', score: 4 },
    ],
  },
  {
    id: 10,
    dimension: 'physical',
    question: 'How important is physical touch (handshakes, presence, gesture) in how you connect professionally?',
    options: [
      { text: 'Irrelevant — I connect just as well digitally', score: 1 },
      { text: 'Helpful but not essential', score: 2 },
      { text: 'Important — I communicate better in person', score: 4 },
      { text: 'Essential — my physicality is a key part of how I lead', score: 5 },
    ],
  },
  {
    id: 16,
    dimension: 'physical',
    question: 'When a situation becomes uncertain or ambiguous in a group setting, how often do colleagues instinctively look to you for direction?',
    options: [
      { text: 'Rarely — people handle it themselves or go to someone more senior', score: 1 },
      { text: 'Occasionally — usually when I happen to be the most senior present', score: 2 },
      { text: 'Frequently — people naturally defer to me in tense in-person moments', score: 4 },
      { text: 'Almost always — my physical presence itself creates calm and direction', score: 5 },
    ],
  },
  // SOCIAL INFLUENCE (3 questions)
  {
    id: 11,
    dimension: 'social',
    question: 'When you present an unpopular idea, you typically:',
    options: [
      { text: 'Back down if there\'s resistance', score: 1 },
      { text: 'Present data to support my view', score: 2 },
      { text: 'Win people over through conversation', score: 5 },
      { text: 'Find allies before the room', score: 4 },
    ],
  },
  {
    id: 12,
    dimension: 'social',
    question: 'People who have worked with you for 5+ years would say:',
    options: [
      { text: 'I was reliable and delivered good work', score: 2 },
      { text: 'I helped them grow professionally', score: 4 },
      { text: 'I changed how they think about their work', score: 5 },
      { text: 'I was knowledgeable and helpful', score: 3 },
    ],
  },
  {
    id: 13,
    dimension: 'social',
    question: 'Your ability to shift group dynamics in a room is:',
    options: [
      { text: 'Something I rarely think about', score: 1 },
      { text: 'Something I observe but don\'t influence much', score: 2 },
      { text: 'A deliberate skill I use regularly', score: 4 },
      { text: 'Natural and effortless for me', score: 5 },
    ],
  },
  // CONTEXTUAL TRUST (2 questions)
  {
    id: 14,
    dimension: 'contextual',
    question: 'Clients or colleagues who worked with you 3+ years ago:',
    options: [
      { text: 'Probably moved on and don\'t think about me', score: 1 },
      { text: 'Remember me positively', score: 2 },
      { text: 'Still reach out for advice or referrals', score: 4 },
      { text: 'Would drop their current provider to work with me again', score: 5 },
    ],
  },
  {
    id: 15,
    dimension: 'contextual',
    question: 'The trust you\'ve built in your professional relationships is:',
    options: [
      { text: 'Transactional — based on what I deliver', score: 1 },
      { text: 'Based on consistent quality over time', score: 2 },
      { text: 'Built on shared history and deep understanding', score: 4 },
      { text: 'Irreplaceable — people trust me specifically, not my role', score: 5 },
    ],
  },
];
