/* Typed-answer evaluation (PRD §5.5): rubric-concept matching with partial credit.
   Deliberately wording-tolerant — synonyms and concept stems count, exact-string
   mismatch alone never marks an answer wrong. Teacher override always wins (§6.3). */

const SYNONYMS: Record<string, string[]> = {
  'rate of change': ['how fast', 'speed at which', 'rate at which'],
  'less dense': ['lower density', 'density is less', 'lighter'],
  'induced emf': ['induced electromotive force', 'an emf is induced', 'emf is induced', 'induced voltage'],
  'hydrogen bonding': ['hydrogen bonds', 'h-bonding', 'h bonds'],
  'population': ['entire set', 'whole group'],
  'sample': ['subset'],
  'powerhouse': ['makes ATP', 'produces ATP', 'energy'],
};

function normalise(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Fraction of rubric concepts present in the student's answer (0–1), synonym-aware. */
export function rubricCoverage(answer: string, rubric: string[]): { coverage: number; matched: string[]; missing: string[] } {
  const text = normalise(answer);
  const words = new Set(text.split(' '));
  const matched: string[] = [];
  const missing: string[] = [];
  for (const conceptRaw of rubric) {
    const concept = normalise(conceptRaw);
    const alternatives = [concept, ...(SYNONYMS[concept] ?? [])];
    // also allow single-stem matching for short concepts
    const hit = alternatives.some((alt) => {
      if (text.includes(alt)) return true;
      const stems = alt.split(' ').filter((w) => w.length > 3);
      return stems.length > 0 && stems.filter((w) => words.has(w)).length >= Math.ceil(stems.length * 0.6);
    });
    (hit ? matched : missing).push(conceptRaw);
  }
  const coverage = rubric.length === 0 ? 0 : matched.length / rubric.length;
  return { coverage, matched, missing };
}

export interface EvalResult {
  score: number; // in marks
  coverage: number;
  confidence: number; // 0-1 certainty of the automatic score
  feedback: string;
  matched: string[];
  missing: string[];
}

/** Score a typed answer against a reference + rubric, with honest confidence (PRD §5.5, §6.3). */
export function evaluateTypedAnswer(answer: string, reference: string, rubric: string[], maxMarks: number): EvalResult {
  const trimmed = answer.trim();
  if (trimmed.length < 3) {
    return { score: 0, coverage: 0, confidence: 0.95, feedback: 'No answer was given, so no marks can be awarded yet. Encourage the student to attempt the question.', matched: [], missing: rubric };
  }
  const { coverage, matched, missing } = rubricCoverage(trimmed, rubric);
  let score = Math.round(coverage * maxMarks * 2) / 2; // half-mark granularity
  // Very short answers that mention only keywords get capped confidence, not silently failed.
  const lengthFactor = Math.min(1, trimmed.split(/\s+/).length / 18);
  const confidence = Math.max(0.35, Math.min(0.92, 0.45 + coverage * 0.5)) * (0.7 + 0.3 * lengthFactor);
  const pct = Math.round(coverage * 100);
  const feedback =
    coverage >= 0.8
      ? `Strong answer — it covers ${pct}% of the key concepts (${matched.join('; ')}). ${missing.length ? 'Minor gap: ' + missing.join('; ') + '.' : 'Full concept coverage.'}`
      : coverage >= 0.45
        ? `Partly correct — ${matched.length ? 'covers: ' + matched.join('; ') + '.' : 'mentions a relevant idea but misses the core concepts.'} Missing: ${missing.join('; ') || '—'}. Award partial credit; a teacher should confirm borderline wording.`
        : `Weak or off-rubric answer. It does not yet show the key concepts (${missing.join('; ')}). Reference point: ${reference}`;
  return { score, coverage, confidence: Math.round(confidence * 100) / 100, feedback, matched, missing };
}

/** MCQ / objective autoscoring. */
export function scoreObjective(given: string, answer: string): boolean {
  return given.trim().toLowerCase() === answer.trim().toLowerCase();
}
