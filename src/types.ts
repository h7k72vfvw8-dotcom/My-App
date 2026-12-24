export type AppPage = 'home' | 'subject' | 'profile' | 'about';

export type StudyTab = 'mcq' | 'tf' | 'essay' | 'exam';

export type QuestionStatusFilter = 'all' | 'unanswered' | 'wrong' | 'bookmarked';

export interface McqQuestion {
  id: number;
  q: string;
  opts: [string, string, string, string];
  a: number;
  topic: string;
}

export interface TfQuestion {
  id: number;
  q: string;
  a: boolean;
  fix?: string;
  topic: string;
}

export interface EssayTable {
  headers: string[];
  rows: string[][];
}

export interface EssayDetail {
  label: string;
  text: string;
}

export interface EssayBullet {
  title?: string;
  text: string;
}

export interface EssayQuestion {
  id: number;
  code: string;
  title: string;
  topic: string;
  details: EssayDetail[];
  bullets?: EssayBullet[];
  table?: EssayTable;
}

export interface StudyProgress {
  mcqAnswers: Record<number, number>;
  tfAnswers: Record<number, boolean>;
  bookmarkedMcq: number[];
  bookmarkedTf: number[];
  masteredEssays: number[];
  darkMode: boolean;
}

export type ExamQuestionItem =
  | { kind: 'mcq'; data: McqQuestion }
  | { kind: 'tf'; data: TfQuestion };

export type ExamScope = 'mixed' | 'mcq' | 'tf' | 'wrong';
