import { describe, expect, it } from 'vitest';
import { buildChapters, buildTextbooks, CLASSES, SUBJECTS } from './curriculum';
import { attachChapterIds, buildQuestions } from './questions';
import { seedDB } from './store';

describe('curriculum architecture (PRD §3)', () => {
  it('covers Classes 9–12 and all six initial subjects', () => {
    expect(CLASSES).toEqual([9, 10, 11, 12]);
    expect(SUBJECTS.map((s) => s.id)).toEqual(
      expect.arrayContaining(['biology', 'mathematics', 'physics', 'chemistry', 'computer-science', 'statistics'])
    );
    expect(SUBJECTS).toHaveLength(6);
  });

  it('every class×subject textbook has chapters with topics and outcomes', () => {
    const textbooks = buildTextbooks('punjab');
    expect(textbooks).toHaveLength(24);
    const chapters = buildChapters(textbooks);
    for (const tb of textbooks) {
      const chs = chapters.filter((c) => c.textbookId === tb.id);
      expect(chs.length, `${tb.id} should have chapters`).toBeGreaterThanOrEqual(3);
      for (const ch of chs) {
        expect(ch.topics.length).toBeGreaterThan(0);
        for (const t of ch.topics) expect(t.outcomes.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('question bank items reference real chapters and subjects', () => {
    const db = seedDB();
    expect(db.questions.length).toBeGreaterThanOrEqual(30);
    const valid = db.questions.filter((q) => q.chapterId);
    expect(valid.length / db.questions.length).toBeGreaterThan(0.8);
    for (const q of db.questions) {
      expect(q.answer.trim().length).toBeGreaterThan(0);
      expect(q.rubric.length).toBeGreaterThan(0);
      if (q.type === 'mcq') {
        expect(q.options?.length).toBe(4);
        expect(q.options).toContain(q.answer);
      }
    }
  });

  it('seed users cover all four roles with unique emails', () => {
    const db = seedDB();
    const roles = new Set(db.users.map((u) => u.role));
    expect(roles).toEqual(new Set(['student', 'teacher', 'school_admin', 'platform_admin']));
    const emails = db.users.map((u) => u.email);
    expect(new Set(emails).size).toBe(emails.length);
  });

  it('definitions exist for every subject (tutor grounding, PRD §8)', () => {
    const db = seedDB();
    for (const s of SUBJECTS) expect(db.definitions.some((d) => d.subjectId === s.id), s.id).toBe(true);
  });
});

describe('chapter attachment', () => {
  it('attaches bank questions to matching chapters', () => {
    const textbooks = buildTextbooks('punjab');
    const chapters = buildChapters(textbooks);
    const raw = buildQuestions([], new Map());
    const attached = attachChapterIds(raw, chapters, textbooks);
    expect(attached.some((q) => q.chapterId)).toBe(true);
  });
});
