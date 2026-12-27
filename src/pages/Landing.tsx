import React, { useState } from 'react';
import { Icon, Logo, ZMark } from '../components/ui';
import type { DB, Role, User } from '../lib/types';
import { hashPassword, uid } from '../lib/store';
import { buildGoogleUser, isEmailVerified, profileFromCredential, type GoogleProfile } from '../lib/googleAuth';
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
  'English, Urdu & Roman Urdu · PECTAA 2026–27 syllabus first, more boards next',
];

function GoogleG({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

const GOOGLE_DEMO_ACCOUNTS: { name: string; email: string; role: Role; desc: string; hue: number }[] = [
  { name: 'Ayesha Khan', email: 'ayesha.khan@gmail.com', role: 'student', desc: 'Student · Class 11', hue: 222 },
  { name: 'Dr. Sana Tariq', email: 'sana.tariq@gmail.com', role: 'teacher', desc: 'Teacher', hue: 280 },
  { name: 'Principal Office', email: 'office@ggc.edu.pk', role: 'school_admin', desc: 'School administrator', hue: 200 },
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
    onRegister(u); onLogin(u.id);
  };

  const quickDemo = (em: string) => { setEmail(em); setPassword('demo1234'); setMode('login'); setErr(''); };

  // ---- Google Sign-In ----
  const [showGoogleDemo, setShowGoogleDemo] = useState(false);
  const gisRef = React.useRef<HTMLDivElement>(null);
  const googleClientId = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GOOGLE_CLIENT_ID;

  const finishGoogle = (profile: GoogleProfile, roleOverride?: Role) => {
    const { user, isNew } = buildGoogleUser(profile, db.users, roleOverride);
    if (isNew) onRegister(user);
    onLogin(user.id);
    setShowGoogleDemo(false);
    toast(`Welcome${isNew ? ' to Zekâ AI' : ' back'}, ${user.name.split(' ')[0]} — signed in with Google.`);
  };

  // Real Google Identity Services when GOOGLE_CLIENT_ID is configured (VITE_GOOGLE_CLIENT_ID).
  React.useEffect(() => {
    if (!googleClientId) return;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => {
      const g = (window as unknown as { google?: any }).google;
      if (!g || !gisRef.current) return;
      g.accounts.id.initialize({
        client_id: googleClientId,
        callback: (resp: { credential: string }) => {
          try {
            const profile = profileFromCredential(resp.credential);
            if (!isEmailVerified(profile)) { toast('Google did not verify this email address.'); return; }
            finishGoogle(profile);
          } catch { toast('Could not read the Google credential — please try again.'); }
        },
      });
      g.accounts.id.renderButton(gisRef.current, { theme: 'outline', size: 'large', width: 296, text: 'continue_with', shape: 'rectangular' });
    };
    document.head.appendChild(script);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleClientId]);

  const startGoogle = () => {
    if (googleClientId) {
      const btn = gisRef.current?.querySelector('button') as HTMLElement | null;
      if (btn) { btn.click(); return; }
      toast('Google is still loading — try again in a moment.');
      return;
    }
    setShowGoogleDemo(true); // preview demo chooser (no Client ID configured in this deployment)
  };

  return (
    <div>
      <header style={{ background: '#fff', borderBottom: '1px solid #E4E8F2', padding: '12px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, position: 'sticky', top: 0, zIndex: 30 }}>
        <Logo />
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="chip chip-blue">PECTAA 2026–27 Syllabus · Classes 9–12</span>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0 4px' }}>
                  <span style={{ flex: 1, borderTop: '1px solid #E4E8F2' }} /><span className="muted small">or</span><span style={{ flex: 1, borderTop: '1px solid #E4E8F2' }} />
                </div>
                {googleClientId ? (
                  <div ref={gisRef} style={{ display: 'flex', justifyContent: 'center', marginTop: 8, minHeight: 44 }} />
                ) : (
                  <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: 8, padding: '11px 18px' }} onClick={startGoogle}>
                    <GoogleG /> Continue with Google
                  </button>
                )}
                <p className="muted small" style={{ marginTop: 8, textAlign: 'center' }}>New here? Google creates your student account instantly — or use “Create account” above.</p>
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
        {showGoogleDemo && (
          <div className="modal-bg" onClick={() => setShowGoogleDemo(false)}>
            <div className="modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <GoogleG size={26} /><h3 style={{ margin: 0 }}>Choose an account</h3>
              </div>
              <p className="muted small" style={{ lineHeight: 1.55 }}>to continue to <b style={{ color: '#101A35' }}>Zekâ AI</b></p>
              <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                {GOOGLE_DEMO_ACCOUNTS.map((a) => (
                  <button key={a.email} className="btn btn-ghost" style={{ justifyContent: 'flex-start', width: '100%', padding: '11px 14px', gap: 12 }} onClick={() => finishGoogle({ sub: a.email, email: a.email, name: a.name, email_verified: true }, a.role)}>
                    <span className="avatar" style={{ width: 36, height: 36, background: `linear-gradient(135deg,hsl(${a.hue},72%,45%),hsl(${a.hue + 40},72%,55%))`, fontSize: 14 }}>{a.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>
                    <span style={{ textAlign: 'left' }}><b style={{ fontSize: 14.5 }}>{a.name}</b><br /><span className="muted small">{a.email}</span></span>
                    <span className="chip chip-blue" style={{ marginLeft: 'auto' }}>{a.desc}</span>
                  </button>
                ))}
              </div>
              <div style={{ background: '#F7F8FC', border: '1px solid #E4E8F2', borderRadius: 12, padding: '10px 13px', marginTop: 14, fontSize: 12.5, lineHeight: 1.6 }} className="muted">
                <b style={{ color: '#101A35' }}>Preview demo:</b> this deployment has no Google Client ID configured, so accounts are simulated locally. In production Zekâ loads Google Identity Services, sends the ID token to the backend (<span className="kbd">POST /api/auth/google</span>) which verifies it with Google — same one-tap experience, cryptographically verified.
              </div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => setShowGoogleDemo(false)}>Cancel</button>
            </div>
          </div>
        )}
        <p className="muted small" style={{ textAlign: 'center', padding: '26px 0 34px' }}>Zekâ AI · Midnight Navy #101A35 · Electric Blue #4169F5 · Violet #7657E8 · For Pakistan's classrooms — online and offline.</p>
      </div>
    </div>
  );
}
