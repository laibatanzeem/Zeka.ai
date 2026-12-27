import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Landing from './pages/Landing';
import { LearnPage, OfflinePage, PracticePage, ProgressPage, StudentDashboard } from './pages/Student';
import TutorPage from './pages/TutorChat';
import { EvaluatePage, LessonPage, PaperPage, TeacherDashboard } from './pages/Teacher';
import { SchoolPage } from './pages/SchoolAdmin';
import ScanLearnPage from './pages/ScanLearn';
import { AdminPage } from './pages/Admin';
import { Avatar, Icon, Logo } from './components/ui';
import type { AppCtx } from './lib/context';
import type { DB, Lang, Role, SubjectId, User } from './lib/types';
import { loadDB, resetDB, saveDB, uid } from './lib/store';

const SESSION_KEY = 'zeka_session_v1';

interface NavItem { id: string; label: string; icon: string; roles: Role[] }
const NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dash', roles: ['student', 'teacher', 'school_admin', 'platform_admin'] },
  { id: 'learn', label: 'Zekâ Learn', icon: 'book', roles: ['student'] },
  { id: 'tutor', label: 'AI Tutor', icon: 'chat', roles: ['student', 'teacher'] },
  { id: 'practice', label: 'Practice Lab', icon: 'clip', roles: ['student'] },
  { id: 'scan', label: 'Scan & Learn', icon: 'present', roles: ['student', 'teacher'] },
  { id: 'progress', label: 'My Progress', icon: 'trend', roles: ['student'] },
  { id: 'offline', label: 'Offline Library', icon: 'download', roles: ['student', 'teacher'] },
  { id: 'lesson', label: 'Lesson Planner', icon: 'pen', roles: ['teacher'] },
  { id: 'paper', label: 'Paper Generator', icon: 'file', roles: ['teacher'] },
  { id: 'evaluate', label: 'Evaluate Answers', icon: 'checkclip', roles: ['teacher'] },
  { id: 'school', label: 'Zekâ Schools', icon: 'building', roles: ['school_admin', 'teacher'] },
  { id: 'admin', label: 'Platform Admin', icon: 'shield', roles: ['platform_admin'] },
];

const ROLE_LABEL: Record<Role, string> = { student: 'Student', teacher: 'Teacher', school_admin: 'School Admin', platform_admin: 'Platform Admin' };

export default function App() {
  const [db, setDb] = useState<DB>(() => loadDB());
  const [userId, setUserId] = useState<string | null>(() => { try { return localStorage.getItem(SESSION_KEY); } catch { return null; } });
  const [page, setPage] = useState('dashboard');
  const [param, setParam] = useState<string | undefined>();
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef<number | undefined>(undefined);
  const [contextClass, setContextClass] = useState(11);
  const [curriculumSession, setCurriculumSessionState] = useState<string>(() => { try { return localStorage.getItem('zeka_curriculum_session') || '2026-27'; } catch { return '2026-27'; } });
  const setCurriculumSession = (s: string) => { setCurriculumSessionState(s); try { localStorage.setItem('zeka_curriculum_session', s); } catch { /* ignore */ } };
  const [contextSubject, setContextSubject] = useState<SubjectId | 'all'>('all');
  const [language, setLanguage] = useState<Lang>('en');
  const [onlineSim, setOnlineSim] = useState<boolean | null>(null);
  const [browserOnline, setBrowserOnline] = useState(navigator.onLine);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    const on = () => setBrowserOnline(true);
    const off = () => setBrowserOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  const online = onlineSim ?? browserOnline;
  const user = db.users.find((u) => u.id === userId) ?? null;

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 3600);
  }, []);

  const update = useCallback((fn: (draft: DB) => void, msg?: string) => {
    setDb((prev) => {
      const draft = JSON.parse(JSON.stringify(prev)) as DB;
      fn(draft);
      saveDB(draft);
      return draft;
    });
    if (msg) setTimeout(() => toast(msg), 30);
  }, [toast]);

  // Sync queued attempts when back online
  useEffect(() => {
    if (!online || !user) return;
    const queued = db.attempts.some((a) => a.userId === user.id && !a.synced);
    if (queued) {
      update((d) => d.attempts.forEach((a) => { if (a.userId === user!.id) a.synced = true; }));
      toast('Back online — offline attempts synced ✓');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  useEffect(() => {
    if (user) {
      setContextClass(user.classLevel ?? 11);
      setLanguage(user.language);
      setPage('dashboard');
    }
  }, [userId]); // eslint-disable-line

  const login = (id: string) => { localStorage.setItem(SESSION_KEY, id); setUserId(id); };
  const logout = () => { localStorage.removeItem(SESSION_KEY); setUserId(null); };

  const ctx: AppCtx = useMemo(() => ({
    db, user: user!, update, toast,
    go: (p, pr) => { setPage(p); setParam(pr); setMobileNav(false); window.scrollTo({ top: 0 }); },
    page, param, curriculumSession, setCurriculumSession, contextClass, setContextClass, contextSubject, setContextSubject,
    language,
    setLanguage: (l) => { setLanguage(l); if (user) update((d) => { const u = d.users.find((x) => x.id === user.id); if (u) u.language = l; }); },
    online, setOnlineSim, logout,
  }), [db, user, page, param, curriculumSession, contextClass, contextSubject, language, online, update, toast]); // eslint-disable-line

  if (!user) {
    return (
      <>
        <Landing db={db} toast={toast}
          onLogin={login}
          onRegister={(u: User) => update((d) => { d.users.push(u); }, 'Account created — welcome to Zekâ AI!')}
        />
        {toastMsg && <div className="toast">{toastMsg}</div>}
      </>
    );
  }

  const nav = NAV.filter((n) => n.roles.includes(user.role));
  const queuedCount = db.attempts.filter((a) => a.userId === user.id && !a.synced).length;

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        if (user.role === 'student') return <StudentDashboard {...ctx} />;
        if (user.role === 'teacher') return <TeacherDashboard {...ctx} />;
        if (user.role === 'school_admin') return <SchoolPage {...ctx} />;
        return <AdminPage {...ctx} />;
      case 'learn': return <LearnPage {...ctx} />;
      case 'tutor': return <TutorPage {...ctx} />;
      case 'practice': return <PracticePage {...ctx} />;
      case 'scan': return <ScanLearnPage {...ctx} />;
      case 'progress': return <ProgressPage {...ctx} />;
      case 'offline': return <OfflinePage {...ctx} />;
      case 'lesson': return <LessonPage {...ctx} />;
      case 'paper': return <PaperPage {...ctx} />;
      case 'evaluate': return <EvaluatePage {...ctx} />;
      case 'school': return <SchoolPage {...ctx} />;
      case 'admin': return <AdminPage {...ctx} />;
      default: return <StudentDashboard {...ctx} />;
    }
  };

  const sidebar = (
    <aside className="sidebar" style={mobileNav ? { display: 'flex', position: 'fixed', zIndex: 60, left: 0, top: 0 } : undefined}>
      <div className="brandbox"><Logo light compact={false} /></div>
      <div className="muted small" style={{ padding: '0 10px 12px', color: '#7E8DB5' }}>
        <span className="chip" style={{ background: 'rgba(255,255,255,.1)', color: '#DCE3F5' }}>{ROLE_LABEL[user.role]}</span>{' '}
        {user.classLevel ? `Class ${user.classLevel}` : ''}
      </div>
      {nav.map((n) => (
        <button key={n.id} className={`navitem ${page === n.id ? 'active' : ''}`} onClick={() => ctx.go(n.id)}>
          <Icon n={n.icon} size={19} /> {n.label}
          {n.id === 'evaluate' && db.evaluations.some((e) => e.status === 'pending') && <span className="chip" style={{ marginLeft: 'auto', background: '#F59E0B', color: '#fff' }}>{db.evaluations.filter((e) => e.status === 'pending').length}</span>}
          {n.id === 'offline' && queuedCount > 0 && <span className="chip" style={{ marginLeft: 'auto', background: '#F59E0B', color: '#fff' }}>{queuedCount}</span>}
        </button>
      ))}
      <div className="side-foot">
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '0 4px' }}>
          <Avatar name={user.name} hue={user.avatarHue} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
            <div className="small" style={{ color: '#7E8DB5' }}>{user.email}{user.authProvider === 'google' && <span className="chip" style={{ marginLeft: 6, background: 'rgba(255,255,255,.14)', color: '#DCE3F5', fontSize: 10, padding: '2px 8px' }}>Google</span>}</div>
          </div>
        </div>
        <button className="navitem" style={{ marginTop: 10 }} onClick={logout}><Icon n="logout" size={18} /> Log out</button>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {sidebar}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div className="topbar">
          <button className="btn btn-ghost btn-sm mobile-menu-btn" id="menuBtn" onClick={() => setMobileNav(!mobileNav)}><Icon n="layers" size={17} /></button>
          <b style={{ fontSize: 15 }}>{NAV.find((n) => n.id === page)?.label ?? 'Zekâ AI'}</b>
          <span style={{ flex: 1 }} />
          <span className="chip chip-blue">Punjab Board</span>
          <select className="input" style={{ width: 'auto', padding: '7px 10px', fontSize: 13, fontWeight: 650 }} value={curriculumSession} title="Syllabus session (PECTAA)"
            onChange={(e) => { setCurriculumSession(e.target.value); toast(`Syllabus switched to ${e.target.value === '2026-27' ? '2026–27 (New PECTAA)' : '2025–26'} — textbooks, tests & tutor updated.`); }}>
            <option value="2026-27">2026–27 Syllabus</option>
            <option value="2025-26">2025–26 Syllabus</option>
          </select>
          <select className="input" style={{ width: 'auto', padding: '7px 10px', fontSize: 13 }} value={contextClass} onChange={(e) => setContextClass(Number(e.target.value))}>
            {[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}
          </select>
          <select className="input" style={{ width: 'auto', padding: '7px 10px', fontSize: 13 }} value={language} onChange={(e) => ctx.setLanguage(e.target.value as Lang)}>
            <option value="en">English</option><option value="roman">Roman Urdu</option><option value="ur">اردو</option>
          </select>
          <span className={`chip ${online ? 'chip-good' : 'chip-warn'}`} title={online ? 'Connected' : 'Offline — local features active'}>
            <Icon n={online ? 'wifi' : 'wifioff'} size={13} /> {online ? 'Online' : 'Offline'}{queuedCount ? ` · ${queuedCount} to sync` : ''}
          </span>
          <button className="btn btn-ghost btn-sm" title="Reset demo data" onClick={() => { const fresh = resetDB(); setDb(fresh); logout(); toast('Demo data reset.'); }}><Icon n="db" size={15} /></button>
          <Avatar name={user.name} hue={user.avatarHue} />
        </div>
        <div className="main-wrap">{renderPage()}</div>
        <footer style={{ textAlign: 'center', padding: '8px 20px 26px' }} className="muted small">
          Zekâ AI — one connected education ecosystem · Phase 1–5 foundation (web PWA + FastAPI contract for Flutter/Android/iOS/Windows) · AI answers labelled with source &amp; confidence.
        </footer>
      </div>
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}
