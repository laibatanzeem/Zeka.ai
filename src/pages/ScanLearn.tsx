import React, { useMemo, useRef, useState } from 'react';
import { Empty, Icon, SectionTitle } from '../components/ui';
import type { AppCtx } from '../lib/context';
import { SUBJECTS, subjectName } from '../lib/curriculum';
import type { Question, QuestionType, SubjectId } from '../lib/types';
import {
  breakDownLesson, extractPdfText, generateQuestionsFromText, ingestUpload, isImage, isPdf, ocrImage, readTextFile,
  type GenCounts, type LessonBreakdown,
} from '../lib/studyUpload';
import { scoreObjective } from '../lib/scoring';

/* Scan & Learn (PRD §4.4): photograph/upload a syllabus page → Zekâ breaks the lesson
   down, teaches it step by step, and builds a test (MCQ/short/conceptual/long/numerical)
   from YOUR material. OCR + PDF extraction run on-device in the browser. */

type Stage = 'capture' | 'processing' | 'ready';

export default function ScanLearnPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const [cls, setCls] = useState(user.classLevel ?? ctx.contextClass);
  const [subject, setSubject] = useState<SubjectId>(ctx.contextSubject === 'all' ? 'physics' : ctx.contextSubject);
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [stage, setStage] = useState<Stage>('capture');
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [ocrLang, setOcrLang] = useState<'eng' | 'eng+urd'>('eng');
  const [breakdown, setBreakdown] = useState<LessonBreakdown | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tab, setTab] = useState<'breakdown' | 'teach' | 'questions'>('breakdown');
  const [teachIdx, setTeachIdx] = useState(0);
  const [teachDone, setTeachDone] = useState<number[]>([]);
  const [teachSel, setTeachSel] = useState('');
  const [amountPreset, setAmountPreset] = useState<'quick' | 'standard' | 'full'>('standard');
  const [counts, setCounts] = useState<GenCounts>({ mcq: 6, short: 2, conceptual: 1, long: 1, numerical: 1 });
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const presets: Record<typeof amountPreset, GenCounts> = {
    quick: { mcq: 5, short: 1, conceptual: 1, long: 0, numerical: 0 },
    standard: { mcq: 6, short: 2, conceptual: 1, long: 1, numerical: 1 },
    full: { mcq: 10, short: 4, conceptual: 3, long: 2, numerical: 2 },
  };

  const processFile = async (file: File) => {
    setStage('processing'); setProgress(0); setBreakdown(null); setQuestions([]); setTeachDone([]); setTeachIdx(0);
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    try {
      let text = '';
      if (isImage(file)) {
        setImageUrl(URL.createObjectURL(file));
        setStatusMsg(ocrLang === 'eng+urd' ? 'Reading your photo with English + Urdu OCR (first run downloads language data)…' : 'Reading your photo…');
        text = await ocrImage(file, ocrLang, (p) => setProgress(p));
      } else if (isPdf(file)) {
        setStatusMsg('Extracting text from the PDF (first 40 pages)…');
        text = await extractPdfText(file);
        setProgress(70);
      } else {
        setStatusMsg('Reading the text file…');
        text = await readTextFile(file);
        setProgress(50);
      }
      if (!text.trim() || text.trim().length < 60) {
        setStage('capture');
        ctx.toast('Zekâ could not read much text from that file. Try a clearer photo, better light, or paste the text manually below.');
        return;
      }
      setRawText(text);
      const guessedTitle = title.trim() || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 70);
      setTitle(guessedTitle);
      const bd = breakDownLesson(text, guessedTitle);
      setBreakdown(bd);
      if (!title.trim()) setTitle(bd.title.slice(0, 70));
      setProgress(100);
      setStage('ready');
      ctx.toast(`Lesson read: “${bd.title}”. Now break it down, learn it step by step, or generate questions.`);
    } catch (e) {
      console.error(e);
      setStage('capture');
      ctx.toast('Reading failed (OCR/PDF engine could not load). Paste the text manually below — everything else works the same.');
    }
  };

  const analyse = () => {
    if (rawText.trim().length < 60) { ctx.toast('Add at least a paragraph of text first (photo, PDF, or paste).'); return; }
    const bd = breakDownLesson(rawText, title.trim() || 'Uploaded lesson');
    setBreakdown(bd);
    setStage('ready');
    setTab('breakdown');
  };

  const buildQuestions = () => {
    if (!breakdown || rawText.trim().length < 60) return;
    const useCounts = presets[amountPreset];
    setCounts(useCounts);
    const qs = generateQuestionsFromText(rawText, { classLevel: cls, subjectId: subject, docTitle: title.trim() || breakdown.title }, useCounts);
    setQuestions(qs);
    setTab('questions');
    if (!qs.length) { ctx.toast('Zekâ could not build reliable questions from that text yet — try adding more text or a clearer scan.'); return; }
    // Train tutor + save to bank so Practice Lab and Teacher paper generator can reuse them.
    ctx.update((d) => {
      const res = ingestUpload(d, { classLevel: cls, subjectId: subject, docTitle: title.trim() || breakdown.title, text: rawText, questions: qs, actorId: user.id });
      void res;
    });
    ctx.toast(`${qs.length} questions created from your notes and saved to the bank + tutor training.`);
  };

  const takeUploadedTest = () => {
    ctx.go('practice', `upload:${title.trim() || breakdown?.title || 'Uploaded'}`);
  };

  const subjectChapters = useMemo(() => {
    const tb = db.textbooks.find((t) => t.classLevel === cls && t.subjectId === subject);
    return db.chapters.filter((c) => c.textbookId === tb?.id).length;
  }, [db.textbooks, db.chapters, cls, subject]); // eslint-disable-line

  return (
    <div className="fadein">
      <SectionTitle
        title="Scan & Learn — photo to lesson + test"
        sub="Photograph a textbook page, upload a PDF/notes, and Zekâ breaks the lesson down, teaches it step by step, and creates MCQs + short/conceptual/long questions from YOUR material. OCR runs on your device — photos never leave it."
        right={<span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="btn btn-p" onClick={() => cameraRef.current?.click()}>📷 Take photo</button><button className="btn btn-ghost" onClick={() => fileRef.current?.click()}><Icon n="download" size={16} /> Upload page / PDF</button></span>}
      />

      <div className="grid" style={{ gridTemplateColumns: '0.92fr 1.08fr', alignItems: 'start' }}>
        {/* -------- capture panel -------- */}
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <div className="card card-pad">
            <b><Icon n="layers" size={17} /> 1 · Capture the syllabus / topic</b>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0' }}>
              <button className="btn btn-p" onClick={() => cameraRef.current?.click()}><Icon n="present" size={17} /> 📷 Capture with camera</button>
              <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}><Icon n="download" size={16} /> Upload photo / PDF / text</button>
            </div>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void processFile(f); e.target.value = ''; }} />
            <input ref={fileRef} type="file" accept="image/*,.pdf,.txt,.md" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void processFile(f); e.target.value = ''; }} />
            <div className="grid g2" style={{ gap: 10 }}>
              <div><label className="flabel">Class</label>
                <select className="input" value={cls} onChange={(e) => setCls(Number(e.target.value))}>{[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}</select></div>
              <div><label className="flabel">Subject</label>
                <select className="input" value={subject} onChange={(e) => setSubject(e.target.value as SubjectId)}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            </div>
            <label className="flabel" style={{ marginTop: 12 }}>OCR language (photos)</label>
            <select className="input" value={ocrLang} onChange={(e) => setOcrLang(e.target.value as 'eng' | 'eng+urd')}>
              <option value="eng">English</option><option value="eng+urd">English + اردو (slower first run)</option>
            </select>
            <p className="muted small" style={{ marginTop: 10, lineHeight: 1.55 }}>
              This subject has {subjectChapters} textbook chapters in Zekâ Learn. Official books: download from{' '}
              <a href="https://pectaa.punjab.gov.pk" target="_blank" rel="noreferrer">PECTAA</a> or the{' '}
              <a href="https://ptb.punjab.gov.pk" target="_blank" rel="noreferrer">Punjab Textbook Board</a>, then scan/upload here.
            </p>
          </div>

          {imageUrl && (
            <div className="card card-pad">
              <b>Your page</b>
              <img src={imageUrl} alt="Uploaded page" style={{ width: '100%', borderRadius: 12, marginTop: 10, border: '1px solid #E4E8F2' }} />
            </div>
          )}

          <div className="card card-pad">
            <label className="flabel">2 · Lesson title</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Force and Momentum — notes page 1" style={{ marginBottom: 12 }} />
            <label className="flabel">Extracted / pasted text (editable)</label>
            <textarea className="input" rows={9} value={rawText} onChange={(e) => setRawText(e.target.value)} placeholder="The text Zekâ reads from your photo/PDF appears here. You can also paste textbook/notes text directly…" />
            {stage === 'processing' && (
              <div style={{ marginTop: 12 }}>
                <div className="small" style={{ fontWeight: 650, marginBottom: 6 }}>{statusMsg} {progress ? `${progress}%` : ''}</div>
                <div className="bar"><i style={{ width: `${Math.max(progress, 8)}%` }} /></div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              <button className="btn btn-navy btn-sm" disabled={stage === 'processing'} onClick={analyse}><Icon n="book" size={15} /> Break down the lesson</button>
              <button className="btn btn-ghost btn-sm" disabled={stage === 'processing' || rawText.trim().length < 60} onClick={() => { setStage('ready'); setBreakdown(breakDownLesson(rawText, title || 'Uploaded lesson')); setTab('teach'); setTeachIdx(0); }}>Teach me step by step</button>
            </div>
          </div>

          <div className="card card-pad">
            <b><Icon n="clip" size={16} /> 3 · Create questions from this material</b>
            <p className="muted small" style={{ lineHeight: 1.6, margin: '6px 0 10px' }}>Amount of test to create (MCQs are built from your own key terms & definitions; written questions are rubric-scored in Practice Lab):</p>
            <div className="tabs" style={{ marginBottom: 10 }}>
              {([['quick', 'Quick · 7 Qs'], ['standard', 'Standard · 11 Qs'], ['full', 'Full test · 21 Qs']] as const).map(([k, l]) =>
                <button key={k} className={`tab ${amountPreset === k ? 'active' : ''}`} onClick={() => setAmountPreset(k)}>{l}</button>)}
            </div>
            <button className="btn btn-p" disabled={rawText.trim().length < 60 || stage === 'processing'} onClick={buildQuestions}><Icon n="spark" size={16} /> Create MCQs + short + conceptual + long</button>
            <p className="muted small" style={{ marginTop: 8 }}>Generated questions are saved to the question bank (marked as from your upload) — teachers can reuse them in the Paper Generator, and the tutor gets trained on your notes.</p>
          </div>
        </div>

        {/* -------- result panel -------- */}
        <div>
          {!breakdown && stage !== 'processing' && (
            <Empty icon="present" title="Nothing scanned yet" body="Capture a page from your book (or upload a PDF), and Zekâ will: read it on-device, break it into teachable parts with a glossary and exam points, teach it step by step with check questions, and build a full test from it. Try the camera button — on mobile it opens your camera directly." />
          )}
          {stage === 'processing' && (
            <div className="card card-pad" style={{ textAlign: 'center', padding: 44 }}>
              <span className="spin" style={{ width: 26, height: 26, borderTopColor: '#4169F5', borderColor: '#c7d2fe', borderTop: '3px solid #4169F5' }} />
              <h3 style={{ margin: '14px 0 4px' }}>Reading your material…</h3>
              <p className="muted small">{statusMsg} {progress ? `· ${progress}%` : ''}</p>
            </div>
          )}
          {breakdown && stage === 'ready' && (
            <div className="fadein">
              <div className="tabs">
                <button className={`tab ${tab === 'breakdown' ? 'active' : ''}`} onClick={() => setTab('breakdown')}>Lesson breakdown</button>
                <button className={`tab ${tab === 'teach' ? 'active' : ''}`} onClick={() => setTab('teach')}>Teach me step by step</button>
                <button className={`tab ${tab === 'questions' ? 'active' : ''}`} onClick={() => setTab('questions')}>Questions ({questions.length || counts.mcq + counts.short + counts.conceptual + counts.long + counts.numerical})</button>
              </div>

              {tab === 'breakdown' && (
                <div style={{ display: 'grid', gap: 14 }}>
                  <div className="card card-pad">
                    <h3 style={{ marginTop: 0 }}>{breakdown.title}</h3>
                    <p style={{ lineHeight: 1.7, fontSize: 14.5, margin: '0 0 6px' }}>{breakdown.overview}</p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                      <span className="chip chip-blue">{subjectName(subject)} · Class {cls}</span>
                      <span className="chip">{breakdown.parts.length} parts</span>
                      <span className="chip">{breakdown.glossary.length} glossary terms</span>
                      <span className="chip chip-violet">{breakdown.formulas.length} formulas spotted</span>
                    </div>
                  </div>
                  {breakdown.parts.map((p, i) => (
                    <div key={i} className="card card-pad">
                      <b style={{ fontSize: 16 }}>Part {i + 1}: {p.heading}</b>
                      <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65, fontSize: 14, margin: '8px 0' }}>{p.body}</p>
                      {!!p.keyTerms.length && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><span className="muted small" style={{ alignSelf: 'center' }}>Key terms:</span>{p.keyTerms.map((t) => <span key={t} className="chip chip-blue">{t}</span>)}</div>}
                      {!!p.examPoints.length && (
                        <div style={{ background: '#FFF7ED', border: '1px solid #FDBA74', borderRadius: 12, padding: '10px 13px', marginTop: 10, fontSize: 13.5, lineHeight: 1.6 }}>
                          <b>⭐ Exam points Zekâ spotted:</b>
                          <ul style={{ margin: '5px 0 0', paddingLeft: 18 }}>{p.examPoints.map((s, j) => <li key={j}>{s}</li>)}</ul>
                        </div>
                      )}
                    </div>
                  ))}
                  {!!breakdown.glossary.length && (
                    <div className="card card-pad">
                      <b>Glossary (from your material)</b>
                      {breakdown.glossary.map((g) => <p key={g.term} style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.6 }}><b>{g.term}:</b> {g.definition.replace(/^[^—]*—\s*/, '')}</p>)}
                    </div>
                  )}
                  {!!breakdown.formulas.length && (
                    <div className="card card-pad">
                      <b>Formulas & relations spotted</b>
                      {breakdown.formulas.map((f, i) => <p key={i} className="mono" style={{ margin: '7px 0 0', fontFamily: 'monospace', fontSize: 13.5, background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 10, padding: '8px 12px' }}>{f}</p>)}
                    </div>
                  )}
                  <div className="card card-pad">
                    <b>Your study plan</b>
                    <ol style={{ margin: '8px 0 0', paddingLeft: 20, lineHeight: 1.7, fontSize: 14 }}>{breakdown.studyPlan.map((s, i) => <li key={i}>{s}</li>)}</ol>
                    <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                      <button className="btn btn-p btn-sm" onClick={() => { setTab('teach'); setTeachIdx(0); }}>Start step-by-step teaching</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => ctx.go('tutor')}>Ask tutor about these notes</button>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'teach' && <TeachStepper breakdown={breakdown} idx={teachIdx} setIdx={setTeachIdx} done={teachDone} setDone={setTeachDone} sel={teachSel} setSel={setTeachSel} questions={questions} rawText={rawText} meta={{ classLevel: cls, subjectId: subject, docTitle: title || breakdown.title }} onTakeTest={takeUploadedTest} hasSavedTest={questions.length > 0} />}
              {tab === 'questions' && (
                <div style={{ display: 'grid', gap: 12 }}>
                  {questions.length === 0 ? (
                    <Empty icon="clip" title="No questions created yet" body="Press “Create MCQs + short + conceptual + long” in the left panel. Zekâ builds them from the key terms, definitions, headings and formulas in your scanned material — no made-up textbook content." action={<button className="btn btn-p" onClick={buildQuestions}>Create questions now</button>} />
                  ) : (
                    <>
                      <div className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                        <b>{questions.length} questions from your notes — saved to Practice Lab bank</b>
                        <button className="btn btn-p btn-sm" onClick={takeUploadedTest}><Icon n="clip" size={15} /> Take this test now</button>
                      </div>
                      {questions.map((q, i) => (
                        <div key={q.id} className="card card-pad">
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                            <span className="chip chip-blue">Q{i + 1}</span><span className="chip">{q.type}</span><span className="chip">{q.marks} marks</span><span className="chip chip-violet">{q.topicTitle}</span>
                          </div>
                          <p style={{ margin: '0 0 6px', lineHeight: 1.6, fontWeight: 600 }}>{q.text}</p>
                          {q.options && <p className="muted small" style={{ margin: 0 }}>{q.options.map((o, oi) => `${String.fromCharCode(65 + oi)}. ${o}`).join('   ·   ')}</p>}
                          <details style={{ marginTop: 8 }}><summary className="small" style={{ color: '#4169F5', cursor: 'pointer', fontWeight: 650 }}>Show model answer</summary>
                            <p className="small" style={{ lineHeight: 1.65, margin: '6px 0 0' }}><b>Answer:</b> {q.answer}<br /><span className="muted">{q.explanation}</span></p></details>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TeachStepper({ breakdown, idx, setIdx, done, setDone, sel, setSel, questions, rawText, meta, onTakeTest, hasSavedTest }: {
  breakdown: LessonBreakdown; idx: number; setIdx: (n: number) => void; done: number[]; setDone: (n: number[]) => void;
  sel: string; setSel: (s: string) => void; questions: Question[]; rawText: string;
  meta: { classLevel: number; subjectId: SubjectId; docTitle: string }; onTakeTest: () => void; hasSavedTest: boolean;
}) {
  const part = breakdown.parts[Math.min(idx, breakdown.parts.length - 1)];
  const last = idx >= breakdown.parts.length - 1;
  // one check-MCQ per part, generated on the fly from this part's text
  const checkQs = useMemo(() => {
    if (!part) return [];
    const qs = generateQuestionsFromText(part.body, meta, { mcq: 1, short: 0, conceptual: 0, long: 0, numerical: 0 });
    return qs;
  }, [part?.heading]); // eslint-disable-line
  const check = checkQs[0];
  const isDone = done.includes(idx);
  const correct = check ? scoreObjective(sel, check.answer) : false;

  return (
    <div className="card card-pad fadein">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <b>Step {idx + 1} of {breakdown.parts.length}: {part.heading}</b>
        <span className="chip chip-good">{done.length}/{breakdown.parts.length} parts learned</span>
      </div>
      <div className="bar" style={{ marginBottom: 14 }}><i style={{ width: `${(done.length / Math.max(1, breakdown.parts.length)) * 100}%` }} /></div>
      <p className="muted" style={{ borderLeft: '4px solid #4169F5', paddingLeft: 12, lineHeight: 1.65, margin: '0 0 12px' }}>
        Let's learn this in simple words: read the part below slowly, repeat the key terms out loud, then answer the check question.
      </p>
      <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 15 }}>{part.body}</div>
      {!!part.keyTerms.length && <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}><span className="muted small" style={{ alignSelf: 'center' }}>Remember these:</span>{part.keyTerms.map((t) => <span key={t} className="chip chip-blue">{t}</span>)}</div>}

      {check && (
        <div style={{ background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 14, padding: 16, marginTop: 16 }}>
          <b>Quick check</b>
          <p style={{ lineHeight: 1.6, fontWeight: 600 }}>{check.text}</p>
          {check.options?.map((o) => (
            <button key={o} className={`opt ${sel && o === check.answer ? 'right' : ''} ${sel === o && o !== check.answer ? 'wrong' : ''} ${sel === o && !correct ? 'sel' : ''}`} onClick={() => setSel(o)}>{o}</button>
          ))}
          {sel && <p className="small" style={{ marginTop: 4 }}>{correct ? '✅ Correct — well done!' : `Not quite. From your notes: ${check.explanation}`}</p>}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
        <button className="btn btn-ghost btn-sm" disabled={idx === 0} onClick={() => { setIdx(idx - 1); setSel(''); }}>← Previous part</button>
        <button className="btn btn-p btn-sm" onClick={() => {
          const next = isDone ? done : [...done, idx];
          setDone(next); setSel('');
          if (!last) setIdx(idx + 1);
        }}>{isDone ? (last ? 'Finished ✓' : 'Next part →') : (last ? 'Mark finished ✓' : 'Got it — next part →')}</button>
        {last && (
          <button className="btn btn-navy btn-sm" onClick={() => { if (hasSavedTest) onTakeTest(); else window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            {hasSavedTest ? 'Take the test on these notes' : 'Create questions (left panel) then take the test'}
          </button>
        )}
      </div>
      {done.length === breakdown.parts.length && (
        <div style={{ background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 14, padding: 14, marginTop: 14 }}>
          <b>🎉 Lesson complete!</b>
          <p className="small" style={{ margin: '5px 0 0', lineHeight: 1.6 }}>You've learned all {breakdown.parts.length} parts of “{breakdown.title}”. Now lock it in: take the generated test, or ask the AI Tutor to quiz you on any part. Progress on this lesson's topics is tracked in My Progress.</p>
        </div>
      )}
      <p className="muted small" style={{ marginTop: 10 }}>{questions.length ? `${questions.length} bank questions already created from these notes.` : 'Tip: create questions from the left panel to turn this lesson into a scored test.'}</p>
    </div>
  );
}

export const SCAN_TYPES: QuestionType[] = ['mcq', 'short', 'conceptual', 'long', 'numerical'];
