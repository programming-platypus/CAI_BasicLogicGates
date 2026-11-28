import type {
  AppUser,
  CalendarEvent,
  CourseModule,
  Flashcard,
  Question,
  QuizAttempt,
  StudyMemo,
} from './course-data';

type RequestOptions = {
  method?: string;
  body?: unknown;
};

export interface ExamAttempt {
  id: number;
  userId: string;
  score: number;
  total: number;
  percentage: number;
  gradeLabel: string;
  answers: Record<number, number>;
  timeUsedSeconds: number;
  takenAt: string;
}

export interface BootstrapData {
  user: AppUser;
  users: AppUser[];
  modules: CourseModule[];
  flashcards: Flashcard[];
  quizBanks: Record<number, Question[]>;
  finalExamQuestions: Question[];
  quizAttempts: QuizAttempt[];
  examAttempts: ExamAttempt[];
  events: CalendarEvent[];
  memos: StudyMemo[];
  knownFlashcardIds: number[];
  starredFlashcardIds: number[];
  inProgressExam: { answers: Record<number, number>; timeLeft: number } | null;
  settings: { darkMode: boolean; sidebarCollapsed: boolean };
}

type ApiRequestError = Error & { status?: number };

export async function apiRequest<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: options.method || 'GET',
      credentials: 'same-origin',
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new Error('Cannot reach the app API. Start the API server and check the MariaDB connection.');
  }

  if (response.status === 204) return null as T;
  let result: unknown;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!response.ok) {
    const responseError = (
      typeof result === 'object' &&
      result !== null &&
      'error' in result &&
      typeof result.error === 'string'
    ) ? result.error : `Request failed (${response.status}).`;
    const error: ApiRequestError = new Error(responseError);
    error.status = response.status;
    throw error;
  }
  return result as T;
}
