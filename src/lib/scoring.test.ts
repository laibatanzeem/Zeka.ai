import { describe, expect, it } from 'vitest';
import { evaluateTypedAnswer, rubricCoverage, scoreObjective } from './scoring';

describe('typed-answer evaluation (PRD §5.5)', () => {
  const rubric = ['hydrogen bonding', 'open lattice', 'less dense', 'floats'];
  const ref = 'In ice, hydrogen bonding forms an open lattice, making ice less dense than water, so it floats.';

  it('awards full credit for conceptually correct alternative wording', () => {
    const r = evaluateTypedAnswer('Ice floats because it is less dense than water. Its hydrogen bonds arrange in a loose open structure.', ref, rubric, 3);
    expect(r.score).toBeGreaterThanOrEqual(2);
    expect(r.coverage).toBeGreaterThanOrEqual(0.5);
  });

  it('awards partial credit rather than zero for partly correct answers', () => {
    const r = evaluateTypedAnswer('Ice is less dense than water so it floats.', ref, rubric, 4);
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThan(4);
    expect(r.missing.length).toBeGreaterThan(0);
  });

  it('gives zero with honest feedback for an empty answer', () => {
    const r = evaluateTypedAnswer('  ', ref, rubric, 3);
    expect(r.score).toBe(0);
    expect(r.feedback).toMatch(/no answer/i);
  });

  it('does not mark wrong answers correct', () => {
    const r = evaluateTypedAnswer('Ice sinks because it is heavier than water.', ref, rubric, 3);
    expect(r.coverage).toBeLessThan(0.5);
  });

  it('rubricCoverage is synonym-aware', () => {
    const c = rubricCoverage('The induced electromotive force depends on how fast flux changes', ['induced emf']);
    expect(c.matched.length).toBe(1);
  });
});

describe('objective scoring', () => {
  it('is case-insensitive and trims whitespace', () => {
    expect(scoreObjective('  10 N ', '10 n')).toBe(true);
    expect(scoreObjective('9 J', '10 N')).toBe(false);
  });
});
