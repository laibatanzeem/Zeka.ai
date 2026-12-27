import React, { useMemo, useState } from 'react';
import { BarChart, Empty, Icon, SectionTitle, Stat } from '../components/ui';
import type { AppCtx } from '../lib/context';
import { SUBJECTS, subjectName } from '../lib/curriculum';
import type { Evaluation, Paper, SubjectId } from '../lib/types';
import { uid } from '../lib/store';
import { downloadDocx, generateLessonPlan, generatePaper, printPaper, type PaperSpec } from '../lib/generate';
import { evaluateTypedAnswer } from '../lib/scoring';

export function TeacherDashboard(ctx: AppCtx) {
  const { db, user } = ctx;
  const myClasses = db.schoolClasses.filter((c) => c.teacherId === user.id);
  const students = db.users.filter((u) => u.role === 'student');
  const pending = db.evaluations.filter((e) => e.status === 'pending').length;
  const allAttempts = db.attempts;
  const accBySubject = SUBJECTS.map((s) => {
    const ms = allAttempts.filter((a) => a.subjectId === s.id && a.correct !== null);
    return { label: s.name, value: ms.length ? Math.round((ms.filter((a) => a.correct).length / ms.length) * 100) : 0 };
  });
  return (
    <div className="fadein">
      <div className="hero-dark" style={{ marginBottom: 20 }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="chip" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>Teacher Workspace</span>
          <h1 style={{ margin: '14px 0 6px', fontSize: 28 }}>Good day, {user.name} 👩‍🏫</h1>
          <p style={{ color: '#B9C4E4', margin: 0, maxWidth: 580, lineHeight: 1.6 }}>AI prepares the first draft — you edit, rearrange and approve everything before it reaches students.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <button className="btn btn-p" onClick={() => ctx.go('paper')}><Icon n="file" size={17} /> Generate paper</button>
            <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }} onClick={() => ctx.go('lesson')}><Icon n="pen" size={17} /> Lesson planner</button>
            <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }} onClick={() => ctx.go('evaluate')}><Icon n="checkclip" size={17} /> Evaluate answers{pending ? ` (${pending})` : ''}</button>
            <button className="btn" style={{ background: '#fff', color: '#101A35' }} onClick={() => ctx.go('scan')}><Icon n="present" size={17} /> 📷 Scan a page</button>
          </div>
        </div>
      </div>
      <div className="grid g4" style={{ marginBottom: 18 }}>
        <Stat icon="users" label="Assigned classes" value={myClasses.length} sub={myClasses.map((c) => `${c.classLevel}${c.section}`).join(' · ') || '—'} />
        <Stat icon="grad" label="Students" value={students.length} sub="In your institution" color="#7657E8" />
        <Stat icon="checkclip" label="Awaiting review" value={pending} sub="Typed answers to check" color="#d97706" />
        <Stat icon="file" label="Papers created" value={db.papers.filter((p) => p.ownerId === user.id).length} sub="Drafts + approved" color="#16a34a" />
      </div>
      <div className="grid" style={{ gridTemplateColumns: '1.2fr .8fr' }}>
        <div className="card card-pad"><SectionTitle title="Student accuracy by subject" sub="From all attempts recorded in Zekâ Learn — spot weak topics early." /><BarChart data={accBySubject} /></div>
        <div className="card card-pad">
          <b>Your classes</b>
          {myClasses.length === 0 ? <p className="muted small" style={{ marginTop: 8 }}>No class assignment yet. A school admin can assign you in Zekâ Schools.</p>
            : myClasses.map((c) => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #EEF1FB' }}>
                <span><b>Class {c.classLevel} — Section {c.section}</b><br /><span className="muted small">{c.subjectId ? subjectName(c.subjectId) : '—'}</span></span>
                <span className="chip">{students.filter((s) => s.classLevel === c.classLevel).length} students</span>
              </div>
            ))}
          <b style={{ display: 'block', marginTop: 16 }}>Recent papers</b>
          {db.papers.filter((p) => p.ownerId === user.id).slice(-3).reverse().map((p) => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #EEF1FB', fontSize: 13.5 }}>
              <span>{p.title}</span><span className={`chip ${p.status === 'approved' ? 'chip-good' : 'chip-warn'}`}>{p.status}</span>
            </div>
          ))}
          {db.papers.filter((p) => p.ownerId === user.id).length === 0 && <p className="muted small">None yet — generate your first paper.</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Paper generator + editor ---------------- */
export function PaperPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const [cls, setCls] = useState(ctx.contextClass);
  const [subject, setSubject] = useState<SubjectId>('physics');
  const [kind, setKind] = useState<Paper['kind']>('exam');
  const [timeAllowed, setTimeAllowed] = useState(180);
  const [counts, setCounts] = useState({ mcq: 15, short: 5, long: 2, numerical: 2, conceptual: 1 });
  const [chaptersSel, setChaptersSel] = useState<string[]>([]);
  const [result, setResult] = useState<Paper | null>(null);
  const [withKey, setWithKey] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const tb = db.textbooks.find((t) => t.classLevel === cls && t.subjectId === subject && t.session === ctx.curriculumSession);
  const chapters = db.chapters.filter((c) => c.textbookId === tb?.id);

  const generate = () => {
    const spec: PaperSpec = { classLevel: cls, subjectId: subject, chapterTitles: chaptersSel, counts, difficultyMix: { easy: 40, medium: 40, hard: 20 }, timeAllowed, kind };
    const paper = generatePaper(db, user.id, spec);
    if (!paper.questions.length) { ctx.toast('No bank questions match that selection yet — try more chapters.'); return; }
    setResult(paper);
    ctx.toast(`Draft paper created with ${paper.questions.length} questions (${paper.totalMarks} marks). Edit before approving.`);
  };

  const savePaper = (p: Paper, status: Paper['status']) => {
    const toSave = { ...p, status };
    ctx.update((d) => {
      const i = d.papers.findIndex((x) => x.id === p.id);
      if (i >= 0) d.papers[i] = toSave; else d.papers.push(toSave);
      d.audit.push({ id: uid(), actorId: user.id, action: status === 'approved' ? 'approve_paper' : 'save_paper', detail: `${p.title} (${p.questions.length} Qs, ${p.totalMarks} marks)`, createdAt: new Date().toISOString() });
    }, status === 'approved' ? 'Paper approved and saved to your workspace.' : 'Draft saved.');
    setSavedIds((s) => [...s, p.id]);
    setResult(toSave);
  };

  const myPapers = db.papers.filter((p) => p.ownerId === user.id);

  return (
    <div className="fadein">
      <SectionTitle title="Examination Paper Generator" sub="Choose board, class, subject, chapters, types and marks. Every generated question stays editable until you approve it (PRD §5.3)." />
      <div className="grid" style={{ gridTemplateColumns: '0.9fr 1.1fr', alignItems: 'start' }}>
        <div className="card card-pad">
          <label className="flabel">Paper type</label>
          <div className="tabs" style={{ marginBottom: 12 }}>
            {([['exam', 'Exam paper'], ['worksheet', 'Worksheet'], ['assignment', 'Assignment'], ['test', 'Class test']] as const).map(([k, l]) =>
              <button key={k} className={`tab ${kind === k ? 'active' : ''}`} onClick={() => setKind(k)}>{l}</button>)}
          </div>
          <label className="flabel">Class</label>
          <div className="tabs" style={{ marginBottom: 12 }}>{[9, 10, 11, 12].map((c) => <button key={c} className={`tab ${cls === c ? 'active' : ''}`} onClick={() => setCls(c)}>{c}</button>)}</div>
          <label className="flabel">Subject</label>
          <select className="input" value={subject} onChange={(e) => { setSubject(e.target.value as SubjectId); setChaptersSel([]); }} style={{ marginBottom: 12 }}>
            {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <label className="flabel">Time allowed (minutes)</label>
          <input className="input" type="number" min={5} value={timeAllowed} onChange={(e) => setTimeAllowed(Number(e.target.value))} style={{ marginBottom: 12 }} />
          <label className="flabel">Number of questions by type</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            {(Object.keys(counts) as (keyof typeof counts)[]).map((k) => (
              <div key={k}><span className="muted small">{k.toUpperCase()}</span>
                <input className="input" type="number" min={0} max={30} value={counts[k]} onChange={(e) => setCounts({ ...counts, [k]: Number(e.target.value) })} /></div>
            ))}
          </div>
          <label className="flabel">Chapters (none selected = all)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
            {chapters.map((ch) => (
              <button key={ch.id} className={`chip ${chaptersSel.includes(ch.title) ? 'chip-blue' : ''}`} style={{ cursor: 'pointer', border: 0, padding: '7px 12px' }}
                onClick={() => setChaptersSel(chaptersSel.includes(ch.title) ? chaptersSel.filter((x) => x !== ch.title) : [...chaptersSel, ch.title])}>
                {chaptersSel.includes(ch.title) ? '✓ ' : ''}{ch.number}. {ch.title}</button>
            ))}
          </div>
          <button className="btn btn-p" style={{ width: '100%', justifyContent: 'center' }} onClick={generate}><Icon n="spark" size={17} /> Generate draft paper</button>
          <p className="muted small" style={{ marginTop: 10, lineHeight: 1.5 }}>Questions come from the approved bank for {subjectName(subject)} Class {cls} — no invented references, no hidden text.</p>
        </div>

        <div>
          {result ? <PaperEditor paper={result} setPaper={setResult} withKey={withKey} setWithKey={setWithKey} onSave={savePaper} saved={savedIds.includes(result.id)} ctx={ctx} /> :
            <Empty icon="file" title="No draft yet" body="Set the paper requirements on the left and generate a draft. You will then be able to edit text, change marks, move, remove or add questions — and only export after approval." />}
          {myPapers.length > 0 && (
            <div className="card card-pad" style={{ marginTop: 18 }}>
              <b>Your saved papers</b>
              {myPapers.slice().reverse().map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '10px 0', borderBottom: '1px solid #EEF1FB', flexWrap: 'wrap', fontSize: 13.5 }}>
                  <span><b>{p.title}</b><br /><span className="muted small">{p.questions.length} questions · {p.totalMarks} marks · {p.timeAllowed} min</span></span>
                  <span style={{ display: 'flex', gap: 6 }}>
                    <span className={`chip ${p.status === 'approved' ? 'chip-good' : 'chip-warn'}`}>{p.status}</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => setResult(p)}>Open</button>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PaperEditor({ paper, setPaper, withKey, setWithKey, onSave, saved, ctx }: { paper: Paper; setPaper: (p: Paper) => void; withKey: boolean; setWithKey: (b: boolean) => void; onSave: (p: Paper, s: Paper['status']) => void; saved: boolean; ctx: AppCtx }) {
  const move = (i: number, dir: -1 | 1) => {
    const qs = [...paper.questions];
    const j = i + dir;
    if (j < 0 || j >= qs.length) return;
    [qs[i], qs[j]] = [qs[j], qs[i]];
    setPaper({ ...paper, questions: qs });
  };
  const total = paper.questions.reduce((s, q) => s + q.marks, 0);
  return (
    <div className="card card-pad fadein">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <input className="input" style={{ fontWeight: 800, fontSize: 16, border: 'none', padding: '2px 0' }} value={paper.title} onChange={(e) => setPaper({ ...paper, title: e.target.value })} />
          <div className="muted small">Total: <b>{total} marks</b> · {paper.timeAllowed} minutes · {paper.questions.length} questions · status: <b>{paper.status}</b></div>
        </div>
        <span className={`chip ${paper.status === 'approved' ? 'chip-good' : 'chip-warn'}`}>{paper.status === 'approved' ? 'Approved' : 'Draft — review required'}</span>
      </div>
      <div style={{ marginTop: 14 }}>
        {paper.questions.map((q, i) => (
          <div key={q.questionId + i} className="paper-q">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><span className="chip chip-blue">Q{i + 1}</span><span className="chip">{q.type}</span><span className="chip">{q.chapterTitle}</span><span className="chip chip-violet">{q.difficulty}</span>{q.generated && <span className="chip chip-warn" title="Generated from the chapter topic guide — please review before approving">topic-guide · review</span>}</span>
              <span style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => move(i, -1)}>↑</button>
                <button className="btn btn-ghost btn-sm" onClick={() => move(i, 1)}>↓</button>
                <button className="btn btn-danger btn-sm" onClick={() => setPaper({ ...paper, questions: paper.questions.filter((_, x) => x !== i) })}>Remove</button>
              </span>
            </div>
            <textarea className="input" rows={2} value={q.text} style={{ marginTop: 10 }} onChange={(e) => { const qs = [...paper.questions]; qs[i] = { ...qs[i], text: e.target.value }; setPaper({ ...paper, questions: qs }); }} />
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8, fontSize: 13 }}>
              <label className="muted">Marks</label>
              <input className="input" style={{ width: 74, padding: '6px 10px' }} type="number" min={1} value={q.marks} onChange={(e) => { const qs = [...paper.questions]; qs[i] = { ...qs[i], marks: Number(e.target.value) }; setPaper({ ...paper, questions: qs }); }} />
              <span className="muted small">Answer: {q.answer}</span>
            </div>
          </div>
        ))}
        {paper.questions.length === 0 && <p className="muted">All questions removed. Generate a new draft.</p>}
      </div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13.5, margin: '6px 0 14px' }}>
        <input type="checkbox" checked={withKey} onChange={(e) => setWithKey(e.target.checked)} /> Include answer key &amp; marking scheme (teacher copy only)
      </label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => onSave({ ...paper, totalMarks: total }, 'draft')}>{saved ? 'Update draft' : 'Save draft'}</button>
        <button className="btn btn-p btn-sm" onClick={() => onSave({ ...paper, totalMarks: total }, 'approved')}><Icon n="ok" size={15} /> Approve paper</button>
        <button className="btn btn-navy btn-sm" disabled={paper.questions.length === 0} onClick={() => { downloadDocx({ ...paper, totalMarks: total }, withKey); ctx.toast('Word document downloaded.'); }}><Icon n="download" size={15} /> DOCX</button>
        <button className="btn btn-ghost btn-sm" disabled={paper.questions.length === 0} onClick={() => printPaper({ ...paper, totalMarks: total }, withKey)}><Icon n="file" size={15} /> Print / PDF</button>
      </div>
    </div>
  );
}

/* ---------------- Lesson planner ---------------- */
export function LessonPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const [cls, setCls] = useState(11);
  const [subject, setSubject] = useState<SubjectId>('biology');
  const [chapterTitle, setChapterTitle] = useState('');
  const [topicTitle, setTopicTitle] = useState('');
  const [duration, setDuration] = useState('40 minutes');
  const tb = db.textbooks.find((t) => t.classLevel === cls && t.subjectId === subject && t.session === ctx.curriculumSession);
  const chapters = db.chapters.filter((c) => c.textbookId === tb?.id);
  const chapter = chapters.find((c) => c.title === chapterTitle) ?? chapters[0];
  const mine = db.lessonPlans.filter((l) => l.ownerId === user.id);
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState<string>('');

  const create = () => {
    const plan = generateLessonPlan(db, user.id, cls, subject, chapter?.title ?? chapterTitle, topicTitle || chapter?.topics[0]?.title || '', duration);
    ctx.update((d) => d.lessonPlans.push(plan), 'Lesson plan created — edit any section before class.');
  };

  return (
    <div className="fadein">
      <SectionTitle title="AI Lesson Planner" sub="Daily & weekly plans built from learning outcomes and definitions. Everything is editable before use (PRD §5.2)." />
      <div className="grid" style={{ gridTemplateColumns: '0.85fr 1.15fr', alignItems: 'start' }}>
        <div className="card card-pad">
          <label className="flabel">Class</label>
          <div className="tabs" style={{ marginBottom: 12 }}>{[9, 10, 11, 12].map((c) => <button key={c} className={`tab ${cls === c ? 'active' : ''}`} onClick={() => setCls(c)}>{c}</button>)}</div>
          <label className="flabel">Subject</label>
          <select className="input" value={subject} onChange={(e) => setSubject(e.target.value as SubjectId)} style={{ marginBottom: 12 }}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <label className="flabel">Chapter</label>
          <select className="input" value={chapter?.title ?? ''} onChange={(e) => setChapterTitle(e.target.value)} style={{ marginBottom: 12 }}>{chapters.map((c) => <option key={c.id} value={c.title}>{c.number}. {c.title}</option>)}</select>
          <label className="flabel">Topic</label>
          <select className="input" value={topicTitle} onChange={(e) => setTopicTitle(e.target.value)} style={{ marginBottom: 12 }}>
            <option value="">First topic (default)</option>
            {(chapter?.topics ?? []).map((t) => <option key={t.id} value={t.title}>{t.title}</option>)}
          </select>
          <label className="flabel">Duration</label>
          <select className="input" value={duration} onChange={(e) => setDuration(e.target.value)} style={{ marginBottom: 16 }}>
            <option>40 minutes</option><option>80 minutes (double period)</option><option>1 week (5 lessons)</option>
          </select>
          <button className="btn btn-p" style={{ width: '100%', justifyContent: 'center' }} onClick={create}><Icon n="spark" size={17} /> Generate lesson plan</button>
        </div>
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          {mine.length === 0 && <Empty icon="pen" title="No lesson plans yet" body="Generate one from the panel — objectives, starter, main activity, examples, homework and exit-ticket assessment will appear here, fully editable." />}
          {mine.slice().reverse().map((l) => (
            <div key={l.id} className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <b>{subjectName(l.subjectId)} · Class {l.classLevel} — {l.topicTitle}</b>
                <span className="chip">{l.duration}</span>
              </div>
              <p className="muted small" style={{ margin: '4px 0 10px' }}>{l.chapterTitle}</p>
              {([
                ['Learning objectives', l.objectives.join('\n')],
                ['Starter (5 min)', l.starter],
                ['Main activity', l.mainActivity],
                ['Examples', l.examples.join('\n• ')],
                ['Homework', l.homework],
                ['Assessment', l.assessment],
              ] as const).map(([label, val]) => (
                <div key={label} style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#4169F5', textTransform: 'uppercase', letterSpacing: '.05em' }}>{label}</div>
                  {editId === l.id + label ? (
                    <div style={{ display: 'flex', gap: 6, marginTop: 5 }}>
                      <textarea className="input" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} style={{ flex: 1 }} />
                      <button className="btn btn-p btn-sm" onClick={() => {
                        ctx.update((d) => { const p = d.lessonPlans.find((x) => x.id === l.id)!; const key = label === 'Starter (5 min)' ? 'starter' : label === 'Main activity' ? 'mainActivity' : label === 'Homework' ? 'homework' : label === 'Assessment' ? 'assessment' : label === 'Learning objectives' ? 'objectives' : 'examples'; if (key === 'objectives') p.objectives = draft.split('\n'); else if (key === 'examples') p.examples = draft.split('\n'); else (p as unknown as Record<string, string>)[key] = draft; }, 'Section updated.');
                        setEditId(null);
                      }}>Save</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                      <p style={{ margin: '3px 0 0', fontSize: 13.5, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{val}</p>
                      <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'start' }} onClick={() => { setEditId(l.id + label); setDraft(val); }}>Edit</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Evaluation ---------------- */
export function EvaluatePage(ctx: AppCtx) {
  const { db, user } = ctx;
  const [studentName, setStudentName] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [reference, setReference] = useState('');
  const [rubricText, setRubricText] = useState('key concept 1, key concept 2');
  const [studentAnswer, setStudentAnswer] = useState('');
  const [maxMarks, setMaxMarks] = useState(3);
  const [showNew, setShowNew] = useState(false);

  const evaluations = db.evaluations.filter((e) => e.teacherId === user.id || e.status === 'pending');
  const runAi = (e: Evaluation) => evaluateTypedAnswer(e.studentAnswer, e.referenceAnswer, e.rubric, Math.max(1, e.aiScore || 3) && e.rubric.length ? Math.round(3) : 3);
  void runAi;

  const scoreEval = (e: Evaluation, marks: number) => {
    const r = evaluateTypedAnswer(e.studentAnswer, e.referenceAnswer, e.rubric, marks);
    return r;
  };

  const grade = (e: Evaluation, final?: number) => {
    const r = scoreEval(e, 3);
    ctx.update((d) => {
      const ev = d.evaluations.find((x) => x.id === e.id)!;
      ev.aiScore = r.score; ev.aiFeedback = r.feedback; ev.confidence = r.confidence;
      ev.finalScore = final ?? r.score; ev.status = 'reviewed';
      d.audit.push({ id: uid(), actorId: user.id, action: 'evaluate_answer', detail: `${e.studentName}: AI ${r.score}/3 — final ${ev.finalScore}/3 (teacher ${final !== undefined ? 'override' : 'accepted AI'})`, createdAt: new Date().toISOString() });
    }, final !== undefined ? `Saved with teacher override: ${final}/3.` : `AI score accepted: ${r.score}/3.`);
  };

  const addManual = () => {
    if (!studentAnswer.trim() || !questionText.trim()) { ctx.toast('Write the question and the student answer first.'); return; }
    const rubric = rubricText.split(',').map((s) => s.trim()).filter(Boolean);
    const r = evaluateTypedAnswer(studentAnswer, reference, rubric, maxMarks);
    const ev: Evaluation = {
      id: uid(), teacherId: user.id, studentName: studentName || 'Student', questionText, referenceAnswer: reference || rubric.join('; '),
      rubric, studentAnswer, aiScore: r.score, aiFeedback: r.feedback, confidence: r.confidence, finalScore: null, status: 'pending', createdAt: new Date().toISOString(),
    };
    ctx.update((d) => d.evaluations.push(ev), `AI proposed ${r.score}/${maxMarks} (confidence ${Math.round(r.confidence * 100)}%) — review before finalising.`);
    setShowNew(false); setStudentAnswer(''); setQuestionText('');
  };

  const preview = useMemo(() => studentAnswer.trim() ? evaluateTypedAnswer(studentAnswer, reference, rubricText.split(',').map((s) => s.trim()).filter(Boolean), maxMarks) : null, [studentAnswer, reference, rubricText, maxMarks]);

  return (
    <div className="fadein">
      <SectionTitle title="Answer Evaluation" sub="Typed answers scored against reference answers and rubrics — valid alternative wording earns credit, partial marks are awarded, and you can always override. Handwriting recognition comes later, with confidence flags and teacher review (PRD §6)."
        right={<button className="btn btn-p btn-sm" onClick={() => setShowNew(!showNew)}><Icon n="pen" size={15} /> Evaluate a new answer</button>} />
      {showNew && (
        <div className="card card-pad" style={{ marginBottom: 18 }}>
          <div className="grid g2">
            <div>
              <label className="flabel">Student name</label><input className="input" value={studentName} onChange={(e) => setStudentName(e.target.value)} style={{ marginBottom: 10 }} />
              <label className="flabel">Question</label><textarea className="input" rows={2} value={questionText} onChange={(e) => setQuestionText(e.target.value)} style={{ marginBottom: 10 }} />
              <label className="flabel">Reference answer</label><textarea className="input" rows={2} value={reference} onChange={(e) => setReference(e.target.value)} style={{ marginBottom: 10 }} />
              <label className="flabel">Rubric concepts (comma-separated)</label><input className="input" value={rubricText} onChange={(e) => setRubricText(e.target.value)} style={{ marginBottom: 10 }} />
              <label className="flabel">Maximum marks</label><input className="input" type="number" min={1} max={10} value={maxMarks} onChange={(e) => setMaxMarks(Number(e.target.value))} />
            </div>
            <div>
              <label className="flabel">Student's typed answer</label>
              <textarea className="input" rows={6} value={studentAnswer} onChange={(e) => setStudentAnswer(e.target.value)} placeholder="Paste or type the student's answer…" style={{ marginBottom: 10 }} />
              {preview && (
                <div style={{ background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 12, padding: 13, fontSize: 13.5, lineHeight: 1.6 }}>
                  <b>Live AI proposal: {preview.score}/{maxMarks}</b> · confidence {Math.round(preview.confidence * 100)}%<br />
                  <span className="muted">Matched: {preview.matched.join('; ') || '—'} · Missing: {preview.missing.join('; ') || '—'}</span>
                </div>
              )}
            </div>
          </div>
          <button className="btn btn-p" style={{ marginTop: 14 }} onClick={addManual}>Add to review queue with AI proposal</button>
        </div>
      )}
      <div style={{ display: 'grid', gap: 14 }}>
        {evaluations.map((e) => {
          const r = evaluateTypedAnswer(e.studentAnswer, e.referenceAnswer, e.rubric, 3);
          const aiScore = e.aiScore || r.score;
          return (
            <div key={e.id} className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <b>{e.studentName}</b>
                <span className={`chip ${e.status === 'reviewed' ? 'chip-good' : 'chip-warn'}`}>{e.status === 'reviewed' ? `Final: ${e.finalScore}/3` : 'Pending teacher review'}</span>
              </div>
              <p style={{ margin: '8px 0 4px', fontSize: 14.5 }}><b>Q:</b> {e.questionText}</p>
              <p className="muted small" style={{ margin: '0 0 8px' }}><b>Reference:</b> {e.referenceAnswer} · <b>Rubric:</b> {e.rubric.join('; ')}</p>
              <div style={{ background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 12, padding: '11px 14px', fontSize: 14, lineHeight: 1.6 }}><b>Student:</b> “{e.studentAnswer}”</div>
              <div style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.6 }}>
                <span className="chip chip-violet">AI proposes {aiScore}/3</span>{' '}
                <span className={`chip ${r.confidence >= 0.65 ? 'chip-good' : 'chip-warn'}`}>confidence {Math.round((e.confidence || r.confidence) * 100)}%</span>{' '}
                <span className="muted">{e.aiFeedback || r.feedback}</span>
              </div>
              {e.status === 'pending' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button className="btn btn-p btn-sm" onClick={() => grade(e)}>Accept AI score</button>
                  {[0, 1, 1.5, 2, 2.5, 3].map((m) => <button key={m} className="btn btn-ghost btn-sm" onClick={() => grade(e, m)}>Override {m}/3</button>)}
                </div>
              )}
            </div>
          );
        })}
        {evaluations.length === 0 && <Empty icon="checkclip" title="Queue is empty" body="Typed answers from practice will land here for marking. You can also evaluate one manually with the button above." />}
      </div>
      <div className="card card-pad" style={{ marginTop: 18, background: 'linear-gradient(135deg,#101A35,#1d2f66)', color: '#fff', border: 0 }}>
        <b><Icon n="warn" size={16} /> Handwritten marking — later phase, never silent</b>
        <p className="small" style={{ color: '#B9C4E4', lineHeight: 1.6, margin: '6px 0 0' }}>Scanned answer sheets will go through OCR with page/question segmentation, rubric scoring, visible confidence, flagged unreadable regions and full teacher correction — and will not be marketed as board-equivalent until extensively validated (PRD §6.3).</p>
      </div>
    </div>
  );
}
