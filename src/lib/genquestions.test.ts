import { describe, expect, it } from 'vitest';
import { seedDB } from './store';
import { makeGenerated, makeGeneratedForChapter } from './genquestions';
import { generatePaper } from './generate';
import { askTutor, wantsTest } from './ai';
import { allDefinitions, buildTopicGuides, formulaCards } from './knowledge';

describe('test generation from ANY chapter (user-reported gap)', () => {
  const db = seedDB();

  it('creates a full mixed test for a chapter with an empty bank pool', () => {
    // Computer Science Class 9 has almost no bank questions — generation must still work.
    const qs = makeGeneratedForChapter(db, 9, 'computer-science', 'Introduction to Computational Systems', { mcq: 4, short: 2, conceptual: 1 });
    expect(qs.length).toBe(7);
    expect(qs.filter((q) => q.type === 'mcq')).toHaveLength(4);
    for (const q of qs) {
      expect(q.text.trim().length).toBeGreaterThan(10);
      expect(q.answer.trim().length).toBeGreaterThan(0);
      if (q.type === 'mcq') { expect(q.options?.length).toBe(4); expect(q.options).toContain(q.answer); }
    }
  });

  it('paper generator fills requested counts even when the bank cannot', () => {
    const paper = generatePaper(db, 'u-teacher', {
      classLevel: 9, subjectId: 'computer-science', chapterTitles: ['Introduction to Computer Networks'],
      counts: { mcq: 5, short: 3, long: 1, numerical: 0, conceptual: 2 },
      difficultyMix: { easy: 40, medium: 40, hard: 20 }, timeAllowed: 60, kind: 'test',
    });
    expect(paper.questions.length).toBeGreaterThanOrEqual(10);
    expect(paper.totalMarks).toBeGreaterThan(0);
    // generated items are flagged for teacher review
    expect(paper.questions.some((q) => q.generated)).toBe(true);
  });

  it('generated rubric questions carry usable keyword rubrics for typed scoring', () => {
    const qs = makeGenerated(db, { classLevel: 11, subjectId: 'physics', chapterTitles: ['Heat and Thermodynamics'], type: 'short', count: 2 });
    expect(qs.length).toBe(2);
    for (const q of qs) expect(q.rubric.length).toBeGreaterThanOrEqual(3);
  });
});

describe('expanded syllabus knowledge ("train it on data")', () => {
  const db = seedDB();

  it('has a topic guide for every topic in every textbook', () => {
    const guides = buildTopicGuides(db);
    const totalTopics = db.chapters.reduce((s, c) => s + c.topics.length, 0);
    expect(guides.length).toBe(totalTopics);
    expect(guides.length).toBeGreaterThan(300);
    for (const g of guides) expect(g.body.length).toBeGreaterThan(120);
  });

  it('has formula cards for every subject, most with worked numeric problems', () => {
    for (const s of ['physics', 'mathematics', 'chemistry', 'biology', 'computer-science', 'statistics'] as const) {
      const cards = formulaCards(s);
      expect(cards.length, s).toBeGreaterThanOrEqual(5);
    }
    expect(formulaCards('physics').filter((f) => f.problem).length).toBeGreaterThanOrEqual(5);
  });

  it('tutor now explains topics beyond the original core definitions', async () => {
    const cases: [string, string][] = [
      ['Explain transistors and diodes', 'computer-science'], // wrong subject on purpose is avoided below
    ];
    void cases;
    const semi = await askTutor(db, 'Explain transistors and diodes', { classLevel: 12, subjectId: 'physics', language: 'en' }, true);
    expect(semi.text.toLowerCase()).toContain('semiconductor');
    expect(semi.confidence).toBeGreaterThan(0.4);

    const radio = await askTutor(db, 'Explain nuclear physics half-life simply', { classLevel: 10, subjectId: 'physics', language: 'en' }, true);
    expect(radio.sources.length).toBeGreaterThan(0);

    const cs = await askTutor(db, 'Explain binary search in computer science', { classLevel: 12, subjectId: 'computer-science', language: 'en' }, true);
    expect(cs.text.toLowerCase()).toMatch(/sorted|halves|search/);
  });

  it('tutor creates a test when asked, from the named chapter', async () => {
    expect(wantsTest('Create a test from Force and Momentum')).toBe(true);
    expect(wantsTest('Explain momentum please')).toBe(false);
    const res = await askTutor(db, 'Create a test from Thermodynamics', { classLevel: 11, subjectId: 'physics', language: 'en' }, true);
    expect(res.text).toContain('Thermodynamics');
    expect(res.text).toMatch(/\*\*Q1 /);
    expect(res.text).toContain('Answer key');
    expect(res.sources.join(' ')).toMatch(/Thermodynamics/);
  });

  it('admin-trained uploads become retrievable knowledge', async () => {
    const trained = seedDB();
    trained.definitions.push({
      term: 'Zekâ Training Term Zorblax', urdu: '', subjectId: 'physics', chapterTitle: 'My Notes',
      definition: 'Zorblax is a training-only concept meaning accelerated wobble under purple conditions.', source: 'upload',
    });
    const res = await askTutor(trained, 'What is Zorblax?', { classLevel: 11, subjectId: 'physics', language: 'en' }, true);
    expect(res.text).toContain('Zorblax');
    expect(res.sources.join(' ')).toMatch(/Trained material/);
  });

  it('topic guides teach with real definitions and formulas, with wide chapter coverage', () => {
    const guides = buildTopicGuides(db);
    const fm = guides.find((g) => g.classLevel === 11 && g.subjectId === 'physics' && g.chapterTitle === 'Force and Motion');
    expect(fm?.body).toContain('Newton');
    const integ = guides.find((g) => g.classLevel === 12 && g.subjectId === 'mathematics' && g.chapterTitle === 'Integration');
    expect(integ?.body).toContain('Key formula');
    const defs = allDefinitions(db);
    const covered = new Set(defs.map((d) => `${d.subjectId}::${d.chapterTitle}`));
    const tbSubject = new Map(db.textbooks.map((t) => [t.id, t.subjectId]));
    const chapters26 = db.chapters.filter((c) => c.textbookId.startsWith('punjab-2026-27-'));
    const hit = chapters26.filter((c) => covered.has(`${tbSubject.get(c.textbookId)}::${c.title}`)).length;
    expect(hit).toBeGreaterThanOrEqual(100);
  });
});
