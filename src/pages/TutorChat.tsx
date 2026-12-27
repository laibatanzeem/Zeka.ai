import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, ZMark } from '../components/ui';
import type { AppCtx } from '../lib/context';
import { SUBJECTS, subjectName } from '../lib/curriculum';
import type { SubjectId, TutorThread } from '../lib/types';
import { uid } from '../lib/store';
import { askTutor, SUGGESTED_PROMPTS } from '../lib/ai';
import {
  breakDownLesson, extractPdfText, generateQuestionsFromText, ingestUpload, isImage, isPdf, ocrImage, readTextFile,
} from '../lib/studyUpload';

/* Zekâ AI Tutor — ChatGPT/Gemini-style interface (PRD §4.2):
   - left panel: New Chat, search, grouped history (Today / 7 days / Older), rename/delete
   - centre: message stream with sources + confidence, report per answer
   - composer: attach camera/photo/PDF (reads + teaches + creates questions from it),
     voice input where supported, Enter to send
   - quick features: scan a page, chapter test, formula sheet, practice, learn */

function groupOf(iso: string): string {
  const d = new Date(iso); const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return 'Today';
  if (now.getTime() - d.getTime() < 7 * 24 * 3600 * 1000) return 'Previous 7 days';
  return 'Older';
}

export default function TutorPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const subject = (ctx.contextSubject === 'all' ? 'physics' : ctx.contextSubject) as SubjectId;
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [attaching, setAttaching] = useState(false);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [listening, setListening] = useState(false);
  const [threadId, setThreadId] = useState<string | undefined>(
    db.tutorThreads.filter((t) => t.userId === user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]?.id
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<{ stop: () => void } | null>(null);

  const myThreads = useMemo(
    () => db.tutorThreads.filter((t) => t.userId === user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [db.tutorThreads, user.id]
  );
  const filtered = myThreads.filter((t) => t.title.toLowerCase().includes(search.trim().toLowerCase()));
  const groups = useMemo(() => {
    const m = new Map<string, TutorThread[]>();
    for (const t of filtered) { const g = groupOf(t.updatedAt); m.set(g, [...(m.get(g) ?? []), t]); }
    return [...m.entries()];
  }, [filtered]);

  const thread = db.tutorThreads.find((t) => t.id === threadId);
  const messages = thread?.messages ?? [];

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [messages.length, busy, attaching]);
  useEffect(() => { if (inputRef.current) { inputRef.current.style.height = 'auto'; inputRef.current.style.height = Math.min(160, inputRef.current.scrollHeight) + 'px'; } }, [query]);

  const ensureThread = (): string => {
    if (threadId && db.tutorThreads.some((t) => t.id === threadId)) return threadId;
    const id = uid();
    ctx.update((d) => d.tutorThreads.push({ id, userId: user.id, subjectId: subject, classLevel: ctx.contextClass, language: ctx.language, title: 'New chat', messages: [], updatedAt: new Date().toISOString() }));
    setThreadId(id);
    return id;
  };
  useEffect(() => { if (!threadId) ensureThread(); }, []); // eslint-disable-line

  const newChat = () => {
    const id = uid();
    ctx.update((d) => d.tutorThreads.unshift({ id, userId: user.id, subjectId: subject, classLevel: ctx.contextClass, language: ctx.language, title: 'New chat', messages: [], updatedAt: new Date().toISOString() }));
    setThreadId(id);
    setQuery('');
    inputRef.current?.focus();
  };

  const send = async (raw?: string) => {
    const q = (raw ?? query).trim();
    if (!q || busy || attaching) return;
    const tid = ensureThread();
    setQuery(''); setBusy(true);
    ctx.update((d) => {
      const t = d.tutorThreads.find((x) => x.id === tid)!;
      t.messages.push({ role: 'user', text: q, createdAt: new Date().toISOString() });
      if (t.title === 'New chat' || t.title === 'New tutoring session') t.title = q.slice(0, 52);
      t.updatedAt = new Date().toISOString();
    });
    const res = await askTutor(db, q, { classLevel: ctx.contextClass, subjectId: subject, language: ctx.language }, ctx.online);
    ctx.update((d) => {
      const t = d.tutorThreads.find((x) => x.id === tid)!;
      t.messages.push({ role: 'assistant', text: res.text, sources: res.sources, confidence: res.confidence, provider: res.provider, createdAt: new Date().toISOString() });
      const u = d.aiUsage.find((x) => x.provider === res.provider);
      if (u) { u.calls += 1; u.tokensEst += Math.round(q.length * 2.2); } else d.aiUsage.push({ provider: res.provider, calls: 1, tokensEst: Math.round(q.length * 2.2) });
      t.updatedAt = new Date().toISOString();
    });
    setBusy(false);
    inputRef.current?.focus();
  };

  /* ---- attach: camera photo / PDF / text, right from the composer ---- */
  const processChatFile = async (file: File) => {
    const tid = ensureThread();
    setAttaching(true);
    ctx.update((d) => {
      const t = d.tutorThreads.find((x) => x.id === tid)!;
      t.messages.push({ role: 'user', text: `📷 Uploaded page: ${file.name} — please read it, break it down and teach me from it.`, createdAt: new Date().toISOString() });
      if (t.title === 'New chat') t.title = `📷 ${file.name.replace(/\.[^.]+$/, '').slice(0, 44)}`;
      t.updatedAt = new Date().toISOString();
    });
    try {
      let text = '';
      if (isImage(file)) text = await ocrImage(file, 'eng');
      else if (isPdf(file)) text = await extractPdfText(file);
      else text = await readTextFile(file);
      if (!text.trim() || text.trim().length < 60) {
        ctx.update((d) => {
          const t = d.tutorThreads.find((x) => x.id === tid)!;
          t.messages.push({ role: 'assistant', text: 'I could not read much text from that file — the photo may be blurry or too dark. Please retake it in good light (flat page, no shadows), or open Scan & Learn to use the Urdu OCR / paste the text manually. Everything else (breakdown + questions) works the same there.', sources: ['Chat attachment'], confidence: 0.3, provider: 'Local Knowledge Engine', createdAt: new Date().toISOString() });
          t.updatedAt = new Date().toISOString();
        });
      } else {
        const bd = breakDownLesson(text, file.name.replace(/\.[^.]+$/, ''));
        const qs = generateQuestionsFromText(text, { classLevel: ctx.contextClass, subjectId: subject, docTitle: bd.title }, { mcq: 6, short: 2, conceptual: 1, long: 1, numerical: 1 });
        const lines: string[] = [
          `**I read your page: “${bd.title}”** (${subjectName(subject)}, Class ${ctx.contextClass})`,
          bd.overview,
          `\n**Lesson breakdown (${bd.parts.length} parts):**`,
          ...bd.parts.map((p, i) => `${i + 1}. **${p.heading}** — key terms: ${p.keyTerms.join(', ') || '—'}`),
        ];
        if (bd.glossary.length) lines.push(`\n**Glossary from your page:**\n${bd.glossary.slice(0, 5).map((g) => `• ${g.term}: ${g.definition}`).join('\n')}`);
        if (bd.formulas.length) lines.push(`\n**Formulas I spotted:** ${bd.formulas.slice(0, 3).join('  ·  ')}`);
        lines.push(`\nI also **created ${qs.length} questions** (MCQs + short + conceptual + long) from these notes and **trained myself on them** — ask me anything about this page, take the test in Practice Lab, or open **Scan & Learn** for the step-by-step teaching mode.`);
        ctx.update((d) => {
          ingestUpload(d, { classLevel: ctx.contextClass, subjectId: subject, docTitle: bd.title, text, questions: qs, actorId: user.id });
          const t = d.tutorThreads.find((x) => x.id === tid)!;
          t.messages.push({ role: 'assistant', text: lines.join('\n'), sources: [`Uploaded page: ${bd.title}`, `Topic guide (${subjectName(subject)} Class ${ctx.contextClass})`], confidence: 0.85, provider: 'Local Knowledge Engine', createdAt: new Date().toISOString() });
          t.updatedAt = new Date().toISOString();
        });
        ctx.toast('Page read, broken down, questions created + tutor trained.');
      }
    } catch (e) {
      console.error(e);
      ctx.update((d) => {
        const t = d.tutorThreads.find((x) => x.id === tid)!;
        t.messages.push({ role: 'assistant', text: 'The reader could not load for that file. Please try Scan & Learn (same tools, with Urdu OCR and manual paste), or paste the text here and I will break it down and quiz you on it.', sources: [], confidence: 0.3, provider: 'Local Knowledge Engine', createdAt: new Date().toISOString() });
        t.updatedAt = new Date().toISOString();
      });
    }
    setAttaching(false);
  };

  const toggleMic = () => {
    const w = window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) { ctx.toast('Voice input is not supported in this browser — type your question instead.'); return; }
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    try {
      const r = new SR();
      r.lang = ctx.language === 'ur' ? 'ur-PK' : ctx.language === 'roman' ? 'en-PK' : 'en-US';
      r.interimResults = false;
      r.onresult = (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => {
        const t = e.results[0][0].transcript;
        setQuery((q) => (q ? `${q} ${t}` : t));
      };
      r.onend = () => setListening(false);
      r.onerror = () => setListening(false);
      recRef.current = r; r.start(); setListening(true);
    } catch { ctx.toast('Microphone could not start here.'); }
  };

  const md = (text: string) => text.split('\n').map((line, i) => {
    const html = line
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
    return <p key={i} dangerouslySetInnerHTML={{ __html: html || '&nbsp;' }} style={{ margin: '0 0 6px' }} />;
  });

  const deleteThread = (id: string) => {
    ctx.update((d) => { d.tutorThreads = d.tutorThreads.filter((t) => t.id !== id); }, 'Chat deleted.');
    if (id === threadId) { const rest = myThreads.filter((t) => t.id !== id); setThreadId(rest[0]?.id); }
  };

  const saveTitle = (id: string) => {
    ctx.update((d) => { const t = d.tutorThreads.find((x) => x.id === id); if (t && editTitle.trim()) t.title = editTitle.trim().slice(0, 60); });
    setEditingId(null);
  };

  return (
    <div className="fadein">
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void processChatFile(f); e.target.value = ''; }} />
      <input ref={fileRef} type="file" accept="image/*,.pdf,.txt,.md" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void processChatFile(f); e.target.value = ''; }} />

      <div className="chat-layout">
        {/* ---------- LEFT: history + features ---------- */}
        <aside className="card chat-history">
          <div style={{ padding: 14 }}>
            <button className="btn btn-p" style={{ width: '100%', justifyContent: 'center' }} onClick={newChat}><Icon n="chat" size={16} /> New chat</button>
            <div style={{ position: 'relative', marginTop: 10 }}>
              <input className="input" style={{ padding: '9px 12px 9px 34px' }} placeholder="Search chats…" value={search} onChange={(e) => setSearch(e.target.value)} />
              <span style={{ position: 'absolute', left: 11, top: 10, color: '#66708A' }}><Icon n="search" size={16} /></span>
            </div>
          </div>
          <div style={{ padding: '2px 14px 14px', overflowY: 'auto' }}>
            {filtered.length === 0 && <p className="muted small" style={{ padding: '8px 2px' }}>{search ? 'No chats match your search.' : 'No chats yet — start a new one above.'}</p>}
            {groups.map(([label, items]) => (
              <div key={label} style={{ marginBottom: 12 }}>
                <div className="muted" style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', padding: '4px 6px' }}>{label}</div>
                {items.map((t) => (
                  <div key={t.id}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 8px', borderRadius: 10, cursor: 'pointer', background: t.id === threadId ? '#EEF2FF' : 'transparent' }}
                    onClick={() => { setThreadId(t.id); setEditingId(null); }}>
                    {editingId === t.id ? (
                      <span style={{ display: 'flex', gap: 6, flex: 1 }} onClick={(e) => e.stopPropagation()}>
                        <input className="input" style={{ padding: '6px 9px', fontSize: 13 }} value={editTitle} autoFocus onChange={(e) => setEditTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveTitle(t.id); }} />
                        <button className="btn btn-p btn-sm" onClick={() => saveTitle(t.id)}>✓</button>
                      </span>
                    ) : (
                      <>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: 'block', fontSize: 13.5, fontWeight: t.id === threadId ? 750 : 560, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</span>
                          <span className="muted" style={{ fontSize: 11 }}>{t.subjectId ? subjectName(t.subjectId) : ''}{t.classLevel ? ` · Class ${t.classLevel}` : ''} · {t.messages.length} msgs</span>
                        </span>
                        <button className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }} title="Rename chat" onClick={(e) => { e.stopPropagation(); setEditingId(t.id); setEditTitle(t.title); }}><Icon n="pen" size={13} /></button>
                        <button className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }} title="Delete chat" onClick={(e) => { e.stopPropagation(); deleteThread(t.id); }}><Icon n="bad" size={13} /></button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid #E4E8F2', padding: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: '#66708A', marginBottom: 8 }}>Other features</div>
            <div style={{ display: 'grid', gap: 6 }}>
              <button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => cameraRef.current?.click()}><Icon n="present" size={15} /> 📷 Scan a book page</button>
              <button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => ctx.go('scan')}><Icon n="book" size={15} /> Scan & Learn (full lesson)</button>
              <button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => send(`Create a practice test from ${subjectName(subject)} Class ${ctx.contextClass}`)}><Icon n="clip" size={15} /> Create a chapter test</button>
              <button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => send(`Give me the formula sheet for ${subjectName(subject)} Class ${ctx.contextClass}`)}><Icon n="layers" size={15} /> Formula sheet</button>
              <button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => ctx.go('practice')}><Icon n="trend" size={15} /> Practice Lab</button>
              <button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => ctx.go('learn')}><Icon n="grad" size={15} /> Zekâ Learn chapters</button>
            </div>
          </div>
        </aside>

        {/* ---------- CENTRE: chat ---------- */}
        <main className="card chat-main">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderBottom: '1px solid #E4E8F2', flexWrap: 'wrap' }}>
            <ZMark size={32} />
            <div style={{ lineHeight: 1.15 }}>
              <b style={{ fontSize: 15 }}>Zekâ Tutor</b>
              <div className="muted" style={{ fontSize: 11.5 }}>{ctx.online ? 'Online · curriculum-grounded' : 'Offline · on-device knowledge engine'}</div>
            </div>
            <span style={{ flex: 1 }} />
            <select className="input" style={{ width: 'auto', padding: '7px 10px', fontSize: 13 }} value={subject} onChange={(e) => ctx.setContextSubject(e.target.value as SubjectId)}>
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select className="input" style={{ width: 'auto', padding: '7px 10px', fontSize: 13 }} value={ctx.contextClass} onChange={(e) => ctx.setContextClass(Number(e.target.value))}>
              {[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}
            </select>
            <button className="btn btn-p btn-sm" onClick={newChat}><Icon n="chat" size={14} /> New</button>
          </div>

          <div ref={scrollRef} className="chat-scroll">
            {messages.length === 0 && !busy && !attaching && (
              <div style={{ textAlign: 'center', padding: '34px 12px 10px' }}>
                <ZMark size={54} />
                <h2 style={{ margin: '12px 0 6px', fontSize: 24 }}>Assalam-o-Alaikum, {user.name.split(' ')[0]} 👋</h2>
                <p className="muted" style={{ maxWidth: 520, margin: '0 auto', lineHeight: 1.6 }}>
                  Ask anything from your {subjectName(subject)} textbook — or 📷 attach a photo/PDF of a page and I'll read it, break it down, teach you, and create a test from it.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 10, maxWidth: 640, margin: '22px auto 0', textAlign: 'left' }}>
                  <button className="card" style={{ padding: 14, textAlign: 'left', cursor: 'pointer' }} onClick={() => cameraRef.current?.click()}>
                    <b>📷 Scan a book page</b><div className="muted small" style={{ marginTop: 3, lineHeight: 1.5 }}>Photo → lesson breakdown + test</div>
                  </button>
                  {SUGGESTED_PROMPTS.slice(0, 5).map((p) => (
                    <button key={p} className="card" style={{ padding: 14, textAlign: 'left', cursor: 'pointer' }} onClick={() => send(p)}>
                      <b style={{ fontSize: 13.5 }}>{p}</b><div className="muted small" style={{ marginTop: 3 }}>Tap to ask →</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '18px 18px 6px' }}>
              {messages.map((m, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, flexDirection: m.role === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-start' }}>
                  {m.role === 'assistant'
                    ? <span style={{ flex: '0 0 auto' }}><ZMark size={30} /></span>
                    : <span className="avatar" style={{ width: 30, height: 30, background: `linear-gradient(135deg,hsl(${user.avatarHue},72%,45%),hsl(${user.avatarHue + 40},72%,55%))`, fontSize: 12 }}>{user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>}
                  <div style={{ maxWidth: '86%', minWidth: 0 }}>
                    <div className={`msg ${m.role === 'user' ? 'msg-u' : 'msg-a'} ${ctx.language === 'ur' && m.role === 'assistant' ? 'rtl' : ''}`} style={{ maxWidth: '100%' }}>
                      {m.role === 'user' ? m.text : md(m.text)}
                    </div>
                    {m.role === 'assistant' && (
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6, flexWrap: 'wrap', fontSize: 12 }}>
                        <span className="chip">{m.provider}</span>
                        <span className={`chip ${m.confidence && m.confidence >= 0.6 ? 'chip-good' : 'chip-warn'}`}>confidence {Math.round((m.confidence ?? 0) * 100)}%</span>
                        {m.sources?.map((s) => <span key={s} className="chip chip-blue">{s}</span>)}
                        <button className="btn btn-ghost btn-sm" style={{ padding: '4px 10px' }} onClick={() => {
                          ctx.update((d) => { const t = d.tutorThreads.find((x) => x.id === threadId); if (t) t.messages[i].flagged = true; d.audit.push({ id: uid(), actorId: user.id, action: 'flag_tutor_response', detail: 'Student flagged an AI response for review.', createdAt: new Date().toISOString() }); }, 'Reported — our team will review this answer.');
                        }}><Icon n="flag" size={13} /> {m.flagged ? 'Reported' : 'Report'}</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {(busy || attaching) && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <ZMark size={30} />
                  <div className="msg msg-a"><span className="spin" style={{ borderTopColor: '#4169F5', borderColor: '#c7d2fe', borderTop: '2px solid #4169F5' }} /> &nbsp;{attaching ? 'Reading your page (OCR on this device)…' : 'Thinking from your textbook…'}</div>
                </div>
              )}
            </div>
          </div>

          {/* ---------- composer ---------- */}
          <div style={{ padding: '10px 14px 14px', borderTop: '1px solid #E4E8F2' }}>
            <div className="composer">
              <button type="button" className="icon-btn" title="Take a photo of a book page" onClick={() => cameraRef.current?.click()}><Icon n="present" size={19} /></button>
              <button type="button" className="icon-btn" title="Upload photo / PDF / text" onClick={() => fileRef.current?.click()}><Icon n="download" size={18} /></button>
              <textarea
                ref={inputRef}
                rows={1}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }}
                placeholder={ctx.language === 'roman' ? `Zekâ se poochhen… (📷 page attach kar sakte hain)` : ctx.language === 'ur' ? 'زکا سے پوچھیں…' : `Ask about ${subjectName(subject)}… attach a page 📷`}
                style={{ flex: 1, border: 0, outline: 'none', resize: 'none', background: 'transparent', fontSize: 15, lineHeight: 1.5, padding: '8px 2px', fontFamily: 'inherit', color: '#101A35' }}
              />
              <button type="button" className={`icon-btn ${listening ? 'listening' : ''}`} title={listening ? 'Stop voice input' : 'Voice input'} onClick={toggleMic}><Icon n="chat" size={18} /></button>
              {busy || attaching ? (
                <span className="spin" style={{ borderTopColor: '#4169F5', borderColor: '#c7d2fe', borderTop: '2px solid #4169F5', margin: '0 8px' }} />
              ) : (
                <button type="button" className="send-btn" title="Send (Enter)" disabled={!query.trim()} onClick={() => void send()}><Icon n="chev" size={19} /></button>
              )}
            </div>
            <p className="muted" style={{ fontSize: 11.5, margin: '8px 4px 0', textAlign: 'center' }}>
              📷 attach a page → Zekâ breaks it down, teaches it &amp; creates a test · Enter ↵ to send, Shift+Enter for new line · Answers cite your textbook; AI can be wrong — report anything suspicious.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
