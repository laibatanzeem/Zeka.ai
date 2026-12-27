import React, { useMemo, useState } from 'react';
import { BarChart, Empty, Icon, LineChart, Ring, SectionTitle, Stat } from '../components/ui';
import type { AppCtx } from '../lib/context';
import { SUBJECTS, subjectName } from '../lib/curriculum';
import type { Attempt, Question, SubjectId, Topic } from '../lib/types';
import { uid } from '../lib/store';
import { askTutor, chapterNotes, SUGGESTED_PROMPTS } from '../lib/ai';
import { scoreObjective, evaluateTypedAnswer } from '../lib/scoring';
import { makeGenerated, makeGeneratedForChapter } from '../lib/genquestions';

/* ---------------- Dashboard ---------------- */
export function StudentDashboard(ctx: AppCtx) {
  const { db, user } = ctx;
  const mine = db.attempts.filter((a) => a.userId === user.id);
  const mcq = mine.filter((a) => a.mode !== 'typed');
  const acc = mcq.length ? Math.round((mcq.filter((a) => a.correct).length / mcq.length) * 100) : 0;
  const doneTopics = db.progress.filter((p) => p.userId === user.id && p.completed).length;
  const pending = mine.filter((a) => !a.synced).length;
  const recent = [...mine].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const daily = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const a of mine) { const d = new Date(a.createdAt).toISOString().slice(0, 10); byDay.set(d, (byDay.get(d) ?? 0) + 1); }
    return [...byDay.entries()].sort().slice(-7).map(([, v]) => v);
  }, [db.attempts]); // eslint-disable-line

  return (
    <div className="fadein">
      <div className="hero-dark" style={{ marginBottom: 20 }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="chip" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>Class {user.classLevel ?? ctx.contextClass} · Punjab Board</span>
          <h1 style={{ margin: '14px 0 6px', fontSize: 30 }}>Assalam-o-Alaikum, {user.name.split(' ')[0]} 👋</h1>
          <p style={{ color: '#B9C4E4', margin: 0, maxWidth: 560, lineHeight: 1.6 }}>Continue where you left off — your tutor, chapters and practice are all aligned to your textbook.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <button className="btn btn-p" onClick={() => ctx.go('tutor')}><Icon n="chat" size={17} /> Ask AI Tutor</button>
            <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }} onClick={() => ctx.go('practice')}><Icon n="clip" size={17} /> Practice MCQs</button>
            <button className="btn" style={{ background: '#fff', color: '#101A35' }} onClick={() => ctx.go('scan')}><Icon n="present" size={17} /> 📷 Scan a book page</button>
          </div>
        </div>
      </div>

      <div className="grid g4" style={{ marginBottom: 18 }}>
        <Stat icon="checkclip" label="Questions attempted" value={mine.length} sub={pending ? `${pending} waiting to sync` : 'All synced'} />
        <Stat icon="trend" label="MCQ accuracy" value={`${acc}%`} sub="Objective questions" color="#7657E8" />
        <Stat icon="book" label="Topics completed" value={doneTopics} sub="Across your subjects" color="#16a34a" />
        <Stat icon="download" label="Offline packs" value={db.downloads.filter((d) => d.userId === user.id).length} sub={ctx.online ? 'Online now' : 'Offline mode — packs available'} color="#d97706" />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.5fr 0.9fr' }}>
        <div className="card card-pad">
          <SectionTitle title="Your subjects" sub="Classes 9–12 · six subjects · board → textbook → chapter → topic" />
          <div className="grid g3">
            {SUBJECTS.map((s) => {
              const tb = db.textbooks.find((t) => t.subjectId === s.id && t.classLevel === (user.classLevel ?? ctx.contextClass) && t.session === ctx.curriculumSession);
              const chs = db.chapters.filter((c) => c.textbookId === tb?.id);
              const smine = mcq.filter((a) => a.subjectId === s.id);
              const sacc = smine.length ? Math.round((smine.filter((a) => a.correct).length / smine.length) * 100) : null;
              return (
                <button key={s.id} className="card" style={{ textAlign: 'left', padding: 18, cursor: 'pointer' }} onClick={() => { ctx.setContextSubject(s.id); ctx.go('learn', tb?.id); }}>
                  <span style={{ width: 44, height: 44, borderRadius: 13, background: s.hue + '18', color: s.hue, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}><Icon n={s.icon} size={23} /></span>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{s.name}</div>
                  <div className="muted small" style={{ lineHeight: 1.45, margin: '3px 0 8px' }}>{s.blurb}</div>
                  <span className="chip">{chs.length} chapters</span>{' '}
                  <span className={`chip ${sacc === null ? '' : sacc >= 60 ? 'chip-good' : 'chip-warn'}`}>{sacc === null ? 'Not started' : `${sacc}% accuracy`}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
          <div className="card card-pad" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <Ring pct={acc} label="accuracy" />
            <div>
              <b>Practice recommendation</b>
              <p className="muted small" style={{ lineHeight: 1.55, margin: '5px 0 10px' }}>{recommendation(db, user.id)}</p>
              <button className="btn btn-p btn-sm" onClick={() => ctx.go('practice')}>Start practice</button>
            </div>
          </div>
          <div className="card card-pad">
            <b>Activity (last 7 days)</b>
            <LineChart points={daily} />
          </div>
          <div className="card card-pad">
            <b>Recent activity</b>
            {recent.length === 0 ? <p className="muted small" style={{ marginTop: 8 }}>No attempts yet — your first practice set will appear here.</p>
              : recent.map((a) => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #EEF1FB', fontSize: 13.5 }}>
                  <span>{subjectName(a.subjectId)} · {a.chapterTitle}</span>
                  <span className={`chip ${a.correct === null ? 'chip-warn' : a.correct ? 'chip-good' : 'chip-bad'}`}>{a.correct === null ? 'Evaluate' : a.correct ? 'Correct' : 'Review'}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function recommendation(db: AppCtx['db'], userId: string): string {
  const mine = db.attempts.filter((a) => a.userId === userId && a.correct === false);
  if (!mine.length) return 'Answer a short practice set and Zekâ will spot your weak topics from real results — not guesswork.';
  const byTopic = new Map<string, number>();
  mine.forEach((a) => byTopic.set(a.topicTitle, (byTopic.get(a.topicTitle) ?? 0) + 1));
  const [topic] = [...byTopic.entries()].sort((a, b) => b[1] - a[1])[0];
  return `You missed most questions on “${topic}”. Revisit that topic in Learn, then retry its MCQs.`;
}

/* ---------------- Learn ---------------- */
export function LearnPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const cls = ctx.contextClass;
  const subject = ctx.contextSubject === 'all' ? (SUBJECTS[0].id as SubjectId) : ctx.contextSubject;
  const tb = db.textbooks.find((t) => t.classLevel === cls && t.subjectId === subject && t.session === ctx.curriculumSession);
  const chapters = db.chapters.filter((c) => c.textbookId === tb?.id).sort((a, b) => a.number - b.number);
  const [openCh, setOpenCh] = useState<string | undefined>(undefined);
  const [notesFor, setNotesFor] = useState<string | null>(null);
  const isDone = (topicId: string) => db.progress.some((p) => p.userId === user.id && p.topicId === topicId && p.completed);
  const toggleTopic = (topic: Topic) =>
    ctx.update((d) => {
      const ex = d.progress.find((p) => p.userId === user.id && p.topicId === topic.id);
      if (ex) ex.completed = !ex.completed; else d.progress.push({ userId: user.id, topicId: topic.id, completed: true, updatedAt: new Date().toISOString() });
    }, 'Progress saved');

  const downloadPack = () => {
    const qs = db.questions.filter((q) => q.classLevel === cls && q.subjectId === subject).length;
    ctx.update((d) => {
      d.downloads = d.downloads.filter((x) => !(x.userId === user.id && x.subjectId === subject && x.classLevel === cls));
      d.downloads.push({ id: uid(), userId: user.id, subjectId: subject, classLevel: cls, label: `${subjectName(subject)} — Class ${cls} offline pack`, sizeKb: 640 + chapters.length * 180, chapters: chapters.length, questions: qs, createdAt: new Date().toISOString() });
    }, `${subjectName(subject)} pack downloaded — available offline.`);
  };

  return (
    <div className="fadein">
      <SectionTitle title="Learn" sub="Textbook-aligned chapters and topics. Nothing is hard-coded — open a subject to see its board structure."
        right={<span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="btn btn-navy btn-sm" onClick={() => ctx.go('scan')}><Icon n="present" size={15} /> 📷 Scan a page instead</button><button className="btn btn-p btn-sm" onClick={downloadPack}><Icon n="download" size={16} /> Download offline pack</button></span>} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {[9, 10, 11, 12].map((c) => <button key={c} className={`tab ${cls === c ? 'active' : ''}`} onClick={() => ctx.setContextClass(c)}>Class {c}</button>)}
      </div>
      <div className="tabs">
        {SUBJECTS.map((s) => <button key={s.id} className={`tab ${subject === s.id ? 'active' : ''}`} onClick={() => ctx.setContextSubject(s.id)}>{s.name}</button>)}
      </div>
      <p className="muted small" style={{ marginTop: -6, marginBottom: 14 }}>Pakistan → Punjab Board → {cls <= 10 ? 'Secondary' : 'Higher Secondary'} → Class {cls} → {subjectName(subject)} → {tb?.edition}</p>

      {notesFor && chapters.find((c) => c.id === notesFor) && (
        <div className="modal-bg" onClick={() => setNotesFor(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div><h3 style={{ margin: '0 0 4px' }}>Chapter {chapters.find((c) => c.id === notesFor)?.number}: {chapters.find((c) => c.id === notesFor)?.title}</h3>
                <p className="muted small" style={{ margin: 0 }}>Study notes assembled from the knowledge base for this chapter.</p>
                {chapters.find((c) => c.id === notesFor)?.removedFromExam && <p className="small" style={{ margin: '6px 0 0', color: '#991B1B' }}><b>Note:</b> this chapter is removed entirely from the BISE 2027 scope (PECTAA 2026–27 smart syllabus, Notif. 1238) — read for understanding; it will not be asked in the 2027 paper.</p>}
                {(chapters.find((c) => c.id === notesFor)?.excludedTopics?.length ?? 0) > 0 && <p className="small muted" style={{ margin: '6px 0 0' }}>Some topics in this chapter are excluded from BISE 2027 — see the amber box in the chapter's topic list.</p>}</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setNotesFor(null)}>Close</button>
            </div>
            {chapterNotes(db, chapters.find((c) => c.id === notesFor)!).map((n) => (
              <div key={n.topic} style={{ marginTop: 18 }}>
                <h4 style={{ margin: '0 0 6px', color: '#4169F5' }}>{n.topic}</h4>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65, fontSize: 14.5 }}>{n.body}</div>
              </div>
            ))}
            <button className="btn btn-p" style={{ marginTop: 20 }} onClick={() => { setNotesFor(null); ctx.setContextSubject(subject); ctx.go('practice'); }}>Practice this chapter</button>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gap: 12 }}>
        {chapters.map((ch) => {
          const done = ch.topics.filter((t) => isDone(t.id)).length;
          const qs = db.questions.filter((q) => q.chapterId === ch.id).length;
          const open = openCh === ch.id;
          return (
            <div key={ch.id} className="card card-pad" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 13, alignItems: 'center' }}>
                  <span style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg,#4169F5,#7657E8)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{ch.number}</span>
                  <div>
                    <b style={{ fontSize: 16 }}>{ch.title}</b>{ch.removedFromExam ? <span className="chip" style={{ marginLeft: 8, background: '#FEE2E2', color: '#991B1B' }}>Not in BISE 2027</span> : ch.isNew ? <span className="chip chip-violet" style={{ marginLeft: 8 }}>New in 2026–27</span> : ch.revisedNote && <span className="chip chip-blue" style={{ marginLeft: 8 }}>Revised 2026–27</span>}
                    <div className="muted small">{ch.topics.length} topics · {qs} practice questions · {done}/{ch.topics.length} completed</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setNotesFor(ch.id)}><Icon n="book" size={15} /> Study notes</button>
                  <button className="btn btn-p btn-sm" onClick={() => ctx.go('practice', ch.id)}>📝 Chapter test</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => ctx.go('tutor')}>Ask tutor</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setOpenCh(open ? undefined : ch.id)}>{open ? 'Hide topics' : 'Topics'} <Icon n="chev" size={15} /></button>
                </div>
              </div>
              <div className="bar" style={{ marginTop: 12 }}><i style={{ width: `${ch.topics.length ? (done / ch.topics.length) * 100 : 0}%` }} /></div>
              {open && (
                <div style={{ marginTop: 14, display: 'grid', gap: 9 }}>
                  {ch.removedFromExam && (
                    <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 14px', fontSize: 13.5, lineHeight: 1.6 }}>
                      <b style={{ color: '#991B1B' }}>Removed entirely for BISE 2027.</b> Under the PECTAA 2026–27 smart syllabus (Notification 1238, 6 Nov 2026) this chapter will <b>not</b> be asked in the 2027 board paper. It remains in your PCTB textbook — study it for understanding if your teacher covers it.
                    </div>
                  )}
                  {ch.excludedTopics && ch.excludedTopics.length > 0 && (
                    <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: '12px 14px', fontSize: 13.5, lineHeight: 1.6 }}>
                      <b>Excluded from BISE 2027</b> <span className="muted">(PECTAA 2026–27 smart syllabus, Notif. 1238 — specific exercise questions are also excluded):</span>
                      <ul style={{ margin: '6px 0', paddingLeft: 18 }}>{ch.excludedTopics.map((x) => <li key={x} style={{ textDecoration: 'line-through' }}>{x}</li>)}</ul>
                      <span className="muted">Everything else in this chapter remains examinable.</span>
                    </div>
                  )}
                  {ch.topics.map((t) => (
                    <div key={t.id} style={{ background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 12, padding: '12px 14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                        <b>{t.title}</b>
                        <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span className="chip"><Icon n="clock" size={12} /> {t.minutes} min</span>
                          <button className={`btn btn-sm ${isDone(t.id) ? 'btn-navy' : 'btn-p'}`} onClick={() => toggleTopic(t)}>{isDone(t.id) ? '✓ Completed' : 'Mark complete'}</button>
                        </span>
                      </div>
                      <ul className="muted small" style={{ margin: '7px 0 0', paddingLeft: 18, lineHeight: 1.6 }}>{t.outcomes.map((o, i) => <li key={i}>{o}</li>)}</ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {chapters.length === 0 && <Empty title="No chapters yet" body="This textbook has no published chapters. An administrator can add them in Admin → Curriculum." />}
      </div>
    </div>
  );
}

/* ---------------- Tutor ---------------- */
export function TutorPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const subject = ctx.contextSubject === 'all' ? 'physics' as SubjectId : ctx.contextSubject;
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [threadId, setThreadId] = useState<string | undefined>(
    db.tutorThreads.filter((t) => t.userId === user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]?.id
  );
  const thread = db.tutorThreads.find((t) => t.id === threadId);
  const messages = thread?.messages ?? [];

  const newThread = () => {
    const id = uid();
    ctx.update((d) => d.tutorThreads.push({ id, userId: user.id, subjectId: subject, classLevel: ctx.contextClass, language: ctx.language, title: 'New tutoring session', messages: [], updatedAt: new Date().toISOString() }));
    setThreadId(id);
  };
  React.useEffect(() => { if (!threadId) newThread(); }, []); // eslint-disable-line

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy || !threadId) return;
    setQuery(''); setBusy(true);
    ctx.update((d) => {
      const t = d.tutorThreads.find((x) => x.id === threadId)!;
      t.messages.push({ role: 'user', text: q, createdAt: new Date().toISOString() });
      if (t.title === 'New tutoring session') t.title = q.slice(0, 48);
      t.updatedAt = new Date().toISOString();
    });
    const res = await askTutor(db, q, { classLevel: ctx.contextClass, subjectId: subject, language: ctx.language }, ctx.online);
    ctx.update((d) => {
      const t = d.tutorThreads.find((x) => x.id === threadId)!;
      t.messages.push({ role: 'assistant', text: res.text, sources: res.sources, confidence: res.confidence, provider: res.provider, createdAt: new Date().toISOString() });
      const u = d.aiUsage.find((x) => x.provider === res.provider);
      if (u) { u.calls += 1; u.tokensEst += Math.round(q.length * 2.2); } else d.aiUsage.push({ provider: res.provider, calls: 1, tokensEst: Math.round(q.length * 2.2) });
      t.updatedAt = new Date().toISOString();
    });
    setBusy(false);
  };

  const md = (text: string) => text.split('\n').map((line, i) => {
    const html = line.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
    return <p key={i} dangerouslySetInnerHTML={{ __html: html || '&nbsp;' }} style={{ margin: '0 0 6px' }} />;
  });

  return (
    <div className="fadein">
      <SectionTitle title="AI Tutor" sub="Curriculum-grounded answers with sources. Switch language, stay in your chapter context, and report anything inaccurate."
        right={<button className="btn btn-ghost btn-sm" onClick={newThread}><Icon n="chat" size={15} /> New session</button>} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {SUBJECTS.map((s) => <button key={s.id} className={`tab ${subject === s.id ? 'active' : ''}`} onClick={() => ctx.setContextSubject(s.id)}>{s.name}</button>)}
        <span style={{ alignSelf: 'center' }} className="muted small">Class</span>
        {[9, 10, 11, 12].map((c) => <button key={c} className={`tab ${ctx.contextClass === c ? 'active' : ''}`} onClick={() => ctx.setContextClass(c)}>{c}</button>)}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <button className="btn btn-p btn-sm" onClick={() => send(`Create a practice test from ${subjectName(subject)} Class ${ctx.contextClass}`)}><Icon n="clip" size={15} /> 📝 Create a test from this subject</button>
        <button className="btn btn-ghost btn-sm" onClick={() => send(`Explain the most important topic of ${subjectName(subject)} Class ${ctx.contextClass} with an example`)}>Explain a key topic</button>
        <button className="btn btn-ghost btn-sm" onClick={() => send(`Give me the formula sheet for ${subjectName(subject)} Class ${ctx.contextClass}`)}>Formula sheet</button>
      </div>

      <div className="card" style={{ minHeight: 380, padding: 20, display: 'flex', flexDirection: 'column' }}>
        {messages.length === 0 && !busy && (
          <div style={{ textAlign: 'center', padding: '26px 10px' }}>
            <div style={{ color: '#4169F5', marginBottom: 8 }}><Icon n="bot" size={42} /></div>
            <h3 style={{ margin: '4px 0 6px' }}>Ask about {subjectName(subject)}, Class {ctx.contextClass}</h3>
            <p className="muted" style={{ maxWidth: 520, margin: '0 auto', lineHeight: 1.6 }}>Answers are retrieved from your textbook knowledge base first, then explained step by step. If retrieval is weak, Zekâ says so instead of inventing a reference.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 16 }}>
              {SUGGESTED_PROMPTS.map((p) => <button key={p} className="chip chip-blue" style={{ padding: '8px 14px', cursor: 'pointer', border: 0 }} onClick={() => send(p)}>{p}</button>)}
            </div>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div className={`msg ${m.role === 'user' ? 'msg-u' : 'msg-a'} ${ctx.language === 'ur' && m.role === 'assistant' ? 'rtl' : ''}`}>
                {m.role === 'user' ? m.text : md(m.text)}
              </div>
              {m.role === 'assistant' && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6, flexWrap: 'wrap', fontSize: 12 }}>
                  <span className="chip">{m.provider}</span>
                  <span className={`chip ${m.confidence && m.confidence >= 0.6 ? 'chip-good' : 'chip-warn'}`}>confidence {Math.round((m.confidence ?? 0) * 100)}%</span>
                  {m.sources?.map((s) => <span key={s} className="chip chip-blue">{s}</span>)}
                  <button className="btn btn-ghost btn-sm" style={{ padding: '4px 10px' }} onClick={() => {
                    ctx.update((d) => { const t = d.tutorThreads.find((x) => x.id === threadId); if (t) t.messages[i].flagged = true; d.audit.push({ id: uid(), actorId: user.id, action: 'flag_tutor_response', detail: 'Student flagged an AI response for review.', createdAt: new Date().toISOString() }); }, 'Reported — our team will review this answer.');
                  }}><Icon n="flag" size={13} /> {m.flagged ? 'Reported' : 'Report'}</button>
                </div>
              )}
            </div>
          ))}
          {busy && <div className="msg msg-a"><span className="spin" style={{ borderTopColor: '#4169F5', borderColor: '#c7d2fe', borderTop: '2px solid #4169F5' }} /> &nbsp;Retrieving from your textbook and thinking…</div>}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(query); }} style={{ display: 'flex', gap: 10, marginTop: 18 }}>
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={ctx.language === 'roman' ? `Poochhen: ${subjectName(subject)} ke baare me…` : ctx.language === 'ur' ? 'اپنا سوال لکھیں…' : `Ask about ${subjectName(subject)}…`} />
          <button className="btn btn-p" disabled={busy || !query.trim()} type="submit">Ask</button>
        </form>
        <p className="muted small" style={{ marginTop: 10 }}>{ctx.online ? 'Online — complex questions route to the cloud provider when configured; otherwise answered locally.' : 'Offline — answered by the on-device knowledge engine from downloaded material.'}</p>
      </div>
    </div>
  );
}

/* ---------------- Practice ---------------- */
export function PracticePage(ctx: AppCtx) {
  const { db, user } = ctx;
  const cls = ctx.contextClass;
  const subject = (ctx.contextSubject === 'all' ? 'physics' : ctx.contextSubject) as SubjectId;
  const [pool, setPool] = useState<Question[] | null>(null);
  const [phase, setPhase] = useState<'mcq' | 'written'>('written');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<{ ok: boolean | null; feedback: string; points: number } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [timed, setTimed] = useState(false);
  const [poolChapter, setPoolChapter] = useState<string | undefined>(undefined);

  const mcqQs = pool?.filter((q) => q.type === 'mcq') ?? [];
  const writtenQs = pool?.filter((q) => q.type !== 'mcq') ?? [];
  const answeredCount = mcqQs.filter((q) => answers[q.id]).length;
  const mcqScore = mcqQs.filter((q) => scoreObjective(answers[q.id] ?? '', q.answer)).length;

  React.useEffect(() => {
    if (!pool || !timed || result || (phase === 'mcq' && mcqSubmitted)) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [pool, timed, result, phase, mcqSubmitted]);

  const beginPool = (qs: Question[], ph: 'mcq' | 'written', label?: string) => {
    setPool(qs); setPhase(ph); setAnswers({}); setMcqSubmitted(false);
    setIdx(0); setTyped(''); setResult(null); setSeconds(0); setPoolChapter(label);
  };

  /** At least 10 MCQs per test: bank first, topic-guide generation tops up. */
  const buildMcqSet = (classLevel: number, subjectId: SubjectId, chapterTitles: string[], target = 10): Question[] => {
    const bank = db.questions.filter((q) => q.type === 'mcq' && q.classLevel === classLevel && q.subjectId === subjectId && (chapterTitles.length === 0 || chapterTitles.includes(q.chapterTitle)));
    const picked = [...bank].sort(() => Math.random() - 0.5).slice(0, Math.max(target, Math.min(bank.length, 15)));
    if (picked.length >= target) return picked;
    const extra = makeGenerated(db, { classLevel, subjectId, chapterTitles, type: 'mcq', count: target - picked.length });
    return [...picked, ...extra];
  };

  const buildWrittenSet = (classLevel: number, subjectId: SubjectId, chapterTitles: string[], target = 3): Question[] => {
    const bank = db.questions.filter((q) => q.type !== 'mcq' && q.classLevel === classLevel && q.subjectId === subjectId && (chapterTitles.length === 0 || chapterTitles.includes(q.chapterTitle)));
    const picked = [...bank].sort(() => Math.random() - 0.5).slice(0, target);
    if (picked.length >= target) return picked;
    return [...picked, ...makeGenerated(db, { classLevel, subjectId, chapterTitles, type: 'short', count: target - picked.length })];
  };

  // Arriving from Learn "Chapter test" or Scan & Learn "Take this test": start immediately, ≥10 MCQs.
  React.useEffect(() => {
    if (!ctx.param || pool) return;
    if (ctx.param.startsWith('upload:')) {
      const docTitle = ctx.param.slice('upload:'.length);
      const bank = db.questions.filter((q) => q.chapterTitle === `Uploaded: ${docTitle}`.slice(0, 90) || q.chapterTitle.includes(docTitle));
      const mcqs0 = bank.filter((q) => q.type === 'mcq');
      const written0 = bank.filter((q) => q.type !== 'mcq');
      const ref = bank[0];
      const mcqs = mcqs0.length >= 10 ? mcqs0 : [...mcqs0, ...makeGenerated(db, { classLevel: ref?.classLevel ?? cls, subjectId: ref?.subjectId ?? subject, chapterTitles: [], type: 'mcq', count: 10 - mcqs0.length })];
      if (mcqs.length) { beginPool([...mcqs, ...written0], 'mcq', `Uploaded notes · ${docTitle}`); ctx.toast(`Test from your notes ready (${mcqs.length} MCQs${written0.length ? ` + ${written0.length} written` : ''}).`); }
      return;
    }
    const ch = db.chapters.find((c) => c.id === ctx.param);
    if (!ch) return;
    const tb = db.textbooks.find((t) => t.id === ch.textbookId);
    if (!tb) return;
    const mcqs = buildMcqSet(tb.classLevel, tb.subjectId, [ch.title], 10).map((q) => ({ ...q, chapterId: q.chapterId || ch.id }));
    const written = buildWrittenSet(tb.classLevel, tb.subjectId, [ch.title], 2);
    beginPool([...mcqs, ...written], 'mcq', ch.title);
    ctx.toast(`Chapter test ready: “${ch.title}” (${mcqs.length} MCQs + ${written.length} written).`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = (mode: 'mcq' | 'typed' | 'mixed') => {
    if (mode === 'mcq') beginPool(buildMcqSet(cls, subject, [], 10), 'mcq');
    else if (mode === 'typed') beginPool(buildWrittenSet(cls, subject, [], 5), 'written');
    else beginPool([...buildMcqSet(cls, subject, [], 10), ...buildWrittenSet(cls, subject, [], 3)], 'mcq');
  };

  const exitTest = () => {
    setPool(null); setPhase('written'); setAnswers({}); setMcqSubmitted(false); setPoolChapter(undefined);
    if (ctx.param) ctx.go('practice');
  };

  const submitMcqList = () => {
    const attempts: Attempt[] = mcqQs.map((q) => {
      const given = answers[q.id] ?? '';
      const ok = scoreObjective(given, q.answer);
      return {
        id: uid(), userId: user.id, questionId: q.id, subjectId: q.subjectId, classLevel: q.classLevel,
        chapterTitle: q.chapterTitle, topicTitle: q.topicTitle, given, correct: ok,
        score: ok ? q.marks : 0, maxMarks: q.marks, feedback: q.explanation, mode: 'test', synced: ctx.online, createdAt: new Date().toISOString(),
      };
    });
    ctx.update((d) => { d.attempts.push(...attempts); });
    setMcqSubmitted(true);
    ctx.toast(`MCQ test submitted — you scored ${mcqScore}/${mcqQs.length}.`);
  };

  const submitWritten = () => {
    const q = writtenQs[idx];
    if (!q) return;
    const ev = evaluateTypedAnswer(typed, q.answer, q.rubric, q.marks);
    const attempt: Attempt = {
      id: uid(), userId: user.id, questionId: q.id, subjectId: q.subjectId, classLevel: q.classLevel,
      chapterTitle: q.chapterTitle, topicTitle: q.topicTitle, given: typed, correct: ev.coverage >= 0.6,
      score: ev.score, maxMarks: q.marks, feedback: ev.feedback, mode: 'typed', synced: ctx.online, createdAt: new Date().toISOString(),
    };
    ctx.update((d) => { d.attempts.push(attempt); });
    setResult({ ok: ev.coverage >= 0.6, feedback: ev.feedback, points: ev.score });
  };

  /* ---------- start screen ---------- */
  if (!pool) {
    const mcqInBank = db.questions.filter((q) => q.classLevel === cls && q.subjectId === subject && q.type === 'mcq').length;
    const typedInBank = db.questions.filter((q) => q.classLevel === cls && q.subjectId === subject && q.type !== 'mcq').length;
    return (
      <div className="fadein">
        <SectionTitle title="Examination & Practice Lab" sub="MCQ tests are a full choosable list — at least 10 questions, answered in one go. Written questions get rubric feedback." />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          {[9, 10, 11, 12].map((c) => <button key={c} className={`tab ${cls === c ? 'active' : ''}`} onClick={() => ctx.setContextClass(c)}>Class {c}</button>)}
        </div>
        <div className="tabs">{SUBJECTS.map((s) => <button key={s.id} className={`tab ${subject === s.id ? 'active' : ''}`} onClick={() => ctx.setContextSubject(s.id)}>{s.name}</button>)}</div>
        <div className="grid g3">
          {[
            { t: 'MCQ Test', n: `${Math.max(10, mcqInBank)} MCQs`, d: 'One choosable list, A–D options, instant marking + explanations at the end.', m: 'mcq' as const, icon: 'clip' },
            { t: 'Written Answers', n: `${typedInBank} in bank`, d: 'Short, long, numerical & conceptual — rubric scored with feedback.', m: 'typed' as const, icon: 'pen' },
            { t: 'Mixed Test', n: '10 MCQs + written', d: 'Board-style mixture: MCQ list first, then written questions.', m: 'mixed' as const, icon: 'layers' },
          ].map((c) => (
            <div key={c.t} className="card card-pad">
              <div style={{ color: '#4169F5' }}><Icon n={c.icon} size={28} /></div>
              <h3 style={{ margin: '10px 0 4px' }}>{c.t}</h3>
              <p className="muted small" style={{ lineHeight: 1.55, minHeight: 40 }}>{c.d}</p>
              <span className="chip">{c.n}</span>
              <div style={{ marginTop: 14 }}><button className="btn btn-p btn-sm" onClick={() => { setTimed(false); start(c.m); }}>Start</button></div>
            </div>
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 14 }}>
          {ctx.online ? 'Online — attempts save instantly.' : 'Offline — practice still works; attempts sync when you reconnect.'}
          {' '}Every MCQ test has at least 10 questions (topic-guide questions top up a thin bank automatically).
        </p>
        <button className="btn btn-ghost btn-sm" onClick={() => { setTimed(true); start('mixed'); }}><Icon n="clock" size={15} /> Start timed mixed test</button>
      </div>
    );
  }

  /* ---------- MCQ list test (choosable options, submit at end) ---------- */
  if (phase === 'mcq') {
    return (
      <div className="fadein" style={{ maxWidth: 840, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <span className="chip chip-blue">{poolChapter ?? `${subjectName(subject)} · Class ${cls}`}</span>
          <span className="chip">{mcqQs.length} MCQs · {answeredCount} answered</span>
          {timed && <span className="chip chip-warn"><Icon n="clock" size={13} /> {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}
          <button className="btn btn-ghost btn-sm" onClick={exitTest}>Exit test</button>
        </div>
        <div className="bar" style={{ marginBottom: 16 }}><i style={{ width: `${mcqQs.length ? (answeredCount / mcqQs.length) * 100 : 0}%` }} /></div>

        {mcqSubmitted && (
          <div className="card card-pad fadein" style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 16, background: 'linear-gradient(135deg,#101A35,#1d2f66)', color: '#fff', border: 0 }}>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{mcqScore}<span style={{ fontSize: 18, color: '#AEBCE0' }}>/{mcqQs.length}</span></div>
            <div>
              <b>{mcqScore === mcqQs.length ? 'Perfect — mashallah! 🎉' : mcqScore / mcqQs.length >= 0.6 ? 'Good work — review the misses below.' : 'Keep going — review each explanation below.'}</b>
              <div className="small" style={{ color: '#B9C4E4', marginTop: 2 }}>Correct answers are marked green, your mistakes red, with explanations under every question.</div>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gap: 12 }}>
          {mcqQs.map((q, i) => {
            const chosen = answers[q.id] ?? '';
            const isRight = mcqSubmitted && scoreObjective(chosen, q.answer);
            return (
              <div key={q.id + i} className="card card-pad">
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  <span className="chip chip-blue">Q{i + 1}</span>
                  <span className="chip">{q.chapterTitle} · {q.topicTitle}</span>
                  <span className="chip chip-violet">{q.difficulty}</span>
                  {mcqSubmitted && <span className={`chip ${isRight ? 'chip-good' : 'chip-bad'}`}>{isRight ? '✓ Correct' : chosen ? '✗ Wrong' : 'Skipped'}</span>}
                </div>
                <p style={{ margin: '0 0 12px', lineHeight: 1.55, fontWeight: 650, fontSize: 15.5 }}>{q.text}</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 8 }}>
                  {q.options!.map((o, oi) => {
                    let clsName = 'opt';
                    if (mcqSubmitted && o === q.answer) clsName += ' right';
                    else if (mcqSubmitted && chosen === o) clsName += ' wrong';
                    else if (!mcqSubmitted && chosen === o) clsName += ' sel';
                    return (
                      <button key={o} className={clsName} style={{ marginBottom: 0 }} disabled={mcqSubmitted} onClick={() => setAnswers({ ...answers, [q.id]: o })}>
                        <b>{String.fromCharCode(65 + oi)}.</b> {o}
                      </button>
                    );
                  })}
                </div>
                {mcqSubmitted && (
                  <p className="small" style={{ margin: '10px 0 0', lineHeight: 1.6, background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 10, padding: '9px 12px' }}>
                    <b>Answer: {q.answer}.</b> <span className="muted">{q.explanation}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap', position: 'sticky', bottom: 12 }}>
          {!mcqSubmitted ? (
            <button className="btn btn-p" disabled={answeredCount === 0} onClick={submitMcqList}>
              <Icon n="ok" size={16} /> Submit test · {answeredCount}/{mcqQs.length} answered
            </button>
          ) : (
            <>
              <button className="btn btn-navy" onClick={() => {
                if (writtenQs.length) { setPhase('written'); setIdx(0); setTyped(''); setResult(null); window.scrollTo({ top: 0 }); }
                else { exitTest(); ctx.toast('MCQ test saved — see Progress.'); ctx.go('progress'); }
              }}>{writtenQs.length ? `Continue to written questions (${writtenQs.length}) →` : 'See my progress →'}</button>
              <button className="btn btn-ghost" onClick={() => { setAnswers({}); setMcqSubmitted(false); setSeconds(0); window.scrollTo({ top: 0 }); }}>Retake this test</button>
            </>
          )}
        </div>
        {!ctx.online && <p className="chip chip-warn" style={{ marginTop: 12 }}><Icon n="wifioff" size={13} /> Offline — results save on-device and sync later.</p>}
      </div>
    );
  }

  /* ---------- written questions (one by one) ---------- */
  const q = writtenQs[idx];
  if (!q) {
    return (
      <div className="fadein" style={{ maxWidth: 700, margin: '0 auto' }}>
        <div className="card card-pad" style={{ textAlign: 'center', padding: 36 }}>
          <h3 style={{ marginTop: 0 }}>No written questions in this test</h3>
          <p className="muted">This test was MCQ-only.</p>
          <button className="btn btn-p" onClick={() => { exitTest(); ctx.go('progress'); }}>See my progress</button>
        </div>
      </div>
    );
  }
  const lastWritten = idx === writtenQs.length - 1;
  return (
    <div className="fadein" style={{ maxWidth: 780, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
        <span className="chip chip-violet">Written section</span>
        <span className="chip">Question {idx + 1} of {writtenQs.length}</span>
        {timed && <span className="chip chip-warn"><Icon n="clock" size={13} /> {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}
        <button className="btn btn-ghost btn-sm" onClick={exitTest}>Exit test</button>
      </div>
      <div className="bar" style={{ marginBottom: 18 }}><i style={{ width: `${((idx + (result ? 1 : 0)) / writtenQs.length) * 100}%` }} /></div>
      <div className="card card-pad">
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          <span className="chip">{q.type.toUpperCase()}</span><span className="chip">{q.marks} mark{q.marks !== 1 ? 's' : ''}</span>
          <span className="chip">{q.chapterTitle} · {q.topicTitle}</span><span className="chip chip-violet">{q.difficulty}</span>
        </div>
        <h3 style={{ marginTop: 0, lineHeight: 1.5 }}>{q.text}</h3>
        <textarea className="input" rows={5} value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!result} placeholder="Write your answer in your own words — key concepts earn the marks, not exact wording…" />
        {result ? (
          <div style={{ background: result.ok ? '#F0FDF4' : '#FFF7ED', border: `1.5px solid ${result.ok ? '#86EFAC' : '#FDBA74'}`, borderRadius: 14, padding: '14px 16px', marginTop: 8 }}>
            <b>{result.ok ? '✓ Correct' : '◐ Review'} — {result.points}/{q.marks} mark(s)</b>
            <p style={{ margin: '7px 0 3px', lineHeight: 1.6 }}>{result.feedback}</p>
            <p className="muted small" style={{ margin: 0 }}>Reference answer: {q.answer}</p>
          </div>
        ) : (
          <button className="btn btn-p" style={{ marginTop: 16 }} disabled={typed.trim().length < 3} onClick={submitWritten}>Submit answer</button>
        )}
        {result && (
          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            <button className="btn btn-navy" onClick={() => {
              if (lastWritten) { exitTest(); ctx.toast('Test complete — see Progress for your results.'); ctx.go('progress'); }
              else { setIdx(idx + 1); setTyped(''); setResult(null); }
            }}>{lastWritten ? 'See my progress' : 'Next question'}</button>
            {mcqQs.length > 0 && <button className="btn btn-ghost" onClick={() => { setPhase('mcq'); window.scrollTo({ top: 0 }); }}>← MCQ results</button>}
          </div>
        )}
      </div>
      {!ctx.online && <p className="chip chip-warn" style={{ marginTop: 12 }}><Icon n="wifioff" size={13} /> Offline — this attempt will sync when you reconnect.</p>}
    </div>
  );
}

/* ---------------- Progress ---------------- */
export function ProgressPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const mine = db.attempts.filter((a) => a.userId === user.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const scored = mine.filter((a) => a.correct !== null);
  const acc = scored.length ? Math.round((scored.filter((a) => a.correct).length / scored.length) * 100) : 0;
  const bySubject = SUBJECTS.map((s) => {
    const ms = scored.filter((a) => a.subjectId === s.id);
    return { label: s.name, value: ms.length ? Math.round((ms.filter((a) => a.correct).length / ms.length) * 100) : 0 };
  });
  const levels = mine.map((a) => (a.maxMarks ? Math.round((a.score / a.maxMarks) * 100) : 0));
  const wrongs = mine.filter((a) => a.correct === false);
  const weak = useMemo(() => {
    const m = new Map<string, { n: number; subject: string }>();
    wrongs.forEach((a) => { const cur = m.get(a.topicTitle) ?? { n: 0, subject: subjectName(a.subjectId) }; cur.n++; m.set(a.topicTitle, cur); });
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 5);
  }, [mine.length]); // eslint-disable-line

  return (
    <div className="fadein">
      <SectionTitle title="My Progress" sub="Built from your actual learning activity — attempted questions, accuracy, completion and improvement over time." />
      <div className="grid g4" style={{ marginBottom: 18 }}>
        <Stat icon="clip" label="Attempted" value={mine.length} sub="Questions answered" />
        <Stat icon="trend" label="Overall accuracy" value={`${acc}%`} sub="Objective + written" color="#7657E8" />
        <Stat icon="book" label="Topics completed" value={db.progress.filter((p) => p.userId === user.id && p.completed).length} sub="Ticked in Learn" color="#16a34a" />
        <Stat icon="download" label="Offline packs" value={db.downloads.filter((d) => d.userId === user.id).length} sub={mine.some((a) => !a.synced) ? 'Some attempts awaiting sync' : 'Everything synced'} color="#d97706" />
      </div>
      <div className="grid" style={{ gridTemplateColumns: '1.3fr 0.8fr' }}>
        <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
          <div className="card card-pad"><b>Accuracy by subject (%)</b><BarChart data={bySubject} /></div>
          <div className="card card-pad"><b>Score trend per attempt (%)</b><div style={{ marginTop: 10 }}><LineChart points={levels} /></div></div>
          <div className="card card-pad">
            <b>Recent attempts</b>
            {mine.length === 0 ? <p className="muted small" style={{ marginTop: 8 }}>No attempts yet. <button className="btn btn-p btn-sm" style={{ marginLeft: 6 }} onClick={() => ctx.go('practice')}>Start practice</button></p>
              : [...mine].reverse().slice(0, 12).map((a) => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '9px 0', borderBottom: '1px solid #EEF1FB', fontSize: 13.5, flexWrap: 'wrap' }}>
                  <span><b>{subjectName(a.subjectId)}</b> · {a.chapterTitle} <span className="muted">({a.topicTitle})</span></span>
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className="chip">{a.score}/{a.maxMarks}</span>
                    <span className={`chip ${a.correct ? 'chip-good' : 'chip-bad'}`}>{a.correct ? 'Correct' : 'Review'}</span>
                    {!a.synced && <span className="chip chip-warn">queued</span>}
                  </span>
                </div>
              ))}
          </div>
        </div>
        <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
          <div className="card card-pad" style={{ display: 'flex', gap: 16, alignItems: 'center' }}><Ring pct={acc} label="accuracy" /><div><b>Recommendation</b><p className="muted small" style={{ lineHeight: 1.6, margin: '6px 0 10px' }}>{recommendation(db, user.id)}</p><button className="btn btn-p btn-sm" onClick={() => ctx.go('practice')}>Practice weak topics</button></div></div>
          <div className="card card-pad">
            <b>Frequently misunderstood topics</b>
            {weak.length === 0 ? <p className="muted small" style={{ marginTop: 8 }}>None yet — keep answering and Zekâ tracks patterns here.</p>
              : weak.map(([t, v]) => <div key={t} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #EEF1FB', fontSize: 13.5 }}><span>{t} <span className="muted">· {v.subject}</span></span><span className="chip chip-warn">{v.n} miss{v.n > 1 ? 'es' : ''}</span></div>)}
          </div>
          <div className="card card-pad">
            <b><Icon n="download" size={16} /> Downloaded offline content</b>
            {db.downloads.filter((d) => d.userId === user.id).length === 0 ? <p className="muted small" style={{ marginTop: 8 }}>No packs yet — download one from Learn to study without internet.</p>
              : db.downloads.filter((d) => d.userId === user.id).map((d) => (
                <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #EEF1FB', fontSize: 13.5 }}>
                  <span>{d.label}</span><span className="chip chip-good">offline-ready · {(d.sizeKb / 1024).toFixed(1)} MB</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OfflinePage(ctx: AppCtx) {
  const { db, user } = ctx;
  const mine = db.attempts.filter((a) => a.userId === user.id);
  const queued = mine.filter((a) => !a.synced).length;
  const packs = db.downloads.filter((d) => d.userId === user.id);
  return (
    <div className="fadein">
      <SectionTitle title="Offline Library & Sync" sub="Downloaded textbooks, notes and MCQs stay available without internet. Progress syncs automatically on reconnect (PRD §7)." />
      <div className="grid g3" style={{ marginBottom: 18 }}>
        <Stat icon={ctx.online ? 'wifi' : 'wifioff'} label={ctx.online ? 'Connected' : 'Offline'} value={ctx.online ? 'Online' : 'Offline'} sub={queued ? `${queued} attempt(s) waiting to sync` : 'All caught up'} color={ctx.online ? '#16a34a' : '#d97706'} />
        <Stat icon="download" label="Downloaded packs" value={packs.length} sub={`${packs.reduce((s, p) => s + p.questions, 0)} questions available`} color="#7657E8" />
        <Stat icon="db" label="Device storage used" value={`${(packs.reduce((s, p) => s + p.sizeKb, 0) / 1024).toFixed(1)} MB`} sub="Notes + question banks" />
      </div>
      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <b>Simulate connectivity (for testing)</b>
        <p className="muted small" style={{ lineHeight: 1.6 }}>Toggle offline, answer practice questions, then come back online — queued attempts sync with a visible confirmation. This mirrors the production sync protocol.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => ctx.setOnlineSim(false)}><Icon n="wifioff" size={15} /> Go offline</button>
          <button className="btn btn-p btn-sm" onClick={() => ctx.setOnlineSim(null)}><Icon n="wifi" size={15} /> Back online{queued ? ` & sync ${queued}` : ''}</button>
        </div>
      </div>
      {packs.length === 0 ? <Empty icon="download" title="Nothing downloaded yet" body="Open Learn, pick a subject, and press “Download offline pack”. Notes and MCQs for that chapter set will be stored on this device."
        action={<button className="btn btn-p" onClick={() => ctx.go('learn')}>Browse subjects</button>} />
        : <div className="grid g3">{packs.map((p) => (
          <div key={p.id} className="card card-pad">
            <b>{p.label}</b>
            <p className="muted small" style={{ lineHeight: 1.6 }}>{p.chapters} chapters · {p.questions} questions · {(p.sizeKb / 1024).toFixed(1)} MB<br />Downloaded {new Date(p.createdAt).toLocaleDateString()}</p>
            <span className="chip chip-good">Available offline</span>{' '}
            <button className="btn btn-danger btn-sm" onClick={() => ctx.update((d) => { d.downloads = d.downloads.filter((x) => x.id !== p.id); }, 'Pack removed from this device.')}>Remove</button>
          </div>))}</div>}
    </div>
  );
}
