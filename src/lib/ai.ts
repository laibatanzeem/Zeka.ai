/* Provider-independent AI layer (PRD §7.3–7.4, §8.2, §18).
 *
 * Providers:
 *  - LocalKnowledgeProvider: on-device retrieval over the curriculum knowledge base
 *    (works offline; the production build swaps in an on-device llama.cpp/LiteRT-LM
 *    model behind this same interface).
 *  - CloudProvider: calls the FastAPI backend (backend/main.py) which holds API keys
 *    server-side. Keys are NEVER in frontend code (PRD §18).
 *
 * Routing (PRD §7.4): offline-compatible → local; online+complex → capable cloud;
 * online+simple → efficient cloud or local; offline+unsupported → explain + alternative.
 */
import type { Chapter, DB, Lang, SubjectId } from './types';
import { subjectName } from './curriculum';

export interface TutorContext {
  classLevel?: number;
  subjectId?: SubjectId;
  chapterTitle?: string;
  language: Lang;
}
export interface TutorResult {
  text: string;
  sources: string[];
  confidence: number;
  provider: string;
  route: 'local' | 'cloud' | 'local-fallback';
  note?: string;
}

const STOP = new Set(('the a an is are was were be been being what why how when where who which can could explain define describe give tell me please and or of to in on for with as at by from that this these those it its do does did will would should i you we he she they my our your their please urdu roman english').split(' '));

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

export interface RetrievedChunk { kind: string; title: string; body: string; score: number; chapter?: string }

export function retrieve(db: DB, query: string, ctx: TutorContext): RetrievedChunk[] {
  const chunks: RetrievedChunk[] = [];
  for (const d of db.definitions) {
    let s = overlap(query, `${d.term} ${d.definition} ${d.example ?? ''} ${d.chapterTitle}`);
    if (d.term.toLowerCase().split(/[\s()]+/).some((w) => w.length > 3 && query.toLowerCase().includes(w))) s += 6;
    if (ctx.subjectId && d.subjectId === ctx.subjectId) s += 1;
    if (s > 0) chunks.push({ kind: 'Definition', title: d.term, body: d.definition + (d.example ? ` Example: ${d.example}` : ''), score: s, chapter: d.chapterTitle });
  }
  for (const ch of db.chapters) {
    const tb = db.textbooks.find((t) => t.id === ch.textbookId);
    if (ctx.classLevel && tb?.classLevel !== ctx.classLevel) continue;
    if (ctx.subjectId && tb?.subjectId !== ctx.subjectId) continue;
    const topics = ch.topics.map((t) => t.title).join(', ');
    const s = overlap(query, `${ch.title} ${topics}`);
    if (s > 0) chunks.push({ kind: 'Chapter', title: ch.title, body: `Topics: ${topics}. Learning outcomes: ${ch.topics[0]?.outcomes.join(' ') ?? ''}`, score: s, chapter: ch.title });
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
    unsure: 'I could not find a confident match in your selected textbook material, so I will not guess a textbook reference. Try asking about a specific term (for example “momentum”, “covalent bond”, or “photosynthesis”), or check the chapter notes in Learn.',
  },
  roman: {
    intro: 'Ye raha curriculum ke mutabiq asaan jawab',
    steps: 'Step by step samjhen',
    recall: 'Quick check — pehle khud key idea yaad karne ki koshish karen.',
    unsure: 'Mujhe selected textbook material me confident match nahi mila, is liye mai textbook ka hawala andazay se nahi dunga. Koi specific term poochhen (misal “momentum”, “covalent bond”, “photosynthesis”), ya Learn me chapter notes dekhen.',
  },
  ur: {
    intro: 'یہ رہا نصاب کے مطابق آسان جواب',
    steps: 'مرحلہ وار سمجھیں',
    recall: 'جلدی جانچ — آگے بڑھنے سے پہلے بنیادی نکتہ خود یاد کرنے کی کوشش کریں۔',
    unsure: 'منتخب نصابی مواد میں confident match نہیں ملا، اس لیے textbook کا حوالہ قیاس سے نہیں دیا جائے گا۔ کسی مخصوص اصطلاح کے بارے میں پوچھیں، یا Learn میں chapter notes دیکھیں۔',
  },
};

function localAnswer(query: string, chunks: RetrievedChunk[], ctx: TutorContext): TutorResult {
  const lead = LANG_LEAD[ctx.language];
  const top = chunks[0];
  const confident = top && top.score >= 4;
  const sources = chunks.slice(0, 3).map((c) => `${c.kind}: ${c.title}${c.chapter ? ` — ${c.chapter}` : ''}`);
  if (!confident) {
    return { text: `${lead.unsure}\n\nYou asked: “${query}”${ctx.subjectId ? ` (context: ${subjectName(ctx.subjectId)}${ctx.classLevel ? `, Class ${ctx.classLevel}` : ''})` : ''}.`, sources, confidence: 0.25, provider: 'Local Knowledge Engine', route: 'local', note: 'Low-confidence retrieval — uncertainty stated honestly per PRD §1.3/§8.2.' };
  }
  const lines: string[] = [`**${lead.intro}**${ctx.chapterTitle ? ` (Chapter: ${ctx.chapterTitle})` : ''}:`];
  chunks.slice(0, 3).forEach((c, i) => {
    lines.push(`\n**${lead.steps} ${i + 1} — ${c.title}**\n${c.body}`);
  });
  // Worked-example nudge for numerical subjects
  if (ctx.subjectId === 'physics' || ctx.subjectId === 'mathematics' || ctx.subjectId === 'chemistry') {
    lines.push(`\n*Board tip:* write the formula first, substitute values with units, then state the answer with its unit — examiners award method marks step by step.`);
  }
  lines.push(`\n${lead.recall}`);
  const conf = Math.min(0.95, 0.55 + top.score * 0.04);
  return { text: lines.join('\n'), sources, confidence: Math.round(conf * 100) / 100, provider: 'Local Knowledge Engine', route: 'local' };
}

export function routeFor(query: string, ctx: TutorContext, online: boolean): 'local' | 'cloud' {
  const complex = /prove|derive|compare|evaluate|explain why|essay|long question/i.test(query) || query.length > 140;
  if (!online) return 'local';
  return complex ? 'cloud' : 'local';
}

/** Main tutor entry point. Tries the cloud backend when configured & online; always falls back locally. */
export async function askTutor(db: DB, query: string, ctx: TutorContext, online: boolean): Promise<TutorResult> {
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
  return chapter.topics.map((t) => {
    const defs = db.definitions.filter((d) => d.chapterTitle === chapter.title || overlap(t.title, `${d.term} ${d.definition}`) >= 4);
    const body = defs.length
      ? defs.map((d) => `**${d.term}** (${d.urdu}) — ${d.definition}`).join('\n\n')
      : `Study "${t.title}" through its learning outcomes below, then attempt the practice questions for this chapter. Key idea: ${t.outcomes[0] ?? ''}`;
    return { topic: t.title, body, defs: defs.map((d) => d.term) };
  });
}

export const SUGGESTED_PROMPTS = [
  'Explain Newton’s second law with an example',
  'What is a covalent bond? How is it different from an ionic bond?',
  'Explain photosynthesis step by step',
  'How do I solve x² − 5x + 6 = 0?',
  'What is probability? Give a board-style example',
  'Explain enzymes and factors that affect them',
  'What does binary 1101 mean in decimal?',
];
