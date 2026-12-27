/* Topic-guide question generation (PRD §4.5, §5.3 fallback).
 *
 * The approved bank is always preferred; when a chapter/type has too few bank items,
 * questions are generated from that chapter's own topics, learning outcomes and the
 * formula cards — so a teacher CAN create a test from any chapter, and a student can
 * practise any chapter. Every generated item is flagged `generated` and the teacher
 * editor requires review/approval before export. No invented textbook references. */
import type { DB, Question, QuestionType, SubjectId } from './types';
import { formulaCards, type FormulaCard } from './knowledge';
import { uid } from './store';

export const TYPE_MARKS: Record<QuestionType, number> = { mcq: 1, short: 2, long: 4, numerical: 3, conceptual: 3 };

function keywords(text: string, n = 6): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const w of text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/)) {
    if (w.length >= 5 && !seen.has(w) && !['which', 'their', 'about', 'should', 'explain', 'define', 'chapter', 'topic'].includes(w)) {
      seen.add(w); out.push(w);
      if (out.length >= n) break;
    }
  }
  return out;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

interface TopicRef { title: string; chapterTitle: string; outcomes: string[] }

function topicsFor(db: DB, classLevel: number, subjectId: SubjectId, chapterTitles: string[]): TopicRef[] {
  const tb = db.textbooks.find((t) => t.classLevel === classLevel && t.subjectId === subjectId && t.session === '2026-27') ?? db.textbooks.find((t) => t.classLevel === classLevel && t.subjectId === subjectId);
  if (!tb) return [];
  const chs = db.chapters.filter((c) => c.textbookId === tb.id && (chapterTitles.length === 0 || chapterTitles.includes(c.title)));
  const refs: TopicRef[] = [];
  for (const ch of chs) for (const t of ch.topics) refs.push({ title: t.title, chapterTitle: ch.title, outcomes: t.outcomes });
  return shuffle(refs);
}

function baseQuestion(partial: Omit<Question, 'id' | 'boardId'>): Question {
  return { id: `gen-${uid()}`, boardId: 'punjab', ...partial };
}

function mcqFromFormula(f: FormulaCard, all: FormulaCard[], classLevel: number, subjectId: SubjectId): Question {
  const distractors = shuffle(all.filter((x) => x.term !== f.term)).slice(0, 3).map((x) => x.term);
  const options = shuffle([f.term, ...distractors]);
  return baseQuestion({
    classLevel, subjectId, chapterId: '', chapterTitle: f.chapter, topicTitle: f.term, type: 'mcq',
    text: `“${f.statement}” — the rule/formula above corresponds to which concept?`,
    options, answer: f.term,
    explanation: `${f.term}: ${f.statement}`,
    difficulty: 'easy', marks: 1, rubric: [f.term],
  });
}

function mcqChapterMatch(t: TopicRef, db: DB, classLevel: number, subjectId: SubjectId): Question {
  const tb = db.textbooks.find((x) => x.classLevel === classLevel && x.subjectId === subjectId && x.session === '2026-27') ?? db.textbooks.find((x) => x.classLevel === classLevel && x.subjectId === subjectId);
  const others = shuffle(db.chapters.filter((c) => c.textbookId === tb?.id && c.title !== t.chapterTitle).map((c) => c.title)).slice(0, 3);
  const options = shuffle([t.chapterTitle, ...others]);
  return baseQuestion({
    classLevel, subjectId, chapterId: '', chapterTitle: t.chapterTitle, topicTitle: t.title, type: 'mcq',
    text: `In ${subjectId} (Class ${classLevel}), the topic “${t.title}” is taught in which chapter?`,
    options, answer: t.chapterTitle,
    explanation: `“${t.title}” is covered in the chapter “${t.chapterTitle}”.`,
    difficulty: 'easy', marks: 1, rubric: [t.chapterTitle],
  });
}

function mcqDefinition(defHigh: { term: string; definition: string }, pool: { term: string }[], classLevel: number, subjectId: SubjectId, chapterTitle: string, topicTitle: string): Question {
  const distractors = shuffle(pool.filter((x) => x.term !== defHigh.term)).slice(0, 3).map((x) => x.term);
  const options = shuffle([defHigh.term, ...distractors]);
  const snippet = defHigh.definition.length > 140 ? defHigh.definition.slice(0, 137) + '…' : defHigh.definition;
  return baseQuestion({
    classLevel, subjectId, chapterId: '', chapterTitle, topicTitle, type: 'mcq',
    text: `Which term matches this definition? “${snippet}”`,
    options, answer: defHigh.term,
    explanation: defHigh.definition,
    difficulty: 'medium', marks: 1, rubric: [defHigh.term],
  });
}

export function makeGenerated(
  db: DB,
  spec: { classLevel: number; subjectId: SubjectId; chapterTitles: string[]; type: QuestionType; count: number },
): Question[] {
  const { classLevel, subjectId, type, count } = spec;
  if (count <= 0) return [];
  const topics = topicsFor(db, classLevel, subjectId, spec.chapterTitles);
  const formulas = formulaCards(subjectId);
  const defs = db.definitions.filter((d) => d.subjectId === subjectId);
  const out: Question[] = [];
  let ti = 0;
  const nextTopic = (): TopicRef | undefined => topics[ti++ % Math.max(1, topics.length)] && topics.length ? topics[(ti - 1) % topics.length] : undefined;

  while (out.length < count) {
    if (type === 'mcq') {
      const mode = out.length % 3;
      if (mode === 0 && formulas.length) {
        out.push(mcqFromFormula(formulas[out.length % formulas.length], formulas, classLevel, subjectId));
      } else if (mode === 1 && defs.length >= 4) {
        const d = defs[out.length % defs.length];
        out.push(mcqDefinition(d, defs, classLevel, subjectId, d.chapterTitle || (topics[0]?.chapterTitle ?? ''), d.term));
      } else {
        const t = nextTopic();
        if (!t) break;
        out.push(mcqChapterMatch(t, db, classLevel, subjectId));
      }
    } else if (type === 'numerical') {
      const withProblem = formulas.filter((f) => f.problem);
      if (withProblem.length && out.length < withProblem.length * 2) {
        const f = withProblem[out.length % withProblem.length];
        out.push(baseQuestion({
          classLevel, subjectId, chapterId: '', chapterTitle: f.chapter, topicTitle: f.term, type: 'numerical',
          text: f.problem as string, answer: f.problemAnswer as string,
          explanation: `${f.term}: ${f.statement}`,
          difficulty: 'medium', marks: 3, rubric: [f.term, ...keywords(f.statement, 3)],
        }));
      } else {
        const f = formulas[out.length % Math.max(1, formulas.length)];
        const t = nextTopic();
        if (!f && !t) break;
        const card = f ?? formulas[0];
        out.push(baseQuestion({
          classLevel, subjectId, chapterId: '', chapterTitle: card?.chapter ?? t?.chapterTitle ?? '', topicTitle: card?.term ?? t?.title ?? '', type: 'numerical',
          text: card ? `State the formula/rule for “${card.term}”, explain what each symbol/term means (with units where relevant), and give one worked use.` : `State the key formula or rule for “${t?.title}” and explain each symbol.`,
          answer: card ? card.statement : (t?.outcomes.join(' ') ?? ''),
          explanation: card ? card.statement : '',
          difficulty: 'medium', marks: 3, rubric: card ? [card.term, ...keywords(card.statement, 3)] : keywords(t?.outcomes.join(' ') ?? '', 5),
        }));
      }
    } else {
      const t = nextTopic();
      if (!t) break;
      const guideAnswer = t.outcomes.join(' ');
      if (type === 'short') {
        out.push(baseQuestion({
          classLevel, subjectId, chapterId: '', chapterTitle: t.chapterTitle, topicTitle: t.title, type: 'short',
          text: `Explain “${t.title}” in your own words (Chapter: ${t.chapterTitle}), giving one example.`,
          answer: guideAnswer, explanation: `Key points: ${guideAnswer}`,
          difficulty: 'medium', marks: 2, rubric: [t.title, ...keywords(guideAnswer, 5)],
        }));
      } else if (type === 'long') {
        out.push(baseQuestion({
          classLevel, subjectId, chapterId: '', chapterTitle: t.chapterTitle, topicTitle: t.title, type: 'long',
          text: `Discuss “${t.title}” in detail with reference to the chapter “${t.chapterTitle}”: definition, main points in sequence, an example, and its examination significance.`,
          answer: guideAnswer, explanation: `Structure: definition → sequenced main points → example → significance. Learning outcomes: ${guideAnswer}`,
          difficulty: 'hard', marks: 4, rubric: [t.title, ...keywords(guideAnswer, 6)],
        }));
      } else {
        out.push(baseQuestion({
          classLevel, subjectId, chapterId: '', chapterTitle: t.chapterTitle, topicTitle: t.title, type: 'conceptual',
          text: `Conceptual: Why is “${t.title}” important? Explain the underlying principle and connect it to a real-life example.`,
          answer: guideAnswer, explanation: `The principle behind ${t.title}: ${guideAnswer}`,
          difficulty: 'medium', marks: 3, rubric: [t.title, ...keywords(guideAnswer, 5)],
        }));
      }
    }
    if (out.length > count + 50) break; // safety
  }
  return out.slice(0, count);
}

/** Mixed generated set for one chapter (student chapter tests / tutor-created tests). */
export function makeGeneratedForChapter(
  db: DB,
  classLevel: number,
  subjectId: SubjectId,
  chapterTitle: string,
  counts: Partial<Record<QuestionType, number>> = { mcq: 5, short: 2, numerical: 1, conceptual: 1, long: 1 },
): Question[] {
  const out: Question[] = [];
  (Object.entries(counts) as [QuestionType, number][]).forEach(([type, n]) => {
    out.push(...makeGenerated(db, { classLevel, subjectId, chapterTitles: [chapterTitle], type, count: n }));
  });
  return out;
}
