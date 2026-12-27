/* Deterministic generators for teacher tools (PRD §5.2–5.4).
   Papers are assembled from the approved question bank so every item is editable,
   removable and approvable by the teacher before export (§5.3). Lesson plans are
   built from learning outcomes — fully editable text, never presented as final. */
import type { DB, LessonPlan, Paper, SubjectId } from './types';
import { subjectName } from './curriculum';
import { uid } from './store';
import { makeGenerated } from './genquestions';

export interface PaperSpec {
  classLevel: number;
  subjectId: SubjectId;
  chapterTitles: string[];
  counts: { mcq: number; short: number; long: number; numerical: number; conceptual: number };
  difficultyMix: { easy: number; medium: number; hard: number }; // percentages
  timeAllowed: number;
  kind: Paper['kind'];
}

function pick<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

export function generatePaper(db: DB, ownerId: string, spec: PaperSpec): Paper {
  const pool = db.questions.filter(
    (q) =>
      q.classLevel === spec.classLevel &&
      q.subjectId === spec.subjectId &&
      (spec.chapterTitles.length === 0 || spec.chapterTitles.includes(q.chapterTitle))
  );
  const byType = (t: string) => pool.filter((q) => q.type === t);
  const chosen: Paper['questions'] = [];
  const pushFrom = (list: typeof pool, count: number) => {
    const shuffled = pick(list, count);
    for (const q of shuffled) {
      if (chosen.some((c) => c.questionId === q.id)) continue;
      chosen.push({ questionId: q.id, text: q.text, type: q.type, marks: q.marks, difficulty: q.difficulty, chapterTitle: q.chapterTitle, answer: q.answer, explanation: q.explanation, rubric: q.rubric });
    }
  };
  pushFrom(byType('mcq'), spec.counts.mcq);
  pushFrom(byType('numerical'), spec.counts.numerical);
  pushFrom(byType('conceptual'), spec.counts.conceptual);
  pushFrom(byType('short'), spec.counts.short);
  pushFrom(byType('long'), spec.counts.long);
  // Fallback: generate from the selected chapters' topics/formulas so ANY chapter can
  // become a test, even when the approved bank has no item of the requested type there.
  const wanted = Object.values(spec.counts).reduce((a, b) => a + b, 0);
  (Object.keys(spec.counts) as (keyof typeof spec.counts)[]).forEach((type) => {
    const have = chosen.filter((c) => c.type === type).length;
    const deficit = spec.counts[type] - have;
    if (deficit <= 0) return;
    const generated = makeGenerated(db, { classLevel: spec.classLevel, subjectId: spec.subjectId, chapterTitles: spec.chapterTitles, type, count: deficit });
    for (const q of generated) {
      if (chosen.some((c) => c.text === q.text)) continue;
      chosen.push({ questionId: q.id, text: q.text, type: q.type, marks: q.marks, difficulty: q.difficulty, chapterTitle: q.chapterTitle, answer: q.answer, explanation: q.explanation, rubric: q.rubric, generated: true });
    }
  });
  // Final top-up with any remaining bank items / generated MCQs so requested size is honoured.
  if (chosen.length < wanted) pushFrom(pool, wanted - chosen.length);
  if (chosen.length < wanted) {
    const extra = makeGenerated(db, { classLevel: spec.classLevel, subjectId: spec.subjectId, chapterTitles: spec.chapterTitles, type: 'mcq', count: wanted - chosen.length });
    for (const q of extra) chosen.push({ questionId: q.id, text: q.text, type: q.type, marks: q.marks, difficulty: q.difficulty, chapterTitle: q.chapterTitle, answer: q.answer, explanation: q.explanation, rubric: q.rubric, generated: true });
  }

  const total = chosen.reduce((s, q) => s + q.marks, 0);
  const kindLabel = spec.kind === 'exam' ? 'Examination Paper' : spec.kind === 'worksheet' ? 'Worksheet' : spec.kind === 'assignment' ? 'Assignment' : 'Class Test';
  return {
    id: uid(),
    ownerId,
    title: `${kindLabel} — ${subjectName(spec.subjectId)}, Class ${spec.classLevel}`,
    boardId: 'punjab',
    classLevel: spec.classLevel,
    subjectId: spec.subjectId,
    totalMarks: total,
    timeAllowed: spec.timeAllowed,
    questions: chosen,
    status: 'draft',
    kind: spec.kind,
    createdAt: new Date().toISOString(),
  };
}

export function generateLessonPlan(db: DB, ownerId: string, classLevel: number, subjectId: SubjectId, chapterTitle: string, topicTitle: string, duration: string): LessonPlan {
  const chapter = db.chapters.find((c) => c.title === chapterTitle);
  const topic = chapter?.topics.find((t) => t.title === topicTitle) ?? chapter?.topics[0];
  const defs = db.definitions.filter((d) => d.chapterTitle === chapterTitle).slice(0, 3);
  const qs = db.questions.filter((q) => q.classLevel === classLevel && q.subjectId === subjectId && q.chapterTitle === chapterTitle).slice(0, 3);
  return {
    id: uid(),
    ownerId,
    classLevel,
    subjectId,
    chapterTitle,
    topicTitle: topic?.title ?? topicTitle,
    duration: duration || '40 minutes',
    objectives: topic?.outcomes ?? [`Students will explain ${topicTitle}.`],
    starter: `Ask students to recall the previous lesson, then pose: “What do you think happens when…?” Link to ${chapterTitle}.`,
    mainActivity: defs.length
      ? `Teach ${defs.map((d) => d.term).join(', ')} using board-style examples. ${defs[0].definition}`
      : `Introduce "${topicTitle}" with a real-life example, then guided practice in pairs.`,
    examples: [
      ...defs.filter((d) => d.example).map((d) => d.example as string),
      ...qs.map((q) => `Board-style: ${q.text}`),
    ].slice(0, 4),
    homework: `Attempt the ${subjectName(subjectId)} practice questions on "${topicTitle}" in Zekâ Learn and note one point you still find difficult.`,
    assessment: qs.length ? `Exit ticket: ${qs[0].text} (model answer: ${qs[0].answer})` : '3-question exit ticket based on the learning outcomes.',
    createdAt: new Date().toISOString(),
  };
}

/* ---------- Export: DOCX (Word-compatible) + print/PDF ---------- */

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function paperToDocxHtml(paper: Paper, withKey: boolean): string {
  const rows = paper.questions
    .map((q, i) => {
      const opts = q.type === 'mcq' ? '' : '';
      void opts;
      return `<p><b>Q${i + 1}.</b> ${esc(q.text)} <i>(${q.marks} mark${q.marks !== 1 ? 's' : ''})</i></p>`;
    })
    .join('\n');
  const key = withKey
    ? `<h2>Answer Key &amp; Marking Scheme (Teacher Copy)</h2>` +
      paper.questions.map((q, i) => `<p><b>Q${i + 1}.</b> ${esc(q.answer)}<br/><i>${esc(q.explanation)}</i> Rubric: ${esc(q.rubric.join('; '))}</p>`).join('\n')
    : '';
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(paper.title)}</title></head><body>
  <h1>Zekâ AI</h1><h2>${esc(paper.title)}</h2>
  <p>Board: Punjab Board (BISE) &nbsp;|&nbsp; Total Marks: ${paper.totalMarks} &nbsp;|&nbsp; Time Allowed: ${paper.timeAllowed} minutes</p>
  <p>Name: ______________________ &nbsp;&nbsp; Roll No: __________</p><hr/>
  ${rows}
  ${key}
  <hr/><p style="font-size:10px;color:#888">Generated with Zekâ Teach — teacher must review every question before use.</p>
  </body></html>`;
}

export function downloadDocx(paper: Paper, withKey: boolean) {
  const html = paperToDocxHtml(paper, withKey);
  const blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = paper.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + (withKey ? '-answer-key' : '') + '.doc';
  a.click();
  URL.revokeObjectURL(url);
}

export function printPaper(paper: Paper, withKey: boolean) {
  const rows = paper.questions
    .map((q, i) => `<div class="q"><b>Q${i + 1}.</b> ${esc(q.text)} <span>(${q.marks} marks)</span></div>`)
    .join('');
  const key = withKey
    ? `<h2>Answer Key &amp; Marking Scheme</h2>` +
      paper.questions.map((q, i) => `<div class="q"><b>Q${i + 1}.</b> ${esc(q.answer)}<br/><em>${esc(q.explanation)}</em></div>`).join('')
    : '';
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(`<html><head><title>${esc(paper.title)}</title><style>body{font-family:Georgia,serif;margin:40px;color:#101A35}h1{color:#4169F5}h2{border-top:2px solid #101A35;padding-top:12px}.q{margin:14px 0;line-height:1.5}span{color:#666;font-size:12px}@media print{body{margin:18mm}}</style></head><body>
  <h1>Zekâ AI</h1><h2 style="border:none">${esc(paper.title)}</h2>
  <p>Punjab Board (BISE) &nbsp;|&nbsp; Total Marks: ${paper.totalMarks} &nbsp;|&nbsp; Time: ${paper.timeAllowed} minutes</p><p>Name: __________________ &nbsp; Roll No: __________</p><hr/>${rows}${key}
  <script>window.onload=()=>window.print()<\/script></body></html>`);
  w.document.close();
}
