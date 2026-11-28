export interface AppUser {
  id: string;
  fullName: string;
  email: string | null;
  role: 'student' | 'teacher';
  isActivated: boolean;
  retakeGrants: number;
}

export interface CalendarEvent {
  id?: number;
  title: string;
  description: string;
  date: string;
  time: string;
  isAnnouncement: boolean;
  createdBy: string;
}

export interface StudyMemo {
  id?: number;
  userId: string;
  lessonTag: string;
  text: string;
  updatedAt?: string;
}

export interface QuizAttempt {
  id?: number;
  userId: string;
  moduleId: number;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  answers: Record<number, number>;
  timeUsedSeconds: number;
  takenAt: string;
}

export interface CourseModule {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  duration: string;
  summary: string;
  sections: Array<Record<string, unknown> & { heading: string }>;
}

export interface Flashcard {
  id: number;
  mod: string;
  topic: string;
  front: string;
  back: string;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  icDiagram?: string;
  number?: number;
}

export interface FlashcardTopicDetail {
  title: string;
  module: string;
  description: string;
}

export const INITIAL_USERS: AppUser[];
export const INITIAL_EVENTS: CalendarEvent[];
export const INITIAL_MEMOS: StudyMemo[];
export const INITIAL_QUIZ_ATTEMPTS: QuizAttempt[];
export const CURRICULUM_MODULES: CourseModule[];
export const FLASHCARDS_DATA: Flashcard[];
export const FLASHCARD_TOPICS: string[];
export const FLASHCARD_TOPIC_DETAILS: Record<string, FlashcardTopicDetail>;
export const QUIZ_BANKS: Record<number, Question[]>;
export const FINAL_EXAM_QUESTIONS: Question[];
