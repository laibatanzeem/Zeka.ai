/* Zekâ AI — domain types (PRD §3.3 curriculum hierarchy, §10 roles) */

export type Role = 'student' | 'teacher' | 'school_admin' | 'platform_admin';
export type Lang = 'en' | 'ur' | 'roman';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  institutionId?: string;
  classLevel?: number; // student's class 9-12
  section?: string;
  boardId: string;
  language: Lang;
  avatarHue: number;
  active: boolean;
  /** how the account authenticates: own password or Google Sign-In (PRD §10) */
  authProvider?: 'password' | 'google';
  picture?: string;
  createdAt: string;
}

export interface Institution {
  id: string;
  name: string;
  city: string;
  boardId: string;
  session: string;
  plan: string;
  createdAt: string;
}

export interface Board {
  id: string;
  country: string;
  name: string;
  level: string; // Secondary / Higher Secondary
}

export type SubjectId = 'biology' | 'mathematics' | 'physics' | 'chemistry' | 'computer-science' | 'statistics';

export interface Subject {
  id: SubjectId;
  name: string;
  icon: string; // lucide key used by UI
  hue: string;
  blurb: string;
}

export interface Textbook {
  id: string;
  boardId: string;
  /** syllabus session/module this edition belongs to, e.g. '2026-27' (PECTAA new syllabus) */
  session: string;
  classLevel: number;
  subjectId: SubjectId;
  title: string;
  edition: string;
  publisher: string;
}

export interface Topic {
  id: string;
  title: string;
  outcomes: string[];
  minutes: number;
}

export interface Chapter {
  id: string;
  textbookId: string;
  number: number;
  title: string;
  topics: Topic[];
  published: boolean;
  /** set when this chapter was added/revised in a newer syllabus session (seed alignment — replace via official import) */
  revisedNote?: string;
  isNew?: boolean;
  /** 2026–27 smart syllabus (BISE 2027): topics in this chapter excluded from the board exam */
  excludedTopics?: string[];
  /** chapter removed entirely from the 2026–27 board-exam scope (still present in the textbook) */
  removedFromExam?: boolean;
}

export interface Definition {
  term: string;
  urdu: string;
  definition: string;
  subjectId: SubjectId;
  chapterTitle: string;
  example?: string;
  /** provenance: hand-authored curriculum, auto topic-guide, or admin-uploaded training text */
  source?: 'curriculum' | 'topic-guide' | 'upload';
}

export type QuestionType = 'mcq' | 'short' | 'long' | 'numerical' | 'conceptual';

export interface Question {
  id: string;
  boardId: string;
  classLevel: number;
  subjectId: SubjectId;
  chapterId: string;
  chapterTitle: string;
  topicTitle: string;
  type: QuestionType;
  text: string;
  options?: string[]; // mcq only
  answer: string; // correct option text for mcq / reference answer otherwise
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
  rubric: string[]; // required concepts for typed-answer evaluation
}

export interface Attempt {
  id: string;
  userId: string;
  questionId: string;
  subjectId: SubjectId;
  classLevel: number;
  chapterTitle: string;
  topicTitle: string;
  given: string;
  correct: boolean | null; // null = needs rubric/AI scoring
  score: number; // awarded marks
  maxMarks: number;
  feedback?: string;
  mode: 'practice' | 'test' | 'typed';
  synced: boolean;
  createdAt: string;
}

export interface TopicProgress {
  userId: string;
  topicId: string;
  completed: boolean;
  updatedAt: string;
}

export interface PaperQuestion {
  questionId: string;
  text: string;
  type: QuestionType;
  marks: number;
  difficulty: Question['difficulty'];
  chapterTitle: string;
  answer: string;
  explanation: string;
  rubric: string[];
  /** true when generated from the topic guide (teacher must review before use) */
  generated?: boolean;
}

export interface Paper {
  id: string;
  ownerId: string;
  title: string;
  boardId: string;
  classLevel: number;
  subjectId: SubjectId;
  totalMarks: number;
  timeAllowed: number; // minutes
  questions: PaperQuestion[];
  status: 'draft' | 'approved';
  kind: 'exam' | 'worksheet' | 'assignment' | 'test';
  createdAt: string;
}

export interface LessonPlan {
  id: string;
  ownerId: string;
  classLevel: number;
  subjectId: SubjectId;
  chapterTitle: string;
  topicTitle: string;
  duration: string;
  objectives: string[];
  starter: string;
  mainActivity: string;
  examples: string[];
  homework: string;
  assessment: string;
  createdAt: string;
}

export interface TutorMessage {
  role: 'user' | 'assistant';
  text: string;
  sources?: string[];
  confidence?: number;
  provider?: string;
  flagged?: boolean;
  createdAt: string;
}

export interface TutorThread {
  id: string;
  userId: string;
  subjectId?: SubjectId;
  classLevel?: number;
  chapterTitle?: string;
  language: Lang;
  title: string;
  messages: TutorMessage[];
  updatedAt: string;
}

export interface Evaluation {
  id: string;
  teacherId: string;
  studentName: string;
  questionText: string;
  referenceAnswer: string;
  rubric: string[];
  studentAnswer: string;
  aiScore: number;
  aiFeedback: string;
  confidence: number;
  finalScore: number | null;
  status: 'pending' | 'reviewed';
  createdAt: string;
}

export interface DownloadedPack {
  id: string;
  userId: string;
  subjectId: SubjectId;
  classLevel: number;
  label: string;
  sizeKb: number;
  chapters: number;
  questions: number;
  createdAt: string;
}

export interface SchoolClass {
  id: string;
  institutionId: string;
  classLevel: number;
  section: string;
  teacherId?: string;
  subjectId?: SubjectId;
}

export interface AuditEntry {
  id: string;
  actorId: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface DB {
  users: User[];
  institutions: Institution[];
  boards: Board[];
  textbooks: Textbook[];
  chapters: Chapter[];
  definitions: Definition[];
  questions: Question[];
  attempts: Attempt[];
  progress: TopicProgress[];
  papers: Paper[];
  lessonPlans: LessonPlan[];
  tutorThreads: TutorThread[];
  evaluations: Evaluation[];
  downloads: DownloadedPack[];
  schoolClasses: SchoolClass[];
  audit: AuditEntry[];
  aiUsage: { provider: string; calls: number; tokensEst: number }[];
  subscriptions: { id: string; ownerLabel: string; plan: string; status: string; seats: number }[];
}

export interface Session {
  userId: string;
  contextClass: number;
  contextSubject: SubjectId | 'all';
  language: Lang;
  onlineSimulated: boolean | null; // null = use navigator.onLine
}
