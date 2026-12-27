import React, { useState } from 'react';
import { Avatar, BarChart, Empty, Icon, SectionTitle, Stat } from '../components/ui';
import type { AppCtx } from '../lib/context';
import { SUBJECTS, subjectName } from '../lib/curriculum';
import type { SubjectId } from '../lib/types';
import { uid } from '../lib/store';
import { buildTopicGuides, formulaCards } from '../lib/knowledge';
import { parseCurriculumText } from '../lib/studyUpload';

export function AdminPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const [tab, setTab] = useState<'overview' | 'users' | 'curriculum' | 'ai' | 'billing'>('overview');
  const [cls, setCls] = useState(11);
  const [subject, setSubject] = useState<SubjectId>('physics');
  const [newChapter, setNewChapter] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [targetChapter, setTargetChapter] = useState('');

  const tb = db.textbooks.find((t) => t.classLevel === cls && t.subjectId === subject && t.session === ctx.curriculumSession);
  const chapters = db.chapters.filter((c) => c.textbookId === tb?.id).sort((a, b) => a.number - b.number);
  const flagged: { threadTitle: string; userName: string; text: string; threadId: string; idx: number }[] = [];
  db.tutorThreads.forEach((t) => t.messages.forEach((m, i) => { if (m.flagged) flagged.push({ threadTitle: t.title, userName: db.users.find((u) => u.id === t.userId)?.name ?? 'User', text: m.text.slice(0, 220), threadId: t.id, idx: i }); }));

  const addChapter = () => {
    if (!newChapter.trim() || !tb) return;
    ctx.update((d) => d.chapters.push({ id: uid(), textbookId: tb.id, number: d.chapters.filter((c) => c.textbookId === tb.id).length + 1, title: newChapter.trim(), topics: [], published: true }), 'Chapter added to the curriculum.');
    setNewChapter('');
  };
  const [trainText, setTrainText] = useState('');
  const [trainTitle, setTrainTitle] = useState('');
  const [trainSubject, setTrainSubject] = useState<SubjectId>('physics');
  const [impClass, setImpClass] = useState(11);
  const [impSubject, setImpSubject] = useState<SubjectId>('physics');
  const [impText, setImpText] = useState('');
  const importCurriculum = () => {
    const parsed = parseCurriculumText(impText);
    if (!parsed.length) { ctx.toast('Paste syllabus lines first — one chapter per line.'); return; }
    const tb = db.textbooks.find((t) => t.classLevel === impClass && t.subjectId === impSubject && t.session === ctx.curriculumSession);
    if (!tb) { ctx.toast('No textbook found for that class/subject.'); return; }
    ctx.update((d) => {
      let n = d.chapters.filter((c) => c.textbookId === tb.id).length;
      let added = 0;
      for (const ch of parsed) {
        if (d.chapters.some((x) => x.textbookId === tb.id && x.title.toLowerCase() === ch.title.toLowerCase())) continue;
        n++; added++;
        d.chapters.push({
          id: uid(), textbookId: tb.id, number: n, title: ch.title, published: true,
          topics: (ch.topics.length ? ch.topics : [ch.title]).map((t) => ({
            id: uid(), title: t, minutes: 30,
            outcomes: [`Explain ${t.toLowerCase()} with an example.`, `Answer board-style questions on ${t.toLowerCase()}.`],
          })),
        });
      }
      d.audit.push({ id: uid(), actorId: user.id, action: 'official_curriculum_import', detail: `Imported ${added} chapters into ${subjectName(impSubject)} Class ${impClass} from official syllabus text.`, createdAt: new Date().toISOString() });
    }, `Imported chapters into ${subjectName(impSubject)} Class ${impClass} — tutor guides, chapter tests & paper generation now cover them.`);
    setImpText('');
  };

  const totalTopics = db.chapters.reduce((s, c) => s + c.topics.length, 0);
  const uploadedCount = db.definitions.filter((d) => d.source === 'upload').length;
  const guideCount = db.definitions.filter((d) => d.source === 'topic-guide').length;

  const materialiseGuides = () => {
    const guides = buildTopicGuides(db);
    const missing = guides.filter((g) => !db.definitions.some((d) => d.source === 'topic-guide' && d.term === g.term && d.subjectId === g.subjectId));
    ctx.update((d) => {
      for (const g of guides) {
        if (!d.definitions.some((x) => x.source === 'topic-guide' && x.term === g.term && x.subjectId === g.subjectId)) {
          d.definitions.push({ term: g.term, urdu: '', definition: g.body, subjectId: g.subjectId, chapterTitle: g.chapterTitle, source: 'topic-guide' });
        }
      }
      d.audit.push({ id: uid(), actorId: user.id, action: 'train_topic_guides', detail: `Indexed ${missing.length} topic guides into the tutor knowledge base.`, createdAt: new Date().toISOString() });
    }, missing.length ? `Trained: ${missing.length} topic guides added — the tutor can now explain every topic.` : 'All topic guides were already indexed.');
  };

  const trainFromText = () => {
    const title = trainTitle.trim() || 'My notes';
    const chunks: { term: string; body: string }[] = [];
    let heading = title;
    for (const para of trainText.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)) {
      const lines = para.split('\n').map((s) => s.trim()).filter(Boolean);
      if (lines[0]?.startsWith('#')) { heading = lines[0].replace(/^#+\s*/, ''); const rest = lines.slice(1).join(' '); if (rest.length > 40) chunks.push({ term: heading, body: rest }); continue; }
      const body = para.replace(/\s+/g, ' ');
      if (body.length > 50) chunks.push({ term: heading === title ? `${title} — part ${chunks.length + 1}` : heading, body: body.slice(0, 1200) });
    }
    if (!chunks.length) { ctx.toast('Paste at least ~50 characters of notes (use blank lines between paragraphs).'); return; }
    ctx.update((d) => {
      for (const c of chunks) d.definitions.push({ term: c.term, urdu: '', definition: c.body, subjectId: trainSubject, chapterTitle: title, source: 'upload' });
      d.audit.push({ id: uid(), actorId: user.id, action: 'train_upload', detail: `“${title}” (${subjectName(trainSubject)}) split into ${chunks.length} knowledge chunks.`, createdAt: new Date().toISOString() });
    }, `Trained on “${title}”: ${chunks.length} chunks added — ask the tutor about them now.`);
    setTrainText(''); setTrainTitle('');
  };

  const addTopic = () => {
    if (!newTopic.trim() || !targetChapter) { ctx.toast('Choose a chapter and write a topic title.'); return; }
    ctx.update((d) => { const ch = d.chapters.find((c) => c.id === targetChapter)!; ch.topics.push({ id: uid(), title: newTopic.trim(), outcomes: [`Explain ${newTopic.trim().toLowerCase()}.`, `Answer board-style questions on ${newTopic.trim().toLowerCase()}.`], minutes: 30 }); }, 'Topic added.');
    setNewTopic('');
  };

  return (
    <div className="fadein">
      <SectionTitle title="Platform Administration" sub="Users & institutions, curriculum publishing, AI providers & usage, flagged responses, and subscription entitlements (PRD §2.4, §13)." />
      <div className="grid g4" style={{ marginBottom: 18 }}>
        <Stat icon="users" label="Total users" value={db.users.length} sub={`${db.users.filter((u) => u.role === 'student').length} students`} />
        <Stat icon="building" label="Institutions" value={db.institutions.length} sub={db.institutions[0]?.name ?? ''} color="#7657E8" />
        <Stat icon="book" label="Chapters live" value={db.chapters.filter((c) => c.published).length} sub={`${db.questions.length} bank questions`} color="#16a34a" />
        <Stat icon="flag" label="Flagged AI answers" value={flagged.length} sub="Awaiting content review" color="#d97706" />
      </div>
      <div className="tabs">
        {([['overview', 'Overview'], ['users', 'Users'], ['curriculum', 'Curriculum'], ['ai', 'AI, Training & Safety'], ['billing', 'Subscriptions']] as const).map(([k, l]) =>
          <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'overview' && (
        <div className="grid" style={{ gridTemplateColumns: '1.2fr .8fr', alignItems: 'start' }}>
          <div className="card card-pad"><b>Attempts by subject (all users)</b>
            <BarChart data={SUBJECTS.map((s) => ({ label: s.name, value: db.attempts.filter((a) => a.subjectId === s.id).length }))} /></div>
          <div className="card card-pad">
            <b>Recent audit trail</b>
            {db.audit.slice(-8).reverse().map((a) => (
              <div key={a.id} style={{ padding: '8px 0', borderBottom: '1px solid #EEF1FB', fontSize: 13 }}>
                <span className="chip chip-blue">{a.action}</span> <span>{a.detail}</span>
                <div className="muted small">{new Date(a.createdAt).toLocaleString()} · by {db.users.find((u) => u.id === a.actorId)?.name ?? a.actorId}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card card-pad">
          <table className="dt"><thead><tr><th>User</th><th>Role</th><th>Access</th><th>Sync queue</th><th /></tr></thead>
            <tbody>{db.users.map((u) => (
              <tr key={u.id}>
                <td><span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Avatar name={u.name} hue={u.avatarHue} size={32} /><span><b>{u.name}</b><br /><span className="muted small">{u.email}</span></span></span></td>
                <td><span className="chip">{u.role.replace('_', ' ')}</span></td>
                <td><span className={`chip ${u.active ? 'chip-good' : 'chip-bad'}`}>{u.active ? 'active' : 'deactivated'}</span></td>
                <td>{db.attempts.filter((a) => a.userId === u.id && !a.synced).length} queued</td>
                <td>{u.id !== user.id && <button className="btn btn-ghost btn-sm" onClick={() => ctx.update((d) => { const x = d.users.find((y) => y.id === u.id)!; x.active = !x.active; })}>{u.active ? 'Deactivate' : 'Reactivate'}</button>}</td>
              </tr>
            ))}</tbody></table>
          <p className="muted small" style={{ marginTop: 10 }}>Role-based access is enforced in the API layer (backend/) — students only ever see their own records (PRD §10).</p>
        </div>
      )}

      {tab === 'curriculum' && (
        <div>
          <div className="card card-pad" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'end' }}>
              <div><label className="flabel">Class</label><div className="tabs" style={{ margin: 0 }}>{[9, 10, 11, 12].map((c) => <button key={c} className={`tab ${cls === c ? 'active' : ''}`} onClick={() => setCls(c)}>{c}</button>)}</div></div>
              <div><label className="flabel">Subject</label>
                <select className="input" value={subject} onChange={(e) => setSubject(e.target.value as SubjectId)}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            </div>
            <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'end', flexWrap: 'wrap' }}>
              <div><label className="flabel">Syllabus session</label>
                <select className="input" style={{ width: 230 }} value={ctx.curriculumSession} onChange={(e) => ctx.setCurriculumSession(e.target.value)}>
                  <option value="2026-27">2026–27 — New PECTAA syllabus</option>
                  <option value="2025-26">2025–26</option>
                </select></div>
              <span className="muted small">Switching session changes every textbook, chapter test & paper here.</span>
            </div>
            <p className="muted small" style={{ marginTop: 10 }}>Textbook: <b style={{ color: '#101A35' }}>{tb?.title}</b> · {tb?.edition}. Chapters are data — publish, edit or replace editions without touching application code.</p>
          </div>
          <div className="grid g2" style={{ alignItems: 'start' }}>
            <div className="card card-pad">
              <b>Chapters — {subjectName(subject)}, Class {cls}</b>
              {chapters.map((ch) => (
                <div key={ch.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '10px 0', borderBottom: '1px solid #EEF1FB', fontSize: 13.5 }}>
                  <span><b>{ch.number}. {ch.title}</b><br /><span className="muted small">{ch.topics.length} topics · {db.questions.filter((q) => q.chapterId === ch.id).length} questions</span>{ch.removedFromExam ? <span className="chip" style={{ marginLeft: 6, background: '#FEE2E2', color: '#991B1B' }}>Not in BISE 2027</span> : ch.isNew ? <span className="chip chip-violet" style={{ marginLeft: 6 }}>New 2026–27</span> : ch.revisedNote && <span className="chip chip-blue" style={{ marginLeft: 6 }}>Revised</span>}</span>
                  <button className={`btn btn-sm ${ch.published ? 'chip-good' : 'chip-warn'}`} style={{ border: 0 }} onClick={() => ctx.update((d) => { const x = d.chapters.find((y) => y.id === ch.id)!; x.published = !x.published; }, ch.published ? 'Chapter unpublished.' : 'Chapter published.')}>{ch.published ? 'Published' : 'Draft'}</button>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <input className="input" placeholder="New chapter title" value={newChapter} onChange={(e) => setNewChapter(e.target.value)} />
                <button className="btn btn-p btn-sm" onClick={addChapter}>Add chapter</button>
              </div>
            </div>
            <div className="card card-pad">
              <b>Add a topic</b>
              <p className="muted small" style={{ margin: '6px 0 12px' }}>Topics carry learning outcomes used by the lesson planner and tutor context.</p>
              <select className="input" value={targetChapter} onChange={(e) => setTargetChapter(e.target.value)} style={{ marginBottom: 10 }}>
                <option value="">Choose chapter…</option>{chapters.map((c) => <option key={c.id} value={c.id}>{c.number}. {c.title}</option>)}
              </select>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input" placeholder="New topic title" value={newTopic} onChange={(e) => setNewTopic(e.target.value)} />
                <button className="btn btn-p btn-sm" onClick={addTopic}>Add topic</button>
              </div>
              <div style={{ background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 12, padding: 13, marginTop: 16, fontSize: 13, lineHeight: 1.6 }}>
                <b>Rights note:</b> only upload textbook or past-paper content you have the right to distribute (PRD §8.3). Seed content here is original material organised to the Punjab Board structure.
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'ai' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
          <div className="card card-pad">
            <b>Providers &amp; usage</b>
            <p className="muted small" style={{ lineHeight: 1.6 }}>The AI service layer is provider-independent — keys live only in the backend. Routing: offline → local model; online simple → efficient cloud/local; online complex → capable cloud.</p>
            <table className="dt" style={{ marginTop: 8 }}><thead><tr><th>Provider</th><th>Calls</th><th>Est. tokens</th></tr></thead>
              <tbody>{db.aiUsage.map((u) => <tr key={u.provider}><td>{u.provider}</td><td>{u.calls}</td><td>{u.tokensEst.toLocaleString()}</td></tr>)}</tbody></table>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <span className="chip chip-good"><Icon n="ok" size={13} /> Local knowledge engine: active (offline-safe)</span>
              <span className="chip chip-warn">Cloud: set VITE_API_URL + backend keys to enable</span>
            </div>
          </div>
          <div className="card card-pad" style={{ gridColumn: '1 / -1' }}>
            <b><Icon n="brain" size={17} /> Train Zekâ on data</b>
            <p className="muted small" style={{ lineHeight: 1.6, margin: '6px 0 12px' }}>
              The tutor retrieves from the stored knowledge entries below ({guideCount} auto topic-guides, {uploadedCount} from uploads),
              plus {formulaCards().length} formula cards, {totalTopics} topic guides across {db.chapters.length} chapters and {db.questions.length} bank questions.
              Index every topic guide, or paste your own notes — Zekâ learns them instantly and cites them as “Trained material”.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
              <button className="btn btn-p btn-sm" onClick={materialiseGuides}><Icon n="db" size={15} /> Index all {totalTopics} topic guides</button>
              <span className="chip chip-good">{guideCount} guides stored</span>
              <span className="chip">{uploadedCount} uploaded chunks</span>
            </div>
            <label className="flabel">Teach Zekâ from your notes — paste text (blank line = new chunk, lines starting with # = headings)</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <input className="input" style={{ flex: '1 1 220px' }} placeholder="Notes title, e.g. My Physics Revision" value={trainTitle} onChange={(e) => setTrainTitle(e.target.value)} />
              <select className="input" style={{ width: 190 }} value={trainSubject} onChange={(e) => setTrainSubject(e.target.value as SubjectId)}>
                {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <textarea className="input" rows={6} value={trainText} onChange={(e) => setTrainText(e.target.value)} placeholder={"# Force and Momentum\nForce is … (write the concept in your own words)\n\n# Friction\nFriction is …"} />
            <button className="btn btn-navy btn-sm" style={{ marginTop: 10 }} onClick={trainFromText}><Icon n="spark" size={15} /> Train Zekâ on this text</button>
            <p className="muted small" style={{ marginTop: 10, lineHeight: 1.6 }}>Only upload material you have the right to use (PRD §8.3). Uploaded chunks are stored in this workspace's database, retrieved by the tutor, and never published or used to train external models.</p>
          </div>
          <div className="card card-pad" style={{ gridColumn: '1 / -1' }}>
            <b><Icon n="book" size={17} /> Train from the original books — PECTAA / Punjab Textbook Board</b>
            <p className="muted small" style={{ lineHeight: 1.6, margin: '6px 0 10px' }}>
              Official Punjab curriculum and textbooks are published by <b style={{ color: '#101A35' }}>PECTAA</b> (Punjab Education Curriculum, Training & Assessment Authority)
              and the <b style={{ color: '#101A35' }}>Punjab Textbook Board</b>. Download the original book / scheme of studies there, then
              (a) students scan its pages in <b style={{ color: '#101A35' }}>Scan & Learn</b> (camera/upload → OCR → lesson + test), or
              (b) paste the official chapter list below to import the structure — Zekâ instantly builds topic guides, chapter tests and paper-generator coverage for it.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <a className="btn btn-ghost btn-sm" href="https://pectaa.punjab.gov.pk" target="_blank" rel="noreferrer"><Icon n="chev" size={14} /> pectaa.punjab.gov.pk — curriculum & schemes</a>
              <a className="btn btn-ghost btn-sm" href="https://ptb.punjab.gov.pk" target="_blank" rel="noreferrer"><Icon n="chev" size={14} /> ptb.punjab.gov.pk — original textbooks</a>
            </div>
            <label className="flabel">Import official syllabus — one chapter per line: <span className="kbd">Chapter title | topic1; topic2; topic3</span></label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <select className="input" style={{ width: 140 }} value={impClass} onChange={(e) => setImpClass(Number(e.target.value))}>{[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}</select>
              <select className="input" style={{ width: 190 }} value={impSubject} onChange={(e) => setImpSubject(e.target.value as SubjectId)}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            </div>
            <textarea className="input" rows={5} value={impText} onChange={(e) => setImpText(e.target.value)}
              placeholder={"Physical Quantities and Measurement | SI units; Measurement instruments; Significant figures\nMotion | Speed and velocity; Acceleration; Distance-time graphs"} />
            <button className="btn btn-p btn-sm" style={{ marginTop: 10 }} onClick={importCurriculum}><Icon n="db" size={15} /> Import syllabus into Zekâ</button>
            <p className="muted small" style={{ marginTop: 8 }}>Existing chapters with the same title are skipped (no duplicates). Imported chapters immediately get topic guides, chapter tests, lesson plans and tutor coverage.</p>
          </div>
          <div className="card card-pad">
            <b>Flagged tutor responses</b>
            {flagged.length === 0 ? <p className="muted small" style={{ marginTop: 8 }}>Nothing flagged yet. Students can report any answer from the tutor — it lands here for review and enters the audit trail.</p>
              : flagged.map((f, i) => (
                <div key={i} style={{ borderBottom: '1px solid #EEF1FB', padding: '10px 0', fontSize: 13.5 }}>
                  <span className="chip chip-warn">“{f.threadTitle}”</span> <span className="muted">reported by {f.userName}</span>
                  <p style={{ margin: '6px 0', lineHeight: 1.55 }}>{f.text}…</p>
                  <button className="btn btn-ghost btn-sm" onClick={() => ctx.update((d) => { const t = d.tutorThreads.find((x) => x.id === f.threadId); if (t) t.messages[f.idx].flagged = false; }, 'Flag cleared after review.')}>Mark reviewed</button>
                </div>
              ))}
          </div>
          <div className="card card-pad" style={{ gridColumn: '1 / -1' }}>
            <b>Responsible-AI guardrails in force</b>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              {['Sources shown for grounded answers', 'Uncertainty admitted — no invented textbook references', 'AI content labelled with provider + confidence', 'No student data used to train external models', 'Teacher override on every AI-proposed mark', 'Handwriting OCR: not shipped until validated'].map((g) => <span key={g} className="chip chip-blue"><Icon n="shield" size={13} /> {g}</span>)}
            </div>
          </div>
        </div>
      )}

      {tab === 'billing' && (
        <div className="card card-pad">
          <SectionTitle title="Subscriptions & entitlements" sub="Plans shape usage limits and features without hard-coding pricing into the product (PRD §13). Payments plug in after demand validation." />
          <table className="dt"><thead><tr><th>Account</th><th>Plan</th><th>Seats</th><th>Status</th><th /></tr></thead>
            <tbody>{db.subscriptions.map((s) => (
              <tr key={s.id}><td><b>{s.ownerLabel}</b></td><td>{s.plan}</td><td>{s.seats}</td>
                <td><span className={`chip ${s.status === 'active' ? 'chip-good' : 'chip-warn'}`}>{s.status}</span></td>
                <td><button className="btn btn-ghost btn-sm" onClick={() => ctx.update((d) => { const x = d.subscriptions.find((y) => y.id === s.id)!; x.status = x.status === 'active' ? 'suspended' : 'active'; })}>Toggle</button></td></tr>
            ))}</tbody></table>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
            <span className="chip">Student: Free + limited cloud AI → Premium tutoring</span>
            <span className="chip">Teacher: advanced generation + higher limits</span>
            <span className="chip">School: institutional licensing + analytics</span>
          </div>
        </div>
      )}
      {tab === 'overview' && db.users.length === 0 && <Empty icon="db" title="No data" />}
    </div>
  );
}
