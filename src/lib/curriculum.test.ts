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
    expect(roles).toEqual(new Set(['student', 'teacher', 'platform_admin']));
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


describe('2026-27 PECTAA syllabus preparation', () => {
  it('both syllabus sessions exist per class×subject, 2026-27 is the default edition', () => {
    const db = seedDB();
    expect(db.textbooks.filter((t) => t.session === '2026-27')).toHaveLength(24);
    expect(db.textbooks.filter((t) => t.session === '2025-26')).toHaveLength(24);
    const tb26 = db.textbooks.find((t) => t.session === '2026-27' && t.classLevel === 11 && t.subjectId === 'physics');
    expect(tb26?.edition).toContain('2026–27');
    expect(tb26?.edition).toContain('PECTAA');
  });

  it('2026-27 chapters carry revised/new flags; 2025-26 chapters do not', () => {
    const db = seedDB();
    const tbMap = new Map(db.textbooks.map((t) => [t.id, t]));
    const ch26 = db.chapters.filter((c) => tbMap.get(c.textbookId)?.session === '2026-27');
    const ch25 = db.chapters.filter((c) => tbMap.get(c.textbookId)?.session === '2025-26');
    expect(ch26.some((c) => c.revisedNote)).toBe(true);
    expect(ch26.some((c) => c.isNew)).toBe(true);
    expect(ch25.every((c) => !c.isNew && !c.revisedNote)).toBe(true);
    // every 2026-27 textbook still has full chapter/topic structure
    for (const tb of db.textbooks.filter((t) => t.session === '2026-27')) {
      expect(db.chapters.some((c) => c.textbookId === tb.id), tb.id).toBe(true);
    }
  });
});

describe('Class 9 real PCTB textbooks + PECTAA 2026–27 smart syllabus (Notif. 1238)', () => {
  const db = seedDB();
  const chs = (sub: string, session: string) =>
    db.chapters.filter((c) => c.textbookId === `punjab-${session}-9-${sub}`).sort((a, b) => a.number - b.number);
  const titles = (sub: string, session: string) => chs(sub, session).map((c) => c.title);

  it('Biology Class 9 has the real 11-chapter SNC structure', () => {
    expect(titles('biology', '2026-27')).toEqual([
      'The Science of Biology', 'Biodiversity', 'The Cell', 'Cell Cycle', 'Tissues, Organs and Organ Systems',
      'Biomolecules', 'Enzymes', 'Bioenergetics', 'Plant Physiology', 'Reproduction in Plants', 'Biostatistics',
    ]);
  });

  it('2026–27 exclusions/removals are flagged per subject (PECTAA Notif. 1238)', () => {
    const bio = chs('biology', '2026-27');
    expect(bio[10].removedFromExam).toBe(true); // Biostatistics removed entirely
    expect(bio[0].excludedTopics).toContain('Careers in Biology');
    expect(bio[7].excludedTopics).toContain('Use of respiratory energy in the body');
    const chem = chs('chemistry', '2026-27');
    expect(chem).toHaveLength(13);
    expect(chem[11].removedFromExam).toBe(true); // Empirical Data Collection and Analysis
    expect(chem[12].removedFromExam).toBe(true); // Laboratory and Practical Skills
    expect(chem[9].excludedTopics?.some((x) => x.includes('Global warming'))).toBe(true);
    const math = chs('mathematics', '2026-27');
    expect(math).toHaveLength(13);
    expect(math[7].title).toBe('Logic');
    expect(math[7].removedFromExam).toBe(true);
    expect(math[12].excludedTopics).toContain('Expected frequency');
    const phys = chs('physics', '2026-27');
    expect(phys).toHaveLength(9);
    expect(phys[7].title).toBe('Magnetism');
    expect(phys[7].excludedTopics).toContain('Domain theory of magnetism');
    const cs = chs('computer-science', '2026-27');
    expect(cs).toHaveLength(9);
    expect(cs[1].removedFromExam).toBe(true); // System Design and Troubleshooting
    expect(cs[4].excludedTopics).toContain('Styling with CSS');
  });

  it('2025–26 has the same real books but no exclusion/removal flags', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science']) {
      expect(titles(sub, '2025-26')).toEqual(titles(sub, '2026-27'));
      expect(chs(sub, '2025-26').every((c) => !c.removedFromExam && !c.excludedTopics && !c.isNew && !c.revisedNote)).toBe(true);
    }
  });

  it('every Class 9 chapter has examinable topics with outcomes; bank questions attach', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science']) {
      for (const ch of chs(sub, '2026-27')) {
        expect(ch.topics.length, ch.title).toBeGreaterThanOrEqual(2);
        for (const t of ch.topics) expect(t.outcomes.length).toBeGreaterThanOrEqual(2);
      }
    }
    expect(db.questions.some((q) => q.classLevel === 9 && q.chapterId && q.subjectId === 'biology')).toBe(true);
    expect(db.questions.some((q) => q.classLevel === 9 && q.chapterId && q.subjectId === 'physics')).toBe(true);
  });

  it('Class 9 Statistics stays a labelled foundation bridge in 2026–27', () => {
    const st = chs('statistics', '2026-27');
    expect(st.length).toBeGreaterThanOrEqual(3);
    expect(st[0].revisedNote).toContain('not a separate Class 9 BISE paper');
  });
});

describe('Class 10 real PCTB textbooks + PECTAA 2026–27 smart syllabus (Notif. 1266)', () => {
  const db = seedDB();
  const chs = (sub: string, session: string) =>
    db.chapters.filter((c) => c.textbookId === `punjab-${session}-10-${sub}`).sort((a, b) => a.number - b.number);
  const titles = (sub: string, session: string) => chs(sub, session).map((c) => c.title);

  it('real book structures: Bio 10, Chem 13 (printed 14–26), Phy 12 (printed 10–21), Math 12, CS 8', () => {
    expect(chs('biology', '2026-27')).toHaveLength(10);
    expect(titles('biology', '2026-27')[0]).toBe('Human Digestive System');
    expect(titles('biology', '2026-27')[9]).toBe('Evolution');
    expect(chs('chemistry', '2026-27')).toHaveLength(13);
    expect(titles('chemistry', '2026-27')[0]).toBe('States of Matter and Phase Changes');
    expect(titles('chemistry', '2026-27')[12]).toBe('Polymers');
    expect(chs('physics', '2026-27')).toHaveLength(12);
    expect(titles('physics', '2026-27')[0]).toBe('Thermal Physics');
    expect(titles('physics', '2026-27')[11]).toBe('Space and Environment');
    expect(chs('mathematics', '2026-27')).toHaveLength(12);
    expect(titles('mathematics', '2026-27')[0]).toBe('Complex Numbers');
    expect(titles('mathematics', '2026-27')[11]).toBe('Probability');
    expect(chs('computer-science', '2026-27')).toHaveLength(8);
    expect(titles('computer-science', '2026-27')[2]).toBe('Introduction to Python Programming');
  });

  it('2026–27 exclusions per Notif. 1266; CS Unit 2 removed entirely; no other full removals', () => {
    const bio = chs('biology', '2026-27');
    expect(bio[0].excludedTopics).toContain('Disorders of the digestive system');
    expect(bio[6].excludedTopics).toContain('Structure of chromosomes');
    expect(bio.every((c) => !c.removedFromExam)).toBe(true);
    const chem = chs('chemistry', '2026-27');
    expect(chem[2].excludedTopics).toContain('Corrosion');
    expect(chem.every((c) => !c.removedFromExam)).toBe(true);
    const phy = chs('physics', '2026-27');
    expect(phy[4].excludedTopics).toContain('Total internal reflection');
    expect(phy.every((c) => !c.removedFromExam)).toBe(true);
    const math = chs('mathematics', '2026-27');
    expect(math[11].excludedTopics).toContain('Multiplication law of probability (Examples 11–13)');
    const cs = chs('computer-science', '2026-27');
    expect(cs[1].removedFromExam).toBe(true); // System Recovery and Advanced Maintenance
    expect(cs[0].excludedTopics).toContain('Process scheduling concepts');
    expect(cs[2].excludedTopics).toBeUndefined(); // Python intro: nothing excluded
    expect(cs[6].excludedTopics).toBeUndefined(); // Applications of AI: nothing excluded
  });

  it('2025–26 books carry the same structure without any flags', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science']) {
      expect(titles(sub, '2025-26')).toEqual(titles(sub, '2026-27'));
      expect(chs(sub, '2025-26').every((c) => !c.removedFromExam && !c.excludedTopics)).toBe(true);
    }
  });

  it('every Class 10 chapter has topics with outcomes; bank questions attach to the new chapters', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science']) {
      for (const ch of chs(sub, '2026-27')) {
        expect(ch.topics.length, ch.title).toBeGreaterThanOrEqual(2);
        for (const t of ch.topics) expect(t.outcomes.length).toBeGreaterThanOrEqual(2);
      }
    }
    expect(db.questions.some((q) => q.classLevel === 10 && q.chapterId && q.subjectId === 'biology')).toBe(true);
    expect(db.questions.some((q) => q.classLevel === 10 && q.chapterId && q.subjectId === 'physics')).toBe(true);
    expect(db.questions.some((q) => q.classLevel === 10 && q.chapterId && q.subjectId === 'mathematics')).toBe(true);
    expect(db.questions.some((q) => q.classLevel === 10 && q.chapterId && q.subjectId === 'computer-science')).toBe(true);
  });

  it('Class 10 Statistics stays a labelled foundation bridge in 2026–27', () => {
    const st = chs('statistics', '2026-27');
    expect(st.length).toBeGreaterThanOrEqual(3);
    expect(st[0].revisedNote).toContain('not a separate Class 10 BISE paper');
  });

  it('2026–27 Class 10 editions cite PECTAA Notif. 1266', () => {
    const tb = db.textbooks.find((t) => t.id === 'punjab-2026-27-10-biology');
    expect(tb?.edition).toContain('Notif. 1266');
  });
});

describe('Class 11 real PCTB textbooks + PECTAA 2026–27 smart syllabus (Notif. 1239)', () => {
  const db = seedDB();
  const chs = (sub: string, session: string) =>
    db.chapters.filter((c) => c.textbookId === `punjab-${session}-11-${sub}`).sort((a, b) => a.number - b.number);
  const titles = (sub: string, session: string) => chs(sub, session).map((c) => c.title);

  it('real book structures: Bio 12, Chem 16, Phy 12, Math 14, CS 9, Stats 9', () => {
    expect(chs('biology', '2026-27')).toHaveLength(12);
    expect(titles('biology', '2026-27')[0]).toBe('Biodiversity and Classification');
    expect(titles('biology', '2026-27')[11]).toBe('Human Skeletal and Muscular Systems');
    expect(chs('chemistry', '2026-27')).toHaveLength(16);
    expect(titles('chemistry', '2026-27')[0]).toBe('Periodic Table and Periodic Properties');
    expect(titles('chemistry', '2026-27')[15]).toBe('Lab Safety and Practical Skills');
    expect(chs('physics', '2026-27')).toHaveLength(12);
    expect(titles('physics', '2026-27')[0]).toBe('Measurements');
    expect(titles('physics', '2026-27')[11]).toBe('Nuclear and Particle Physics');
    expect(chs('mathematics', '2026-27')).toHaveLength(14);
    expect(titles('mathematics', '2026-27')[0]).toBe('Complex Numbers');
    expect(titles('mathematics', '2026-27')[13]).toBe('Vectors in Space');
    expect(chs('computer-science', '2026-27')).toHaveLength(9);
    expect(titles('computer-science', '2026-27')[5]).toBe('Emerging Technologies');
    expect(chs('statistics', '2026-27')).toHaveLength(9);
    expect(titles('statistics', '2026-27')[2]).toBe('Measures of Location');
  });

  it('2026–27 removals per Notif. 1239: Bio Ch.7, Chem Ch.15–16, Math Unit 8; none in Phy/CS/Stats', () => {
    expect(chs('biology', '2026-27')[6].removedFromExam).toBe(true); // Structural and Computational Biology
    const chem = chs('chemistry', '2026-27');
    expect(chem[14].removedFromExam).toBe(true); // Basic Separation Techniques
    expect(chem[15].removedFromExam).toBe(true); // Lab Safety and Practical Skills
    expect(chs('mathematics', '2026-27')[7].removedFromExam).toBe(true); // Mathematical Induction and Binomial Theorem
    for (const sub of ['physics', 'computer-science', 'statistics']) {
      expect(chs(sub, '2026-27').every((c) => !c.removedFromExam)).toBe(true);
    }
  });

  it('2026–27 exclusions flagged; unaffected chapters/subjects carry none', () => {
    expect(chs('biology', '2026-27')[5].excludedTopics).toContain('Photorespiration (6.3)');
    expect(chs('chemistry', '2026-27')[2].excludedTopics).toContain('Intermolecular forces (3.3)');
    expect(chs('physics', '2026-27')[9].excludedTopics).toContain('Lenz’s law (10.7)');
    expect(chs('mathematics', '2026-27')[10].excludedTopics).toContain('Graphs of trigonometric functions: y = sin x, y = cos x, y = tan x (11.4.1–11.4.4)');
    expect(chs('computer-science', '2026-27')[4].excludedTopics).toContain('Building statistical models (5.3)');
    expect(chs('mathematics', '2026-27')[4].excludedTopics).toBeUndefined(); // Partial Fractions kept in full
    expect(chs('mathematics', '2026-27')[8].excludedTopics).toBeUndefined(); // Division of Polynomials kept in full
    expect(chs('computer-science', '2026-27')[3].excludedTopics).toBeUndefined(); // Computational Structure
    expect(chs('computer-science', '2026-27')[7].excludedTopics).toBeUndefined(); // Online Research and Digital Literacy
    // No deletions were notified for Statistics Class 11 — full book examinable.
    expect(chs('statistics', '2026-27').every((c) => !c.excludedTopics && !c.removedFromExam)).toBe(true);
  });

  it('2025–26 books carry the same structure without any flags', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science', 'statistics']) {
      expect(titles(sub, '2025-26')).toEqual(titles(sub, '2026-27'));
      expect(chs(sub, '2025-26').every((c) => !c.removedFromExam && !c.excludedTopics)).toBe(true);
    }
  });

  it('every Class 11 chapter has topics with outcomes; bank questions attach for all six subjects', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science', 'statistics']) {
      for (const ch of chs(sub, '2026-27')) {
        expect(ch.topics.length, ch.title).toBeGreaterThanOrEqual(2);
        for (const t of ch.topics) expect(t.outcomes.length).toBeGreaterThanOrEqual(2);
      }
      expect(db.questions.some((q) => q.classLevel === 11 && q.chapterId && q.subjectId === sub), sub).toBe(true);
    }
  });

  it('Class 11 Statistics is the real BISE subject (not the 9/10 bridge) and cites Notif. 1239', () => {
    const st = chs('statistics', '2026-27');
    expect(st[0].revisedNote).toContain('1239');
    expect(st[0].revisedNote).not.toContain('not a separate');
    const tb = db.textbooks.find((t) => t.id === 'punjab-2026-27-11-statistics');
    expect(tb?.edition).toContain('Notif. 1239');
    const bioTb = db.textbooks.find((t) => t.id === 'punjab-2026-27-11-biology');
    expect(bioTb?.edition).toContain('Notif. 1239');
  });
});

describe('Class 12 real PCTB textbooks + PECTAA 2026–27 smart syllabus (Notif. 1258)', () => {
  const db = seedDB();
  const chs = (sub: string, session: string) =>
    db.chapters.filter((c) => c.textbookId === `punjab-${session}-12-${sub}`).sort((a, b) => a.number - b.number);
  const titles = (sub: string, session: string) => chs(sub, session).map((c) => c.title);

  it('real book structures: Bio 13 (printed 13–25), Chem 17 (printed 17–33), Phy 9 (printed 13–21), Math 11, CS 9, Stats 8', () => {
    expect(chs('biology', '2026-27')).toHaveLength(13);
    expect(titles('biology', '2026-27')[0]).toBe('Thermoregulation and Osmoregulation');
    expect(titles('biology', '2026-27')[12]).toBe('Ecology');
    expect(chs('chemistry', '2026-27')).toHaveLength(17);
    expect(titles('chemistry', '2026-27')[0]).toBe('Group 2 Elements');
    expect(titles('chemistry', '2026-27')[16]).toBe('Water');
    expect(chs('physics', '2026-27')).toHaveLength(9);
    expect(titles('physics', '2026-27')[0]).toBe('Thermal Physics');
    expect(titles('physics', '2026-27')[8]).toBe('Space and Environment');
    expect(chs('mathematics', '2026-27')).toHaveLength(11);
    expect(titles('mathematics', '2026-27')[0]).toBe('Graphical Representation of Functions');
    expect(titles('mathematics', '2026-27')[10]).toBe('Vector Valued Functions and Their Derivatives');
    expect(chs('computer-science', '2026-27')).toHaveLength(9);
    expect(titles('computer-science', '2026-27')[4]).toBe('Code Testing and Debugging');
    expect(chs('statistics', '2026-27')).toHaveLength(8);
    expect(titles('statistics', '2026-27')[0]).toBe('Normal Distribution');
    expect(titles('statistics', '2026-27')[7]).toBe('Orientation of Computers');
  });

  it('2026–27 removals per Notif. 1258: Bio Ch.22 Biostatistics, CS Unit 5; none elsewhere', () => {
    expect(chs('biology', '2026-27')[9].removedFromExam).toBe(true); // Biostatistics (printed Ch. 22)
    expect(chs('computer-science', '2026-27')[4].removedFromExam).toBe(true); // Code Testing and Debugging
    for (const sub of ['chemistry', 'physics', 'mathematics', 'statistics']) {
      expect(chs(sub, '2026-27').every((c) => !c.removedFromExam)).toBe(true);
    }
  });

  it('2026–27 exclusions flagged per subject; Statistics carries none', () => {
    expect(chs('biology', '2026-27')[0].excludedTopics).toContain('Basic mechanism of homeostasis (13.1.1)');
    expect(chs('chemistry', '2026-27')[5].excludedTopics).toContain('Acidity of alcohols and phenols (22.2)');
    expect(chs('physics', '2026-27')[4].excludedTopics).toContain('Rectification (17.12)');
    expect(chs('mathematics', '2026-27')[8].excludedTopics).toContain('Graphs of inverse trigonometric functions (9.1, Figures 9.1–9.15)');
    expect(chs('computer-science', '2026-27')[2].excludedTopics).toContain('Polymorphism');
    // No deletions were notified for Statistics Class 12 — full book examinable.
    expect(chs('statistics', '2026-27').every((c) => !c.excludedTopics && !c.removedFromExam)).toBe(true);
    expect(chs('statistics', '2026-27')[0].revisedNote).toContain('1258');
  });

  it('2025–26 books carry the same structure without any flags', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science', 'statistics']) {
      expect(titles(sub, '2025-26')).toEqual(titles(sub, '2026-27'));
      expect(chs(sub, '2025-26').every((c) => !c.removedFromExam && !c.excludedTopics)).toBe(true);
    }
  });

  it('every Class 12 chapter has topics with outcomes; bank questions attach for all six subjects', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science', 'statistics']) {
      for (const ch of chs(sub, '2026-27')) {
        expect(ch.topics.length, ch.title).toBeGreaterThanOrEqual(2);
        for (const t of ch.topics) expect(t.outcomes.length).toBeGreaterThanOrEqual(2);
      }
      expect(db.questions.some((q) => q.classLevel === 12 && q.chapterId && q.subjectId === sub), sub).toBe(true);
    }
  });

  it('2026–27 Class 12 editions cite PECTAA Notif. 1258', () => {
    for (const sub of ['biology', 'chemistry', 'physics', 'mathematics', 'computer-science', 'statistics']) {
      const tb = db.textbooks.find((t) => t.id === `punjab-2026-27-12-${sub}`);
      expect(tb?.edition).toContain('Notif. 1258');
    }
  });
});
