import React, { useState } from 'react';
import { Icon, Logo, ZMark } from '../components/ui';
import type { DB, Role, User } from '../lib/types';
import { hashPassword, uid } from '../lib/store';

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

  return (
    <div>
      <header style={{ background: '#fff', borderBottom: '1px solid #E4E8F2', padding: '14px 34px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <Logo compact />
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="chip chip-blue">Punjab Board · Classes 9–12</span>
          <span className="chip">English · اردو · Roman Urdu</span>
          <img src="/assets/logo-z.jpg" alt="Zekâ Z symbol" style={{ width: 34, height: 34, borderRadius: 9, objectFit: 'cover' }} />
        </div>
      </header>

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '44px 22px 10px' }}>
        <div style={{ textAlign: 'center', marginBottom: 34 }}>
          <h1 style={{ fontSize: 40, margin: '0 0 6px' }}><span className="grad-text">Zekâ AI</span></h1>
          <p style={{ letterSpacing: '0.16em', fontWeight: 650, color: '#66708A', fontSize: 13, margin: 0 }}>ONE CONNECTED EDUCATION ECOSYSTEM</p>
          <p style={{ color: '#66708A', maxWidth: 680, margin: '16px auto 0', lineHeight: 1.65, fontSize: 16 }}>
            One platform for students, teachers and schools — curriculum-aligned AI tutoring, true textbook structure,
            an examination &amp; practice lab, teacher paper generation, and offline learning that keeps working without internet.
          </p>
        </div>

        <div className="grid g2" style={{ marginBottom: 18 }}>
          {ECO.map((c) => (
            <div key={c.title} className="eco-card">
              <div className="ic"><Icon n={c.icon} size={26} /></div>
              <h3>{c.title}</h3><p>{c.body}</p>
            </div>
          ))}
        </div>

        <div className="grid" style={{ gridTemplateColumns: '1.15fr 0.85fr', alignItems: 'start' }}>
          <div className="card card-pad">
            <h3 style={{ marginTop: 0 }}>Explore a demo account</h3>
            <p className="muted small" style={{ marginTop: -6 }}>Password for every demo account: <span className="kbd">demo1234</span> — each role opens a different workspace with its own permissions.</p>
            <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
              {DEMOS.map((d) => (
                <button key={d.email} className="btn btn-ghost" style={{ justifyContent: 'space-between', width: '100%', padding: '13px 16px' }} onClick={() => { setEmail(d.email); setPassword('demo1234'); setMode('login'); toast(`Demo ${d.role.replace('_', ' ')} filled — press “Log in”.`); }}>
                  <span style={{ textAlign: 'left' }}><b>{d.label}</b><br /><span className="muted small">{d.desc}</span></span>
                  <Icon n="chev" size={18} />
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 20, background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 14, padding: 14 }}>
              <ZMark size={40} />
              <p className="small muted" style={{ margin: 0, lineHeight: 1.55 }}>
                <b style={{ color: '#101A35' }}>Built to the Master PRD v1.0:</b> modular architecture, provider-independent AI,
                RAG-grounded tutoring with honest uncertainty, typed-answer rubric evaluation, offline packs &amp; sync,
                role-based access, and teacher-supervised marking — handwriting recognition is a later, validated phase.
              </p>
            </div>
            <img src="/assets/logo-primary.jpg" alt="Zekâ primary logo" style={{ width: '100%', borderRadius: 14, marginTop: 16, border: '1px solid #E4E8F2' }} />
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
