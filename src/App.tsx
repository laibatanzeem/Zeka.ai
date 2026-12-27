import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Landing from './pages/Landing';
import { LearnPage, OfflinePage, PracticePage, ProgressPage, StudentDashboard } from './pages/Student';
import TutorPage from './pages/TutorChat';
import { EvaluatePage, LessonPage, PaperPage, TeacherDashboard } from './pages/Teacher';
import { SchoolPage } from './pages/SchoolAdmin';
import ScanLearnPage from './pages/ScanLearn';
import { AdminPage } from './pages/Admin';
import { Avatar, Icon, ZMark } from './components/ui';
import type { AppCtx } from './lib/context';
import type { DB, Lang, Role, SubjectId, User } from './lib/types';
import { loadDB, resetDB, saveDB, uid } from './lib/store';
import { subjectName } from './lib/curriculum';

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

function threadGroup(iso: string): string {
  const d = new Date(iso); const now = new Date();
  if (d.toDateString() === now.toDateString()) return 'Today';
  if (now.getTime() - d.getTime() < 7 * 24 * 3600 * 1000) return 'Previous 7 days';
  return 'Older';
}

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
  const [panel, setPanel] = useState<'closed' | 'rail' | 'full'>(() => (typeof window !== 'undefined' && window.innerWidth >= 1100 ? 'rail' : 'closed'));
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [drawerSearch, setDrawerSearch] = useState('');

  useEffect(() => {
    const on = () => setBrowserOnline(true);
    const off = () => setBrowserOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    if ('serviceWorker' in navigator) {
      const previewHost = location.port === '5173' || location.hostname.endsWith('.e2b.app');
      if (previewHost) {
        // Live preview must never be served by a stale service worker: evict any registration
        // and clear all caches so this tab can never revert to an old cached shell.
        navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
        if ('caches' in window) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {});
      } else {
        navigator.serviceWorker.register('/sw.js?v=3').catch(() => {});
      }
    }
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
    go: (p, pr) => { setPage(p); setParam(pr); if (typeof window !== 'undefined' && window.innerWidth < 1100) setPanel('closed'); window.scrollTo({ top: 0 }); },
    page, param, curriculumSession, setCurriculumSession, contextClass, setContextClass, contextSubject, setContextSubject,
    language,
    setLanguage: (l) => { setLanguage(l); if (user) update((d) => { const u = d.users.find((x) => x.id === user.id); if (u) u.language = l; }); },
    online, setOnlineSim, logout, openThreadId, setOpenThreadId,
  }), [db, user, page, param, curriculumSession, contextClass, contextSubject, language, online, update, toast, openThreadId]); // eslint-disable-line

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

  const myThreads = db.tutorThreads.filter((t) => t.userId === user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const histFiltered = myThreads.filter((t) => t.title.toLowerCase().includes(drawerSearch.trim().toLowerCase()));
  const histGroups: [string, typeof myThreads][] = [];
  for (const t of histFiltered) {
    const g = threadGroup(t.updatedAt);
    const e = histGroups.find(([l]) => l === g);
    if (e) e[1].push(t); else histGroups.push([g, [t]]);
  }
  const openThread = (id: string) => { if (id !== 'new') setActiveThreadId(id); setOpenThreadId(id); ctx.go('tutor'); };
  const deleteThread = (id: string) => {
    update((d) => { d.tutorThreads = d.tutorThreads.filter((t) => t.id !== id); }, 'Chat deleted.');
    if (activeThreadId === id) setActiveThreadId(null);
  };
  const isNarrow = () => typeof window !== 'undefined' && window.innerWidth < 1100;
  const cyclePanel = () => setPanel((pn) => (isNarrow() ? (pn === 'full' ? 'closed' : 'full') : pn === 'full' ? 'rail' : 'full'));
  const closePanel = () => setPanel(isNarrow() ? 'closed' : 'rail');
  const searchRef = useRef<HTMLInputElement>(null);
  const expandAndSearch = () => { setPanel('full'); window.setTimeout(() => searchRef.current?.focus(), 80); };

  return (
    <div className="app-shell">
      <header className="app-header">
        <button type="button" className="icon-btn header-toggle" title={panel === 'full' ? 'Collapse panel' : 'Expand panel — history & options'} onClick={cyclePanel}><Icon n="layers" size={19} /></button>
        <button type="button" onClick={() => ctx.go('dashboard')} title="Zekâ AI — home" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <span className="hdr-logo">
            <ZMark size={36} />
            <span className="hdr-logo-text">
              <span className="hdr-logo-name">Zekâ</span>
              <span className="hdr-logo-sub">AI EDUCATION ECOSYSTEM</span>
            </span>
          </span>
        </button>
        <span style={{ flex: 1 }} />
        <select className="input header-select" value={curriculumSession} title="Syllabus module (PECTAA) — 2026–27 new syllabus or 2025–26"
          onChange={(e) => { setCurriculumSession(e.target.value); toast(`Syllabus switched to ${e.target.value === '2026-27' ? '2026–27 (New PECTAA)' : '2025–26'} — textbooks, tests & tutor updated.`); }}>
          <option value="2026-27">2026–27 Module</option>
          <option value="2025-26">2025–26 Module</option>
        </select>
        <span className={`chip ${online ? 'chip-good' : 'chip-warn'} online-badge`} title={online ? 'Online — cloud AI available' : 'Offline — on-device features active'}>
          <Icon n={online ? 'wifi' : 'wifioff'} size={13} /> <span className="online-badge-text">{online ? 'Online' : 'Offline'}{queuedCount ? ` · ${queuedCount} to sync` : ''}</span>
        </span>
      </header>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <aside className={`dpanel ${panel}`}>
          <div className="dp-head">
            <span className="dp-title dp-fullonly">Menu</span>
            <button type="button" className="icon-btn dp-railonly" title="Expand panel" onClick={cyclePanel}><Icon n="layers" size={19} /></button>
            <button type="button" className="icon-btn dp-fullonly" title="Collapse panel" onClick={closePanel} style={{ fontSize: 15, lineHeight: 1 }}>✕</button>
          </div>
          <button type="button" className="dp-new" title="New chat" onClick={() => openThread('new')}><Icon n="pen" size={18} /><span className="dp-label">New chat</span></button>
          <button type="button" className="dp-item dp-railonly" title="Search chats" onClick={expandAndSearch}><span className="dp-ic"><Icon n="search" size={20} /></span></button>

          <div className="dp-sec dp-fullonly">
            <div className="dp-slabel">History</div>
            <div className="dp-searchwrap">
              <span className="dp-searchic"><Icon n="search" size={15} /></span>
              <input ref={searchRef} className="dp-search" placeholder="Search chats" value={drawerSearch} onChange={(e) => setDrawerSearch(e.target.value)} />
            </div>
            {histFiltered.length === 0 && <p className="dp-empty">{drawerSearch ? 'No chats match.' : 'No chats yet.'}</p>}
            {histGroups.map(([label, items]) => (
              <div key={label} className="dp-group">
                <div className="dp-glabel">{label}</div>
                {items.map((t) => (
                  <div key={t.id} className={`dp-hitem ${t.id === activeThreadId ? 'active' : ''}`} title={t.title} onClick={() => openThread(t.id)}>
                    <span className="dp-hmain">
                      <span className="dp-htitle">{t.title}</span>
                      <span className="dp-hsub">{t.subjectId ? subjectName(t.subjectId) : ''}{t.classLevel ? ` · Class ${t.classLevel}` : ''} · {t.messages.length} msgs</span>
                    </span>
                    <button type="button" className="dp-del" title="Delete chat" onClick={(e) => { e.stopPropagation(); deleteThread(t.id); }}><Icon n="bad" size={15} /></button>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="dp-sec">
            <div className="dp-slabel dp-fullonly">Other options</div>
            <nav className="dp-navlist">
              {nav.map((n) => (
                <button key={n.id} type="button" className={`dp-item ${page === n.id ? 'active' : ''}`} title={n.label} onClick={() => ctx.go(n.id)}>
                  <span className="dp-ic"><Icon n={n.icon} size={20} /></span>
                  <span className="dp-label">{n.label}</span>
                  {n.id === 'evaluate' && db.evaluations.some((e) => e.status === 'pending') && <span className="dp-badge dp-fullonly">{db.evaluations.filter((e) => e.status === 'pending').length}</span>}
                  {n.id === 'offline' && queuedCount > 0 && <span className="dp-badge dp-fullonly">{queuedCount}</span>}
                </button>
              ))}
            </nav>
          </div>

          <div className="dp-sec dp-fullonly">
            <div className="dp-slabel">Settings</div>
            <label className="dp-setrow"><span>Studying class</span>
              <select value={contextClass} onChange={(e) => setContextClass(Number(e.target.value))}>{[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}</select>
            </label>
            <label className="dp-setrow"><span>Language</span>
              <select value={language} onChange={(e) => ctx.setLanguage(e.target.value as Lang)}>
                <option value="en">English</option><option value="roman">Roman Urdu</option><option value="ur">اردو</option>
              </select>
            </label>
            <button type="button" className="dp-reset" title="Reset demo data" onClick={() => { const fresh = resetDB(); setDb(fresh); setActiveThreadId(null); logout(); toast('Demo data reset.'); }}><Icon n="db" size={15} /> Reset demo data</button>
          </div>

          <div className="dp-foot">
            <div className="dp-user">
              <Avatar name={user.name} hue={user.avatarHue} />
              <span className="dp-label dp-umeta">
                <b>{user.name}</b>
                <small>{user.email}{user.authProvider === 'google' ? ' · Google' : ''}</small>
                <small>{ROLE_LABEL[user.role]}{user.classLevel ? ` · Class ${user.classLevel}` : ''}</small>
              </span>
            </div>
            <button type="button" className="dp-item" title="Log out" onClick={logout}><span className="dp-ic"><Icon n="logout" size={19} /></span><span className="dp-label">Log out</span></button>
          </div>
        </aside>
        {panel === 'full' && <div className="drawer-backdrop" onClick={() => setPanel('closed')} />}
        <div className="content-col">
          <div className="main-wrap">{renderPage()}</div>
          <footer style={{ textAlign: 'center', padding: '8px 20px 26px' }} className="muted small">
            Zekâ AI — one connected education ecosystem · Phase 1–5 foundation (web PWA + FastAPI contract for Flutter/Android/iOS/Windows) · AI answers labelled with source &amp; confidence.
          </footer>
        </div>
      </div>
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}
