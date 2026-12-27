import type { DB, Lang, SubjectId, User } from './types';

export interface AppCtx {
  db: DB;
  user: User;
  /** immutable-ish update: mutate a draft copy, then persist */
  update: (fn: (draft: DB) => void, toast?: string) => void;
  toast: (msg: string) => void;
  go: (page: string, param?: string) => void;
  page: string;
  param?: string;
  contextClass: number;
  setContextClass: (n: number) => void;
  /** active syllabus session/module, e.g. '2026-27' PECTAA new syllabus (default) */
  curriculumSession: string;
  setCurriculumSession: (s: string) => void;
  contextSubject: SubjectId | 'all';
  setContextSubject: (s: SubjectId | 'all') => void;
  language: Lang;
  setLanguage: (l: Lang) => void;
  online: boolean;
  setOnlineSim: (v: boolean | null) => void;
  logout: () => void;
  /** tutor thread requested from the app drawer's History (thread id, or 'new'); consumed by the tutor page */
  openThreadId: string | null;
  setOpenThreadId: (id: string | null) => void;
}
