/* Provider-independent AI layer (PRD §7.3–7.4, §8.2, §18).
 *
 * Knowledge sources retrieved together (the tutor now "knows" the whole syllabus):
 *  1. Core + uploaded definitions stored in the DB (Admin can train more in).
 *  2. Expanded hand-authored definitions + per-subject formula cards (knowledge.ts).
 *  3. Auto topic guides for EVERY topic in every textbook (knowledge.ts).
 *  4. The approved question bank.
 * Plus a test-creation intent: asking for a test/paper/quiz returns real questions
 * generated from the chosen chapter's topics (see genquestions.ts).
 *
 * Providers: LocalKnowledgeProvider (offline, default in demo) and CloudProvider via
 * the FastAPI backend (keys server-side only). Routing per PRD §7.4.
 */
import type { Chapter, DB, Lang, SubjectId } from './types';
import { subjectName } from './curriculum';
import { allDefinitions, buildTopicGuides, formulaCards } from './knowledge';
import { makeGeneratedForChapter } from './genquestions';

export interface TutorContext {
  classLevel?: number;
  subjectId?: SubjectId;
  chapterTitle?: string;
  language: Lang;
  curriculumSession?: string;
}
export interface TutorResult {
  text: string;
  sources: string[];
  confidence: number;
  provider: string;
  route: 'local' | 'cloud' | 'local-fallback';
  note?: string;
}

const STOP = new Set(('the a an is are was were be been being what thu why how when where who which can could explain define describe give tell me please and or of to in on for with as at by from that this these those it its do does did will would should chapter topic class test make create generate quiz paper mcqs questions question from bana').split(' '));

const SYN: Record<string, string[]> = {
  force: ['newton', 'f=ma', 'acceleration', 'dynamics'],
  momentum: ['p=mv', 'mv', 'mass velocity'],
  energy: ['kinetic', 'potential', 'joule', 'work'],
  acid: ['h+', 'ph', 'litmus'],
  bond: ['sharing', 'transfer', 'covalent', 'ionic'],
  cell: ['organelles', 'nucleus', 'mitochondria'],
  enzyme: ['catalyst', 'active site', 'substrate'],
  mitosis: ['division', 'identical', 'chromosomes'],
  dna: ['double helix', 'genes', 'bases'],
  derivative: ['differentiation', 'rate', 'dy/dx'],
  integral: ['integration', 'antiderivative', 'area'],
  probability: ['chance', 'likelihood', 'outcomes'],
  mean: ['average', 'sum'],
  algorithm: ['steps', 'program', 'pseudocode'],
  binary: ['base 2', 'bits', '1101'],
  equilibrium: ['kc', 'le chatelier', 'shifts'],
  mole: ['avogadro', '6.022', 'molar'],
  transistor: ['semiconductor', 'amplifier', 'base collector emitter'],
  transformer: ['induction', 'primary secondary coil'],
  diode: ['pn junction', 'rectifier', 'semiconductor'],
  loop: ['iteration', 'for while'],
  chromosome: ['dna', '46', '23 pairs'],
};

function tokens(q: string): string[] {
  return q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
}
function overlap(a: string, b: string): number {
  const bt = tokens(b);
  const set = new Set(bt);
  let score = 0;
  for (const t of tokens(a)) {
    if (set.has(t)) score += 2;
    for (const s of SYN[t] ?? []) if (b.toLowerCase().includes(s)) score += 1;
  }
  return score;
}

export interface RetrievedChunk { kind: string; title: string; body: string; score: number; chapter?: string; titleHit?: boolean }

/** A chunk "names" the concept only if ALL significant words of its term appear in the query
 *  (prevents generic words like "first" or "law" alone from triggering false confidence). */
function termHit(term: string, query: string): boolean {
  const words = term.toLowerCase().split(/[\s()'’]+/).filter((w) => w.length >= 3);
  const q = query.toLowerCase();
  return words.length > 0 && words.every((w) => q.includes(w));
}

export function retrieve(db: DB, query: string, ctx: TutorContext): RetrievedChunk[] {
  const chunks: RetrievedChunk[] = [];
  // 1) definitions (core + expanded + admin-trained uploads / materialised guides)
  for (const d of allDefinitions(db)) {
    let s = overlap(query, `${d.term} ${d.definition} ${d.example ?? ''} ${d.chapterTitle}`);
    const titleHit = termHit(d.term, query);
    if (titleHit) s += 6;
    if (ctx.subjectId && d.subjectId === ctx.subjectId) s += 1;
    if (s > 0) chunks.push({ kind: d.source === 'upload' ? 'Trained material' : 'Definition', title: d.term, body: d.definition + (d.example ? ` Example: ${d.example}` : ''), score: s, chapter: d.chapterTitle, titleHit });
  }
  // 2) formula cards
  for (const f of formulaCards(ctx.subjectId)) {
    let s = overlap(query, `${f.term} ${f.statement} ${f.problem ?? ''} ${f.chapter}`);
    const titleHit = termHit(f.term, query);
    if (titleHit) s += 6;
    if (s > 0) chunks.push({ kind: 'Formula', title: f.term, body: f.statement + (f.problem ? ` Worked example: ${f.problem} → ${f.problemAnswer}` : ''), score: s, chapter: f.chapter, titleHit });
  }
  // 3) topic guides — every topic in the books
  for (const g of buildTopicGuides(db)) {
    if (ctx.curriculumSession && g.session !== ctx.curriculumSession) continue;
    if (ctx.classLevel && g.classLevel !== ctx.classLevel) continue;
    if (ctx.subjectId && g.subjectId !== ctx.subjectId) continue;
    let s = overlap(query, `${g.term} ${g.chapterTitle} ${g.body}`);
    const titleHit = termHit(g.term, query);
    if (g.term.toLowerCase() === query.toLowerCase().trim()) s += 12;
    else if (titleHit) s += 8;
    if (s > 0) chunks.push({ kind: 'Topic guide', title: g.term, body: g.body, score: s, chapter: g.chapterTitle, titleHit });
  }
  // 4) chapters + question bank
  for (const ch of db.chapters) {
    const tb = db.textbooks.find((t) => t.id === ch.textbookId);
    if (ctx.curriculumSession && tb?.session !== ctx.curriculumSession) continue;
    if (ctx.classLevel && tb?.classLevel !== ctx.classLevel) continue;
    if (ctx.subjectId && tb?.subjectId !== ctx.subjectId) continue;
    const topics = ch.topics.map((t) => t.title).join(', ');
    const s = overlap(query, `${ch.title} ${topics}`);
    if (s >= 4) chunks.push({ kind: 'Chapter', title: ch.title, body: `Topics: ${topics}. Learning outcomes: ${ch.topics[0]?.outcomes.join(' ') ?? ''}`, score: s, chapter: ch.title });
  }
  for (const q of db.questions) {
    if (ctx.subjectId && q.subjectId !== ctx.subjectId) continue;
    const s = overlap(query, `${q.text} ${q.answer} ${q.explanation}`);
    if (s >= 4) chunks.push({ kind: 'Question bank', title: q.text.slice(0, 70) + '…', body: `Answer: ${q.answer}. ${q.explanation}`, score: s, chapter: q.chapterTitle });
  }
  return chunks.sort((a, b) => b.score - a.score).slice(0, 4);
}

const LANG_LEAD: Record<Lang, { intro: string; steps: string; recall: string; unsure: string }> = {
  en: {
    intro: 'Here is a curriculum-aligned explanation',
    steps: 'Step by step',
    recall: 'Quick check — try to recall the key idea before moving on.',
    unsure: 'I could not find a confident match in your selected textbook material, so I will not guess a textbook reference. Try asking about a specific term (for example “momentum”, “covalent bond”, or “photosynthesis”), name a chapter, or check the chapter notes in Learn.',
  },
  roman: {
    intro: 'Ye raha curriculum ke mutabiq asaan jawab',
    steps: 'Step by step samjhen',
    recall: 'Quick check — pehle khud key idea yaad karne ki koshish karen.',
    unsure: 'Mujhe selected textbook material me confident match nahi mila, is liye mai textbook ka hawala andazay se nahi dunga. Koi specific term poochhen (misal “momentum”, “covalent bond”, “photosynthesis”), kisi chapter ka naam len, ya Learn me chapter notes dekhen.',
  },
  ur: {
    intro: 'یہ رہا نصاب کے مطابق آسان جواب',
    steps: 'مرحلہ وار سمجھیں',
    recall: 'جلدی جانچ — آگے بڑھنے سے پہلے بنیادی نکتہ خود یاد کرنے کی کوشش کریں۔',
    unsure: 'منتخب نصابی مواد میں confident match نہیں ملا، اس لیے textbook کا حوالہ قیاس سے نہیں دیا جائے گا۔ کسی مخصوص اصطلاح کے بارے میں پوچھیں، کسی chapter کا نام لیں، یا Learn میں chapter notes دیکھیں۔',
  },
};

function localAnswer(query: string, chunks: RetrievedChunk[], ctx: TutorContext): TutorResult {
  const lead = LANG_LEAD[ctx.language];
  const top = chunks[0];
  // Confident only when the query actually names the concept (title hit) or matches very strongly.
  const confident = top && top.score >= 4 && (top.titleHit || top.score >= 16);
  const sources = chunks.slice(0, 3).map((c) => `${c.kind}: ${c.title}${c.chapter ? ` — ${c.chapter}` : ''}`);
  if (!confident) {
    return { text: `${lead.unsure}\n\nYou asked: “${query}”${ctx.subjectId ? ` (context: ${subjectName(ctx.subjectId)}${ctx.classLevel ? `, Class ${ctx.classLevel}` : ''})` : ''}.`, sources, confidence: 0.25, provider: 'Local Knowledge Engine', route: 'local', note: 'Low-confidence retrieval — uncertainty stated honestly per PRD §1.3/§8.2.' };
  }
  const lines: string[] = [`**${lead.intro}**${ctx.chapterTitle ? ` (Chapter: ${ctx.chapterTitle})` : ''}:`];
  chunks.slice(0, 3).forEach((c, i) => {
    lines.push(`\n**${lead.steps} ${i + 1} — ${c.title}**\n${c.body}`);
  });
  if (ctx.subjectId === 'physics' || ctx.subjectId === 'mathematics' || ctx.subjectId === 'chemistry') {
    lines.push(`\n*Board tip:* write the formula first, substitute values with units, then state the answer with its unit — examiners award method marks step by step.`);
  }
  lines.push(`\n${lead.recall}`);
  const conf = Math.min(0.95, 0.55 + top.score * 0.04);
  return { text: lines.join('\n'), sources, confidence: Math.round(conf * 100) / 100, provider: 'Local Knowledge Engine', route: 'local' };
}

export function routeFor(query: string, ctx: TutorContext, online: boolean): 'local' | 'cloud' {
  void ctx;
  const complex = /prove|derive|compare|evaluate|explain why|essay|long question/i.test(query) || query.length > 140;
  if (!online) return 'local';
  return complex ? 'cloud' : 'local';
}

const TEST_INTENT = /\b(test|quiz|paper|past paper|mcqs?|mock)\b/i;
export function wantsTest(query: string): boolean {
  return TEST_INTENT.test(query) && /\b(create|make|generat\w*|prepare|bana\w*|chahiye|do|give)\b/i.test(query);
}

function pickChapterForTest(db: DB, query: string, ctx: TutorContext): { chapterTitle: string; classLevel: number; subjectId: SubjectId } | null {
  const subjectId = ctx.subjectId ?? 'physics';
  const tb = db.textbooks.find((t) => t.subjectId === subjectId && (!ctx.classLevel || t.classLevel === ctx.classLevel) && (!ctx.curriculumSession || t.session === ctx.curriculumSession)) ?? db.textbooks.find((t) => t.subjectId === subjectId && (!ctx.classLevel || t.classLevel === ctx.classLevel));
  const classLevel = tb?.classLevel ?? ctx.classLevel ?? 11;
  const chs = db.chapters.filter((c) => c.textbookId === tb?.id);
  if (!chs.length) return null;
  if (ctx.chapterTitle) {
    const hit = chs.find((c) => c.title === ctx.chapterTitle);
    if (hit) return { chapterTitle: hit.title, classLevel, subjectId };
  }
  let best = chs[0]; let bestScore = -1;
  for (const ch of chs) {
    const s = overlap(query, `${ch.title} ${ch.topics.map((t) => t.title).join(' ')}`);
    if (s > bestScore) { bestScore = s; best = ch; }
  }
  // No chapter named in the query → default to the richest chapter and say so in the answer.
  if (bestScore <= 0) best = [...chs].sort((a, b) => b.topics.length - a.topics.length)[0];
  return { chapterTitle: best.title, classLevel, subjectId };
}

function testAnswer(db: DB, query: string, ctx: TutorContext): TutorResult | null {
  if (!wantsTest(query)) return null;
  const picked = pickChapterForTest(db, query, ctx);
  if (!picked) return null;
  const qs = makeGeneratedForChapter(db, picked.classLevel, picked.subjectId, picked.chapterTitle, { mcq: 4, short: 1, numerical: 1, conceptual: 1, long: 0 });
  if (!qs.length) return null;
  const lines: string[] = [
    `**Test created from “${picked.chapterTitle}” — ${subjectName(picked.subjectId)}, Class ${picked.classLevel}**`,
    `I built this from the chapter's topics and formula cards${ctx.classLevel && picked.classLevel !== ctx.classLevel ? '' : ''}. Try each question yourself first — answers are at the end. For a full timed test with scoring, open Practice Lab${''}.`,
  ];
  qs.forEach((q, i) => {
    lines.push(`\n**Q${i + 1} (${q.type}, ${q.marks} mark${q.marks !== 1 ? 's' : ''})** ${q.text}`);
    if (q.options) q.options.forEach((o, oi) => lines.push(`${String.fromCharCode(65 + oi)}. ${o}`));
  });
  lines.push(`\n— — —\n**Answer key**`);
  qs.forEach((q, i) => lines.push(`Q${i + 1}: ${q.answer} — ${q.explanation}`));
  lines.push(`\nWant a different chapter? Name it, e.g. “Create a test from Force and Momentum”. Teachers can build, edit and export full papers in Zekâ Teach → Paper Generator.`);
  return {
    text: lines.join('\n'),
    sources: [`Chapter: ${picked.chapterTitle}`, `Topic guide + formula cards (${subjectName(picked.subjectId)} Class ${picked.classLevel})`],
    confidence: 0.85, provider: 'Local Knowledge Engine', route: 'local',
    note: 'Questions generated from chapter topics; a teacher reviews before official use.',
  };
}

/** Main tutor entry point. Tries the cloud backend when configured & online; always falls back locally. */
export async function askTutor(db: DB, query: string, ctx: TutorContext, online: boolean): Promise<TutorResult> {
  const test = testAnswer(db, query, ctx);
  if (test) return test;
  const route = routeFor(query, ctx, online);
  const apiUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL;
  if (route === 'cloud' && online && apiUrl) {
    try {
      const res = await fetch(`${apiUrl}/api/tutor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query, context: ctx }),
      });
      if (res.ok) {
        const data = (await res.json()) as TutorResult;
        return { ...data, route: 'cloud' };
      }
    } catch { /* fall through to local */ }
  }
  const chunks = retrieve(db, query, ctx);
  const local = localAnswer(query, chunks, ctx);
  if (route === 'cloud' && online) {
    return { ...local, route: 'local-fallback', note: 'Cloud route requested, but no backend is configured in this demo deployment (set VITE_API_URL) — answered locally from the curriculum knowledge base.' };
  }
  if (!online) return { ...local, note: local.note ?? 'Offline: answered by the on-device knowledge engine. Wording may differ from the cloud model; content scope is the same (PRD §7.4).' };
  return local;
}

/** Chapter notes generator used by Learn views — assembled from topics + definitions (no invented references). */
export function chapterNotes(db: DB, chapter: Chapter): { topic: string; body: string; defs: string[] }[] {
  const guides = buildTopicGuides(db);
  const chTb = db.textbooks.find((t) => t.id === chapter.textbookId);
  return chapter.topics.map((t) => {
    const defs = allDefinitions(db).filter((d) => d.chapterTitle === chapter.title || overlap(t.title, `${d.term} ${d.definition}`) >= 4);
    const guide = guides.find((g) => g.term === t.title && g.chapterTitle === chapter.title && (!chTb || g.session === chTb.session));
    const body = defs.length
      ? defs.map((d) => `**${d.term}** (${d.urdu}) — ${d.definition}`).join('\n\n')
      : (guide?.body ?? `Study "${t.title}" through its learning outcomes below, then attempt the practice questions for this chapter. Key idea: ${t.outcomes[0] ?? ''}`);
    return { topic: t.title, body, defs: defs.map((d) => d.term) };
  });
}

export const SUGGESTED_PROMPTS = [
  'Explain Newton’s second law with an example',
  'Create a test from the current chapter',
  'Create a test from Force and Momentum',
  'What is a covalent bond? How is it different from an ionic bond?',
  'Explain photosynthesis step by step',
  'How do I solve x² − 5x + 6 = 0?',
  'Explain transistors and diodes',
  'What does binary 1101 mean in decimal?',
];
