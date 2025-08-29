
export enum Section {
  MY_LESSONS = 'My Lessons',
  MCQ_GENERATOR = 'MCQ Generator',
  AI_FEEDBACK = 'AI Feedback',
  PERFORMANCE_ANALYSIS = 'Performance Analysis',
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  imageUrls: string[];
  createdAt: string;
}

export interface MCQ {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface QuizResult {
  id: string;
  lessonId: string;
  lessonTitle: string;
  score: number; // as a percentage
  totalQuestions: number;
  correctAnswers: number;
  timestamp: string;
}
