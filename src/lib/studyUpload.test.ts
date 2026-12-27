import { describe, expect, it } from 'vitest';
import {
  breakDownLesson, chunkText, extractKeyTerms, generateQuestionsFromText, ingestUpload, parseCurriculumText, splitSentences,
} from './studyUpload';
import { seedDB } from './store';
import { generatePaper } from './generate';

const SAMPLE = `# Force and Momentum

Newton's second law is the rate of change of momentum. Force equals mass multiplied by acceleration, written as F = ma in every mechanics problem.

Momentum is the product of mass and velocity of a moving body. Momentum always remains conserved in an isolated collision because no external force acts on the system.

Friction is a force that opposes motion between surfaces in contact. Friction always converts some kinetic energy into heat, so a sliding box eventually stops.`;

describe('Scan & Learn text analysis', () => {
  it('splits sentences and extracts key terms with definitions', () => {
    const sentences = splitSentences(SAMPLE);
    expect(sentences.length).toBeGreaterThanOrEqual(4);
    const terms = extractKeyTerms(SAMPLE);
    expect(terms.some((t) => t.term.includes('momentum'))).toBe(true);
    expect(terms.some((t) => t.definition)).toBe(true);
  });

  it('breaks a lesson into parts with glossary and study plan', () => {
    const bd = breakDownLesson(SAMPLE, 'Fallback');
    expect(bd.title).toContain('Force and Momentum');
    expect(bd.parts.length).toBeGreaterThanOrEqual(2);
    expect(bd.overview.length).toBeGreaterThan(40);
    expect(bd.studyPlan.length).toBeGreaterThanOrEqual(3);
  });

  it('chunks long text for tutor training', () => {
    const long = Array(30).fill(SAMPLE).join('\n\n');
    const chunks = chunkText(long, 900);
    expect(chunks.length).toBeGreaterThan(3);
    expect(chunks.every((c) => c.length <= 1400)).toBe(true);
  });
});

describe('questions generated from uploaded material', () => {
  const qs = generateQuestionsFromText(SAMPLE, { classLevel: 9, subjectId: 'physics', docTitle: 'Force and Momentum notes' }, { mcq: 6, short: 2, conceptual: 1, long: 1, numerical: 1 });

  it('creates the requested amounts per type', () => {
    expect(qs.filter((q) => q.type === 'mcq').length).toBeGreaterThanOrEqual(4);
    expect(qs.filter((q) => q.type === 'short').length).toBe(2);
    expect(qs.filter((q) => q.type === 'conceptual').length).toBe(1);
    expect(qs.filter((q) => q.type === 'long').length).toBe(1);
    expect(qs.filter((q) => q.type === 'numerical').length).toBe(1);
  });

  it('every MCQ is valid: 4 options, answer included, blank filled from the material', () => {
    for (const q of qs.filter((q) => q.type === 'mcq')) {
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.answer);
      expect(q.marks).toBe(1);
    }
    expect(qs.some((q) => q.text.includes('________'))).toBe(true); // cloze style present
  });

  it('written questions carry rubrics from the uploaded text', () => {
    for (const q of qs.filter((q) => q.type !== 'mcq')) {
      expect(q.rubric.length).toBeGreaterThanOrEqual(2);
      expect(q.answer.trim().length).toBeGreaterThan(15);
    }
  });

  it('ingested uploads join the bank (dedupe) and become reusable in papers', () => {
    const db = seedDB();
    const res = ingestUpload(db, { classLevel: 9, subjectId: 'physics', docTitle: 'Force and Momentum notes', text: SAMPLE, questions: qs, actorId: 'u-student' });
    expect(res.questionsAdded).toBeGreaterThan(0);
    expect(res.chunksAdded).toBeGreaterThan(0);
    const again = ingestUpload(db, { classLevel: 9, subjectId: 'physics', docTitle: 'Force and Momentum notes', text: SAMPLE, questions: qs, actorId: 'u-student' });
    expect(again.questionsAdded).toBe(0); // deduped
    const paper = generatePaper(db, 'u-teacher', {
      classLevel: 9, subjectId: 'physics', chapterTitles: ['Uploaded: Force and Momentum notes'],
      counts: { mcq: 3, short: 1, long: 0, numerical: 0, conceptual: 1 },
      difficultyMix: { easy: 50, medium: 50, hard: 0 }, timeAllowed: 30, kind: 'test',
    });
    expect(paper.questions.length).toBeGreaterThanOrEqual(4);
  });
});

describe('official syllabus import (PECTAA structure)', () => {
  it('parses chapter lines with topics in all common formats', () => {
    const parsed = parseCurriculumText([
      'Physical Quantities and Measurement | SI units; Measurement instruments; Significant figures',
      'Chapter 2: Motion — Speed and velocity, Acceleration, Graphs',
      'Work and Energy',
    ].join('\n'));
    expect(parsed).toHaveLength(3);
    expect(parsed[0].topics).toEqual(['SI units', 'Measurement instruments', 'Significant figures']);
    expect(parsed[1].title).toBe('Motion');
    expect(parsed[1].topics).toContain('Speed and velocity');
    expect(parsed[2].topics).toEqual([]);
  });
});
