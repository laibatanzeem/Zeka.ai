/* Scan & Learn engine (PRD §4.4 Study Assistant, §8.3 content ingestion).
 *
 * A student photographs or uploads a syllabus page / textbook topic and Zekâ:
 *  1. extracts the text (OCR in-browser via tesseract.js for photos; pdf.js for PDFs;
 *     raw text for .txt/.md) — images never leave the device,
 *  2. breaks the lesson down into teachable parts (overview, key terms, steps, glossary),
 *  3. generates questions of every board type from the material (cloze MCQs built from
 *     the document's own key terms, definition MCQs, short/conceptual/long explanations,
 *     formula-based numericals when formulas are detected),
 *  4. trains the tutor on the chunked text (saved as `source:'upload'` knowledge).
 *
 * Uploaded material is private to this workspace: not published, not used to train
 * external models (PRD §4.4/§14). Book PDFs should come from official sources —
 * PECTAA (pectaa.punjab.gov.pk) / Punjab Textbook Board (ptb.punjab.gov.pk). */
import type { DB, Question, QuestionType, SubjectId } from './types';
import { uid } from './store';

/* ---------------- pure text analysis (unit-tested) ---------------- */

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);
}

export function chunkText(text: string, maxLen = 900): string[] {
  const paras = text.split(/\n{2,}/).map((s) => s.trim()).filter((s) => s.length > 30);
  const chunks: string[] = [];
  let cur = '';
  for (const p of paras) {
    if ((cur + '\n\n' + p).length > maxLen && cur) { chunks.push(cur); cur = p; }
    else cur = cur ? cur + '\n\n' + p : p;
  }
  if (cur) chunks.push(cur);
  return chunks.length ? chunks : [text.slice(0, maxLen)];
}

const STOPWORDS = new Set(('the a an is are was were be been being and or of to in on for with as at by from that this these those it its he she they we you i his her their our your my him them then than so such into about between through during before after under over out up down who whom whose which when where while because since although however this that with from have has had will would can could should may might must shall do does did done make makes made take takes taken give gives given more most other some any only also very just like well back even still already always often').split(' '));

export interface KeyTerm { term: string; count: number; definition?: string }

export function extractKeyTerms(text: string, max = 14): KeyTerm[] {
  const sentences = splitSentences(text);
  const freq = new Map<string, number>();
  const words = text.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w.length >= 4 && !STOPWORDS.has(w) && !/^\d+$/.test(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
    // two-word terms (capitalised in original is handled by definition finder below)
    const w2 = words[i + 1];
    if (w2 && w.length >= 3 && w2.length >= 3 && !STOPWORDS.has(w) && !STOPWORDS.has(w2)) {
      const bigram = `${w} ${w2}`;
      freq.set(bigram, (freq.get(bigram) ?? 0) + 0.7);
    }
  }
  // definitions: "X is/means/refers to ..." patterns, original casing via sentence scan
  const defs = new Map<string, string>();
  for (const s of sentences) {
    const m = s.match(/^([A-Z][A-Za-z'’ -]{2,60}?)\s+(is|means|refers to|is defined as)\s+(.{20,220})$/);
    if (m) defs.set(m[1].trim().toLowerCase(), `${m[1].trim()} — ${m[3].trim()}`);
  }
  const ranked = [...freq.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([term, count]) => ({ term, count: Math.round(count), definition: defs.get(term) }));
  // always surface detected definitions even if rare
  for (const [term, definition] of defs) {
    if (!ranked.some((r) => r.term === term)) ranked.push({ term, count: 1, definition });
  }
  return ranked.slice(0, Math.max(max, 4));
}

export interface LessonPart {
  heading: string;
  body: string;
  keyTerms: string[];
  examPoints: string[];
}

export interface LessonBreakdown {
  title: string;
  overview: string;
  parts: LessonPart[];
  glossary: { term: string; definition: string }[];
  formulas: string[];
  studyPlan: string[];
}

const EXAM_HINTS = /important|note that|remember|theorem|law|principle|formula|defined|exam|must|key point|conclusion|therefore/i;

export function breakDownLesson(text: string, fallbackTitle: string): LessonBreakdown {
  const sentences = splitSentences(text);
  const terms = extractKeyTerms(text);
  const titleMatch = text.match(/^#+\s*(.+)$/m) ?? text.match(/^([A-Z][^\n]{8,80})$/m);
  const title = (titleMatch?.[1]?.trim().slice(0, 90)) || fallbackTitle || 'Uploaded lesson';

  // split by headings, else by paragraphs, else sentence groups
  const sections: { heading: string; body: string }[] = [];
  const headingParts = text.split(/\n(?=#{1,3}\s)/).filter((s) => s.trim().length > 40);
  if (headingParts.length > 1) {
    headingParts.forEach((part, i) => {
      const lines = part.split('\n');
      const headLine = lines[0].replace(/^#+\s*/, '').trim();
      sections.push({ heading: headLine || `${title} — part ${i + 1}`, body: part.trim() });
    });
  } else {
    const paras = text.split(/\n{2,}/).map((s) => s.trim()).filter((s) => s.length > 40);
    if (paras.length >= 2) {
      paras.forEach((p, i) => {
        const firstLine = p.split('\n')[0].replace(/^#+\s*/, '').trim();
        const heading = i === 0 ? title : (firstLine.length <= 70 && !firstLine.includes('.') ? firstLine : `${title} — part ${i + 1}`);
        sections.push({ heading: heading.slice(0, 100), body: p });
      });
    } else {
      chunkText(text, 700).forEach((chunk, i) => sections.push({ heading: `${title} — part ${i + 1}`, body: chunk }));
    }
  }

  const parts: LessonPart[] = sections.map((sec) => {
    const sents = splitSentences(sec.body);
    const localTerms = extractKeyTerms(sec.body, 6).map((t) => t.term);
    return {
      heading: sec.heading.slice(0, 100),
      body: sec.body.slice(0, 1600),
      keyTerms: localTerms,
      examPoints: sents.filter((s) => EXAM_HINTS.test(s)).slice(0, 3),
    };
  });

  const formulas = sentences.filter((s) => /[=×·÷²³√]/.test(s) && s.length < 160).slice(0, 6);
  const glossary = terms.filter((t) => t.definition).map((t) => ({ term: t.term, definition: t.definition as string }));
  const overview = sentences.slice(0, 3).join(' ') || `This uploaded material covers ${title}. Read it part by part below — Zekâ will teach each part and check you with questions.`;

  return {
    title,
    overview,
    parts: parts.length ? parts : [{ heading: title, body: text.slice(0, 1600), keyTerms: terms.map((t) => t.term).slice(0, 6), examPoints: [] }],
    glossary,
    formulas,
    studyPlan: [
      `Read the overview, then study each part once without looking at the answers.`,
      `For every part: say the key terms aloud and write one example of your own.`,
      `Attempt the generated questions (${'MCQ + written'}), then re-read only the parts you missed.`,
      `Ask the AI Tutor about this material — it has now been trained on these notes.`,
    ],
  };
}

/* ---------------- question generation from uploaded text ---------------- */

function shuffle<T>(arr: T[]): T[] { return [...arr].sort(() => Math.random() - 0.5); }

export interface GenCounts { mcq: number; short: number; conceptual: number; long: number; numerical: number }

function rubricForPart(part: LessonPart, allTerms: KeyTerm[]): string[] {
  const bodyL = part.body.toLowerCase();
  const fromText = allTerms.filter((t) => bodyL.includes(t.term)).map((t) => t.term);
  return [...new Set([part.heading, ...part.keyTerms, ...fromText])].filter(Boolean).slice(0, 7);
}

export function generateQuestionsFromText(
  text: string,
  meta: { classLevel: number; subjectId: SubjectId; docTitle: string },
  counts: GenCounts,
): Question[] {
  const sentences = splitSentences(text);
  const terms = extractKeyTerms(text, 18);
  const defTerms = terms.filter((t) => t.definition);
  const breakdown = breakDownLesson(text, meta.docTitle);
  const chapterTitle = `Uploaded: ${meta.docTitle}`.slice(0, 90);
  const out: Question[] = [];
  const mk = (p: Omit<Question, 'id' | 'boardId'>): Question => ({ id: `up-${uid()}`, boardId: 'punjab', ...p });
  const base = { classLevel: meta.classLevel, subjectId: meta.subjectId, chapterId: '', chapterTitle, topicTitle: meta.docTitle };

  // MCQs: alternate cloze (blank the term) and definition-match styles.
  for (let i = 0; i < counts.mcq; i++) {
    const mode = i % 2;
    if (mode === 1 && defTerms.length >= 4) {
      const d = defTerms[i % defTerms.length];
      const distractors = shuffle(terms.filter((t) => t.term !== d.term)).slice(0, 3).map((t) => t.term);
      if (distractors.length < 3) continue;
      const options = shuffle([d.term, ...distractors]);
      out.push(mk({
        ...base, type: 'mcq', topicTitle: d.term,
        text: `According to your uploaded notes, which term matches this definition? “${(d.definition as string).slice(0, 180)}”`,
        options, answer: d.term, explanation: d.definition as string, difficulty: 'medium', marks: 1, rubric: [d.term],
      }));
      continue;
    }
    const usable = sentences.filter((s) => terms.some((t) => s.toLowerCase().includes(t.term)));
    if (!usable.length || terms.length < 4) break;
    const sent = usable[i % usable.length];
    const termObj = terms.find((t) => sent.toLowerCase().includes(t.term) && t.term.length >= 4)
      ?? terms.find((t) => sent.toLowerCase().includes(t.term));
    if (!termObj) continue;
    const term = termObj.term;
    const cloze = sent.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '________');
    const distractors = shuffle(terms.filter((t) => t.term !== term)).slice(0, 3).map((t) => t.term);
    if (distractors.length < 3) continue;
    const options = shuffle([term, ...distractors]);
    out.push(mk({
      ...base, type: 'mcq', topicTitle: term,
      text: `Fill in the blank from your notes: “${cloze}”`,
      options, answer: term, explanation: `From your material: “${sent}”`, difficulty: 'easy', marks: 1, rubric: [term],
    }));
  }

  const partFor = (i: number) => breakdown.parts[i % Math.max(1, breakdown.parts.length)] ?? breakdown.parts[0];

  for (let i = 0; i < counts.short; i++) {
    const part = partFor(i);
    out.push(mk({
      ...base, type: 'short', topicTitle: part.heading,
      text: `From your uploaded notes: explain “${part.heading}” in your own words, giving one example.`,
      answer: part.body.slice(0, 420), explanation: `Key points from your notes (${part.heading}): ${part.keyTerms.join(', ')}.`,
      difficulty: 'medium', marks: 2, rubric: rubricForPart(part, terms),
    }));
  }
  for (let i = 0; i < counts.conceptual; i++) {
    const part = partFor(i + 1);
    out.push(mk({
      ...base, type: 'conceptual', topicTitle: part.heading,
      text: `Conceptual: why does the process/idea in “${part.heading}” happen the way your notes describe? Explain the reason, not just the definition.`,
      answer: part.body.slice(0, 420), explanation: `Look for the cause-and-effect sentences in “${part.heading}” of your notes.`,
      difficulty: 'medium', marks: 3, rubric: [...rubricForPart(part, terms), 'reason', 'because'],
    }));
  }
  for (let i = 0; i < counts.long; i++) {
    const part = partFor(i + 2);
    out.push(mk({
      ...base, type: 'long', topicTitle: part.heading,
      text: `Discuss “${part.heading}” in detail using your uploaded notes: introduction, main points in sequence, examples, and conclusion.`,
      answer: part.body.slice(0, 700), explanation: `Structure your answer: define → sequenced main points → example → conclusion, all from your notes.`,
      difficulty: 'hard', marks: 4, rubric: rubricForPart(part, terms),
    }));
  }
  for (let i = 0; i < counts.numerical; i++) {
    const f = breakdown.formulas[i % Math.max(1, breakdown.formulas.length)];
    if (f) {
      out.push(mk({
        ...base, type: 'numerical', topicTitle: 'Formula',
        text: `Your notes contain this relation: “${f}”. State the formula, explain each symbol, and show one step-by-step use of it.`,
        answer: f, explanation: `From your notes: ${f}`,
        difficulty: 'medium', marks: 3, rubric: [...new Set([...extractKeyTerms(f, 5).map((t) => t.term), ...f.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3).slice(0, 3), 'formula'])].slice(0, 6),
      }));
    } else {
      const part = partFor(i);
      out.push(mk({
        ...base, type: 'numerical', topicTitle: part.heading,
        text: `Your notes on “${part.heading}” contain no ready formula — state the governing rule/relation from the text and apply it to one example of your own.`,
        answer: part.body.slice(0, 360), explanation: `Taken from your notes on ${part.heading}.`,
        difficulty: 'medium', marks: 3, rubric: rubricForPart(part, terms),
      }));
    }
  }
  return out;
}

/* ---------------- curriculum syllabus import (PECTAA / textbook structure) ---------------- */

export interface ParsedChapter { title: string; topics: string[] }

/** Parse a pasted syllabus: one chapter per line, optionally "Title | topic1; topic2; topic3"
 *  or "Title — topic1, topic2". Lines starting with # or "Chapter N:" also work. */
export function parseCurriculumText(text: string): ParsedChapter[] {
  const out: ParsedChapter[] = [];
  for (const rawLine of text.split('\n').map((s) => s.trim()).filter(Boolean)) {
    const line = rawLine.replace(/^#+\s*/, '').replace(/^chapter\s*\d+\s*[:.\-]\s*/i, '');
    const sep = line.includes('|') ? '|' : line.includes('—') ? '—' : line.includes(':') ? ':' : null;
    if (!sep) { out.push({ title: line.slice(0, 90), topics: [] }); continue; }
    const [head, ...rest] = line.split(sep);
    const topicStr = rest.join(sep);
    const topics = topicStr.split(/[;,]/).map((s) => s.trim()).filter((s) => s.length >= 3).slice(0, 14);
    if (head.trim()) out.push({ title: head.trim().slice(0, 90), topics });
  }
  return out.filter((c) => c.title.length >= 3).slice(0, 60);
}

/* ---------------- browser extraction: OCR + PDF + text (lazy, on-device) ---------------- */

export async function ocrImage(image: Blob, lang: 'eng' | 'eng+urd', onProgress?: (pct: number) => void): Promise<string> {
  // tesseract.js runs entirely in the browser (WASM) — photos never leave the device.
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker(lang.split('+'), 1, {
    logger: (m: { status: string; progress: number }) => { if (m.status === 'recognizing text') onProgress?.(Math.round(m.progress * 100)); },
  } as never);
  try {
    const { data } = await worker.recognize(image);
    return data.text ?? '';
  } finally {
    await worker.terminate().catch(() => undefined);
  }
}

export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl as string;
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let text = '';
  const maxPages = Math.min(doc.numPages, 40); // first 40 pages per scan — plenty for one topic/chapter
  for (let i = 1; i <= maxPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const line = content.items.map((it) => ('str' in it ? it.str : '')).join(' ');
    text += `\n\n${line}`;
  }
  return text.trim();
}

export async function readTextFile(file: File): Promise<string> {
  return file.text();
}

export function isImage(file: File): boolean { return file.type.startsWith('image/'); }
export function isPdf(file: File): boolean { return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'); }

export type UploadedQuestionType = QuestionType;
export const UPLOAD_TYPES: QuestionType[] = ['mcq', 'short', 'conceptual', 'long', 'numerical'];

/** Persist generated questions + train the tutor on chunks (dedupe by doc title). */
export function ingestUpload(db: DB, opts: {
  classLevel: number; subjectId: SubjectId; docTitle: string; text: string; questions: Question[]; actorId: string;
}): { questionsAdded: number; chunksAdded: number } {
  const chapterTitle = `Uploaded: ${opts.docTitle}`.slice(0, 90);
  const existingQ = new Set(db.questions.filter((q) => q.chapterTitle === chapterTitle).map((q) => q.text));
  let questionsAdded = 0;
  for (const q of opts.questions) {
    if (!existingQ.has(q.text)) { db.questions.push(q); questionsAdded++; }
  }
  const chunks = chunkText(opts.text);
  let chunksAdded = 0;
  chunks.forEach((chunk, i) => {
    const term = `${opts.docTitle} — part ${i + 1}`.slice(0, 80);
    if (!db.definitions.some((d) => d.source === 'upload' && d.term === term && d.chapterTitle === chapterTitle)) {
      db.definitions.push({
        term, urdu: '', definition: chunk.slice(0, 1200), subjectId: opts.subjectId,
        chapterTitle, source: 'upload',
      });
      chunksAdded++;
    }
  });
  db.audit.push({
    id: uid(), actorId: opts.actorId, action: 'scan_ingest',
    detail: `“${opts.docTitle}” (${opts.subjectId}, Class ${opts.classLevel}): +${questionsAdded} questions, +${chunksAdded} knowledge chunks.`,
    createdAt: new Date().toISOString(),
  });
  return { questionsAdded, chunksAdded };
}
