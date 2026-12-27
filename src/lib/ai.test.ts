import { describe, expect, it } from 'vitest';
import { askTutor, retrieve, routeFor } from './ai';
import { seedDB } from './store';

describe('AI tutor — retrieval grounding (PRD §8.2)', () => {
  const db = seedDB();
  const ctx = { classLevel: 11, subjectId: 'physics' as const, language: 'en' as const };

  it('retrieves relevant definitions for a physics question', () => {
    const chunks = retrieve(db, "Explain Newton's second law with an example", ctx);
    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks[0].title.toLowerCase()).toContain('newton');
  });

  it('answers with sources and reasonable confidence when grounded', async () => {
    const res = await askTutor(db, 'What is a covalent bond?', { classLevel: 9, subjectId: 'chemistry', language: 'en' }, true);
    expect(res.sources.length).toBeGreaterThan(0);
    expect(res.confidence).toBeGreaterThan(0.4);
    expect(res.text.toLowerCase()).toContain('sharing');
  });

  it('honestly admits uncertainty instead of inventing a reference', async () => {
    const res = await askTutor(db, 'What did the first caliph of Atlantis say about quantum bananas?', ctx, true);
    expect(res.confidence).toBeLessThan(0.5);
    expect(res.text.toLowerCase()).toMatch(/could not find|will not guess|try asking/);
  });

  it('supports Roman Urdu and Urdu responses', async () => {
    const roman = await askTutor(db, 'What is momentum?', { ...ctx, language: 'roman' }, true);
    expect(roman.text).toMatch(/Ye raha|subject|Momentum|momentum/i);
    const urdu = await askTutor(db, 'What is momentum?', { ...ctx, language: 'ur' }, true);
    expect(urdu.text.length).toBeGreaterThan(20);
  });

  it('works fully offline through the local provider', async () => {
    const res = await askTutor(db, 'Explain enzymes', { classLevel: 9, subjectId: 'biology', language: 'en' }, false);
    expect(res.provider).toMatch(/Local/);
    expect(res.route).toBe('local');
  });
});

describe('model routing (PRD §7.4)', () => {
  const ctx = { language: 'en' as const };
  it('routes offline to local', () => {
    expect(routeFor('anything at all', ctx, false)).toBe('local');
  });
  it('routes complex online questions to cloud', () => {
    expect(routeFor('Prove that sin²θ + cos²θ = 1 and compare with the alternative approach in detail', ctx, true)).toBe('cloud');
  });
  it('routes simple online questions locally', () => {
    expect(routeFor('What is momentum?', ctx, true)).toBe('local');
  });
});
