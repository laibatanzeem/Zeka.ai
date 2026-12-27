import React, { useState } from 'react';
import { Icon, Logo, ZMark } from '../components/ui';
import type { DB, Role, User } from '../lib/types';
import { hashPassword, uid } from '../lib/store';
import { SUBJECTS } from '../lib/curriculum';

interface Props {
  db: DB;
  onLogin: (userId: string) => void;
  onRegister: (u: User) => void;
  toast: (m: string) => void;
}

const DEMOS: { role: Role; email: string; label: string; desc: string }[] = [
  { role: 'student', email: 'student@zeka.ai', label: 'Student — Ayesha (Class 11)', desc: 'Learn, AI Tutor, practice & progress' },
  { role: 'teacher', email: 'teacher@zeka.ai', label: 'Teacher — Dr. Sana Tariq', desc: 'Lesson plans, paper generator, evaluation' },
  { role: 'school_admin', email: 'school@zeka.ai', label: 'School Admin', desc: 'Institution, classes & analytics' },
  { role: 'platform_admin', email: 'admin@zeka.ai', label: 'Platform Admin', desc: 'Users, curriculum, AI & subscriptions' },
];

const ECO = [
  { icon: 'grad', title: 'Zekâ Learn', body: 'AI tutor, lessons, MCQs, practice, assessments and progress tracking.' },
  { icon: 'present', title: 'Zekâ Teach', body: 'Lesson planning, paper creation, answer checking and classroom tools.' },
  { icon: 'building', title: 'Zekâ Schools', body: 'School administration, student records, teachers and analytics.' },
  { icon: 'brain', title: 'Zekâ Intelligence', body: 'Online AI, offline AI, educational knowledge and intelligent assessment.' },
];

const PERKS = [
  'Every textbook topic explained — tutor trained on the full Classes 9–12 syllabus',
  'Create a test from any chapter in seconds — edit, approve, export DOCX/PDF',
  'Works offline: downloaded packs + on-device tutor, syncs when you reconnect',
  'English, Urdu & Roman Urdu · Punjab Board first, more boards next',
];

export default function Landing({ db, onLogin, onRegister, toast }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('student');
  const [cls, setCls] = useState(11);
  const [err, setErr] = useState('');

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.passwordHash !== hashPassword(password)) { setErr('Invalid email or password. Use a demo account below, or register.'); return; }
    if (!u.active) { setErr('This account has been deactivated by an administrator.'); return; }
    setErr(''); onLogin(u.id);
  };

  const register = (e: React.FormEvent) => {
    e.preventDefault();
    if (db.users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) { setErr('An account with this email already exists. Please log in.'); return; }
    const u: User = {
      id: uid(), name: name.trim() || 'New User', email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password), role, boardId: 'punjab',
      classLevel: role === 'student' ? cls : undefined, language: 'en',
      avatarHue: 200 + Math.floor(Math.random() * 120), active: true, createdAt: new Date().toISOString(),
    };
    onRegister(u);
  };

  const quickDemo = (em: string) => { setEmail(em); setPassword('demo1234'); setMode('login'); setErr(''); };

  return (
    <div>
      <header style={{ background: '#fff', borderBottom: '1px solid #E4E8F2', padding: '12px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, position: 'sticky', top: 0, zIndex: 30 }}>
        <Logo />
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="chip chip-blue">Punjab Board · Classes 9–12</span>
          <span className="chip">English · اردو · Roman Urdu</span>
          <a className="btn btn-p btn-sm" href="#demos">Try a demo</a>
        </div>
      </header>

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '30px 22px 10px' }}>
        {/* Hero */}
        <div className="hero-dark" style={{ marginBottom: 20 }}>
          <div style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: '1.2fr .8fr', gap: 26, alignItems: 'center' }} className="hero-grid">
            <div>
              <span className="chip" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>ONE CONNECTED EDUCATION ECOSYSTEM</span>
              <h1 style={{ fontSize: 38, lineHeight: 1.15, margin: '16px 0 10px' }}>Assalam-o-Alaikum.<br />Meet <span style={{ background: 'linear-gradient(92deg,#8FA8FF,#B79CFF)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>Zekâ AI</span></h1>
              <p style={{ color: '#C3CFEF', lineHeight: 1.65, fontSize: 16, margin: '0 0 18px', maxWidth: 540 }}>
                One platform for students, teachers and schools — curriculum-aligned AI tutoring trained on the
                full Punjab Board syllabus, chapter tests on demand, teacher paper generation, and offline learning.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a className="btn btn-p" href="#demos"><Icon n="spark" size={17} /> Explore demo accounts</a>
                <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }} onClick={() => quickDemo('student@zeka.ai')}><Icon n="grad" size={17} /> I'm a student</button>
                <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }} onClick={() => quickDemo('teacher@zeka.ai')}><Icon n="present" size={17} /> I'm a teacher</button>
              </div>
              <div style={{ display: 'flex', gap: 18, marginTop: 22, flexWrap: 'wrap' }}>
                {[['4', 'classes (9–12)'], ['6', 'subjects'], ['150+', 'chapters & guides'], ['Offline', 'ready']].map(([n, l]) => (
                  <div key={l}><div style={{ fontSize: 22, fontWeight: 800 }}>{n}</div><div style={{ fontSize: 12, color: '#93A5CF' }}>{l}</div></div>
                ))}
              </div>
            </div>
            <div style={{ background: '#fff', borderRadius: 20, padding: 22, boxShadow: '0 18px 44px rgba(0,0,0,.35)' }}>
              <img src="/assets/logo-primary.jpg" alt="Zekâ AI primary logo" style={{ width: '100%', borderRadius: 8 }} />
              <div style={{ display: 'grid', gap: 8, marginTop: 16 }}>
                {PERKS.map((p) => (
                  <div key={p} style={{ display: 'flex', gap: 9, fontSize: 13.5, lineHeight: 1.5, color: '#101A35' }}>
                    <span style={{ color: '#4169F5', flex: '0 0 auto', marginTop: 1 }}><Icon n="ok" size={16} /></span><span>{p}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ecosystem cards */}
        <div className="grid g4" style={{ marginBottom: 18 }}>
          {ECO.map((c) => (
            <div key={c.title} className="eco-card">
              <div className="ic"><Icon n={c.icon} size={26} /></div>
              <h3>{c.title}</h3><p>{c.body}</p>
            </div>
          ))}
        </div>

        {/* Subjects strip */}
        <div className="card card-pad" style={{ marginBottom: 18 }}>
          <b>Six subjects, Classes 9–12 — every topic taught and testable</b>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            {SUBJECTS.map((s) => (
              <button key={s.id} className="chip" style={{ padding: '9px 15px', cursor: 'pointer', border: 0, fontSize: 13.5 }}
                onClick={() => { quickDemo('student@zeka.ai'); toast(`${s.name} is waiting inside — log in as the student demo to open it.`); }}>
                <span style={{ color: s.hue, display: 'inline-flex' }}><Icon n={s.icon} size={16} /></span> {s.name}
              </button>
            ))}
          </div>
          <img src="/assets/ecosystem.jpg" alt="Zekâ AI ecosystem — Learn, Teach, Schools, Intelligence" style={{ width: '100%', borderRadius: 14, marginTop: 16, border: '1px solid #E4E8F2' }} />
        </div>

        {/* Demos + auth */}
        <div id="demos" className="grid" style={{ gridTemplateColumns: '1.15fr 0.85fr', alignItems: 'start', scrollMarginTop: 90 }}>
          <div className="card card-pad">
            <h3 style={{ marginTop: 0 }}>Explore a demo account</h3>
            <p className="muted small" style={{ marginTop: -6 }}>Password for every demo account: <span className="kbd">demo1234</span> — each role opens a different workspace with its own permissions.</p>
            <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
              {DEMOS.map((d) => (
                <button key={d.email} className="btn btn-ghost" style={{ justifyContent: 'space-between', width: '100%', padding: '13px 16px' }} onClick={() => { quickDemo(d.email); toast(`Demo ${d.role.replace('_', ' ')} filled — press “Log in”.`); }}>
                  <span style={{ textAlign: 'left' }}><b>{d.label}</b><br /><span className="muted small">{d.desc}</span></span>
                  <Icon n="chev" size={18} />
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 20, background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 14, padding: 14 }}>
              <ZMark size={46} />
              <p className="small muted" style={{ margin: 0, lineHeight: 1.55 }}>
                <b style={{ color: '#101A35' }}>Trained on your syllabus:</b> 400+ topic guides, formula cards for every subject,
                and a question bank — plus Admin → Training lets you teach Zekâ your own notes. Answers always cite their source.
              </p>
            </div>
          </div>

          <div className="card card-pad">
            <div className="tabs" style={{ marginBottom: 14 }}>
              <button className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>Log in</button>
              <button className={`tab ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>Create account</button>
            </div>
            {err && <div style={{ background: '#FEF2F2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: 12, padding: '10px 13px', fontSize: 13.5, marginBottom: 12 }}>{err}</div>}
            {mode === 'login' ? (
              <form onSubmit={login}>
                <label className="flabel">Email</label>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={{ marginBottom: 12 }} />
                <label className="flabel">Password</label>
                <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ marginBottom: 16 }} />
                <button className="btn btn-p" style={{ width: '100%', justifyContent: 'center' }} type="submit"><Icon n="shield" size={17} /> Log in securely</button>
                <p className="muted small" style={{ marginTop: 12, lineHeight: 1.5 }}>Demo data stays in this browser. In production, authentication, bcrypt hashing and PostgreSQL run in the FastAPI backend (<span className="kbd">backend/</span>).</p>
              </form>
            ) : (
              <form onSubmit={register}>
                <label className="flabel">Full name</label>
                <input className="input" required value={name} onChange={(e) => setName(e.target.value)} style={{ marginBottom: 12 }} />
                <label className="flabel">Email</label>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ marginBottom: 12 }} />
                <label className="flabel">Password</label>
                <input className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} style={{ marginBottom: 12 }} />
                <label className="flabel">I am a</label>
                <select className="input" value={role} onChange={(e) => setRole(e.target.value as Role)} style={{ marginBottom: 12 }}>
                  <option value="student">Student</option><option value="teacher">Teacher</option><option value="school_admin">School administrator</option>
                </select>
                {role === 'student' && (<><label className="flabel">Class</label>
                  <select className="input" value={cls} onChange={(e) => setCls(Number(e.target.value))} style={{ marginBottom: 12 }}>{[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}</select></>)}
                <button className="btn btn-p" style={{ width: '100%', justifyContent: 'center' }} type="submit">Create my Zekâ account</button>
              </form>
            )}
          </div>
        </div>
        <p className="muted small" style={{ textAlign: 'center', padding: '26px 0 34px' }}>Zekâ AI · Midnight Navy #101A35 · Electric Blue #4169F5 · Violet #7657E8 · For Pakistan's classrooms — online and offline.</p>
      </div>
    </div>
  );
}
