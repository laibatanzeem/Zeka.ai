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
          <Logo compact />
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
        <aside className={`drawer ${panel}`}>
          <div className="drawer-head">
            <span className="drawer-title rail-hide">Menu</span>
            <button type="button" className="icon-btn rail-show" title="Expand panel" onClick={cyclePanel}><Icon n="layers" size={18} /></button>
            <button type="button" className="icon-btn rail-hide" title="Collapse panel" onClick={closePanel} style={{ fontSize: 15, lineHeight: 1 }}>✕</button>
          </div>
          <button type="button" className="btn btn-p drawer-newchat" onClick={() => openThread('new')} title="New chat"><Icon n="chat" size={16} /> <span className="dlabel">New chat</span></button>

          <button type="button" className="drawer-nav rail-show" title="Search chats" onClick={expandAndSearch}><Icon n="search" size={19} /></button>

          <div className="drawer-section rail-hide">
            <div className="drawer-label">History</div>
            <div style={{ position: 'relative', margin: '0 4px 8px' }}>
              <input ref={searchRef} className="input drawer-search" placeholder="Search chats…" value={drawerSearch} onChange={(e) => setDrawerSearch(e.target.value)} />
              <span style={{ position: 'absolute', left: 11, top: 10, color: '#66708A' }}><Icon n="search" size={16} /></span>
            </div>
            {histFiltered.length === 0 && <p className="muted small" style={{ padding: '4px 8px' }}>{drawerSearch ? 'No chats match your search.' : 'No chats yet — tap New chat above.'}</p>}
            {histGroups.map(([label, items]) => (
              <div key={label} style={{ marginBottom: 10 }}>
                <div className="drawer-grouplabel">{label}</div>
                {items.map((t) => (
                  <div key={t.id} className={`drawer-item ${t.id === activeThreadId ? 'active' : ''}`} title={t.title} onClick={() => openThread(t.id)}>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span className="drawer-item-title">{t.title}</span>
                      <span className="muted" style={{ fontSize: 11 }}>{t.subjectId ? subjectName(t.subjectId) : ''}{t.classLevel ? ` · Class ${t.classLevel}` : ''} · {t.messages.length} msgs</span>
                    </span>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }} title="Delete chat" onClick={(e) => { e.stopPropagation(); deleteThread(t.id); }}><Icon n="bad" size={13} /></button>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="drawer-section">
            <div className="drawer-label rail-hide">Other options</div>
            {nav.map((n) => (
              <button key={n.id} type="button" className={`drawer-nav ${page === n.id ? 'active' : ''}`} onClick={() => ctx.go(n.id)}>
                <Icon n={n.icon} size={19} /> <span className="dlabel">{n.label}</span>
                {n.id === 'evaluate' && db.evaluations.some((e) => e.status === 'pending') && <span className="chip rail-hide" style={{ marginLeft: 'auto', background: '#F59E0B', color: '#fff' }}>{db.evaluations.filter((e) => e.status === 'pending').length}</span>}
                {n.id === 'offline' && queuedCount > 0 && <span className="chip rail-hide" style={{ marginLeft: 'auto', background: '#F59E0B', color: '#fff' }}>{queuedCount}</span>}
              </button>
            ))}
          </div>

          <div className="drawer-section rail-hide">
            <div className="drawer-label">Settings</div>
            <label className="drawer-setrow"><span>Studying class</span>
              <select className="input" value={contextClass} onChange={(e) => setContextClass(Number(e.target.value))}>{[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}</select>
            </label>
            <label className="drawer-setrow"><span>Language</span>
              <select className="input" value={language} onChange={(e) => ctx.setLanguage(e.target.value as Lang)}>
                <option value="en">English</option><option value="roman">Roman Urdu</option><option value="ur">اردو</option>
              </select>
            </label>
            <button type="button" className="btn btn-ghost btn-sm" style={{ margin: '6px 8px 0' }} title="Reset demo data" onClick={() => { const fresh = resetDB(); setDb(fresh); setActiveThreadId(null); logout(); toast('Demo data reset.'); }}><Icon n="db" size={15} /> Reset demo data</button>
          </div>

          <div className="drawer-foot">
            <div className="user-row" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '0 4px' }}>
              <Avatar name={user.name} hue={user.avatarHue} />
              <div className="dlabel" style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: '#101A35', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                <div className="small muted">{user.email}{user.authProvider === 'google' && <span className="chip chip-blue" style={{ marginLeft: 6, fontSize: 10, padding: '2px 8px' }}>Google</span>}</div>
                <div className="small muted">{ROLE_LABEL[user.role]}{user.classLevel ? ` · Class ${user.classLevel}` : ''}</div>
              </div>
            </div>
            <button type="button" className="drawer-nav" style={{ marginTop: 10 }} onClick={logout}><Icon n="logout" size={18} /> <span className="dlabel">Log out</span></button>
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
