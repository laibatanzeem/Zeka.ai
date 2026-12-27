/* Local-first data layer (PRD §7, §11). Mirrors the PostgreSQL schema implemented
   in backend/; in the browser it persists to localStorage and syncs attempts made
   offline when connectivity returns. No student data leaves the device except via
   the provider-independent API layer. */
import type { DB, Institution, SubjectId, Textbook } from './types';
import { BOARDS, DEFINITIONS, buildChapters, buildTextbooks } from './curriculum';
import { attachChapterIds, buildQuestions } from './questions';

const KEY = 'zeka_db_v1';

export function hashPassword(pw: string): string {
  // Demo-grade in-browser hash. The FastAPI backend uses bcrypt (see backend/).
  let h = 5381;
  for (let i = 0; i < pw.length; i++) h = ((h << 5) + h + pw.charCodeAt(i)) >>> 0;
  return `djb2:${h.toString(16)}`;
}

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
export { uid };

export function seedDB(): DB {
  const textbooks = [...buildTextbooks('punjab', '2026-27'), ...buildTextbooks('punjab', '2025-26')];
  const chapters = buildChapters(textbooks);
  const tbMap = new Map(textbooks.map((t) => [t.id, { classLevel: t.classLevel, subjectId: t.subjectId, title: '', textbookId: t.id }]));
  const questions = attachChapterIds(buildQuestions([], tbMap), chapters, textbooks);

  const inst: Institution = { id: 'inst-ggc', name: 'Government Graduate College, Gujrat', city: 'Gujrat, Punjab', boardId: 'punjab', session: '2026–27', plan: 'Institution Pro', createdAt: new Date().toISOString() };

  return {
    boards: BOARDS,
    textbooks,
    chapters,
    definitions: DEFINITIONS,
    questions,
    institutions: [inst],
    users: [
      { id: 'u-student', name: 'Ayesha Khan', email: 'student@zeka.ai', passwordHash: hashPassword('demo1234'), role: 'student', boardId: 'punjab', classLevel: 11, section: 'A', institutionId: inst.id, language: 'en', avatarHue: 222, active: true, createdAt: new Date().toISOString() },
      { id: 'u-student2', name: 'Bilal Ahmed', email: 'bilal@zeka.ai', passwordHash: hashPassword('demo1234'), role: 'student', boardId: 'punjab', classLevel: 10, section: 'B', institutionId: inst.id, language: 'roman', avatarHue: 262, active: true, createdAt: new Date().toISOString() },
      { id: 'u-student3', name: 'Fatima Noor', email: 'fatima@zeka.ai', passwordHash: hashPassword('demo1234'), role: 'student', boardId: 'punjab', classLevel: 12, section: 'A', institutionId: inst.id, language: 'ur', avatarHue: 160, active: true, createdAt: new Date().toISOString() },
      { id: 'u-teacher', name: 'Dr. Sana Tariq', email: 'teacher@zeka.ai', passwordHash: hashPassword('demo1234'), role: 'teacher', boardId: 'punjab', institutionId: inst.id, language: 'en', avatarHue: 280, active: true, createdAt: new Date().toISOString() },
      { id: 'u-admin', name: 'Platform Admin', email: 'admin@zeka.ai', passwordHash: hashPassword('demo1234'), role: 'platform_admin', boardId: 'punjab', language: 'en', avatarHue: 20, active: true, createdAt: new Date().toISOString() },
    ],
    attempts: [],
    progress: [],
    papers: [],
    lessonPlans: [],
    tutorThreads: [],
    evaluations: [
      { id: uid(), teacherId: 'u-teacher', studentName: 'Bilal Ahmed', questionText: 'Explain why ice floats on water in terms of hydrogen bonding.', referenceAnswer: 'In ice, hydrogen bonding forms an open cage-like lattice with empty spaces, making ice less dense than liquid water, so it floats.', rubric: ['hydrogen bonding', 'open lattice', 'less dense', 'floats'], studentAnswer: 'Ice floats because it is less dense than water. Its hydrogen bonds arrange in a loose structure.', aiScore: 0, aiFeedback: '', confidence: 0, finalScore: null, status: 'pending', createdAt: new Date().toISOString() },
      { id: uid(), teacherId: 'u-teacher', studentName: 'Ayesha Khan', questionText: 'State Faraday’s law of electromagnetic induction.', referenceAnswer: 'The induced EMF equals the rate of change of magnetic flux through the coil.', rubric: ['rate of change of flux', 'induced emf'], studentAnswer: 'When magnetic flux changes, an emf is induced whose size depends on how fast the flux changes.', aiScore: 0, aiFeedback: '', confidence: 0, finalScore: null, status: 'pending', createdAt: new Date().toISOString() },
    ],
    downloads: [],
    schoolClasses: [
      { id: uid(), institutionId: inst.id, classLevel: 9, section: 'A', teacherId: 'u-teacher', subjectId: 'physics' },
      { id: uid(), institutionId: inst.id, classLevel: 10, section: 'B', teacherId: 'u-teacher', subjectId: 'chemistry' },
      { id: uid(), institutionId: inst.id, classLevel: 11, section: 'A', teacherId: 'u-teacher', subjectId: 'biology' },
      { id: uid(), institutionId: inst.id, classLevel: 12, section: 'A', subjectId: 'mathematics' },
    ],
    audit: [{ id: uid(), actorId: 'system', action: 'seed', detail: 'Database seeded with Punjab Board Classes 9–12, six subjects.', createdAt: new Date().toISOString() }],
    aiUsage: [
      { provider: 'Local Knowledge Engine (offline)', calls: 128, tokensEst: 41200 },
      { provider: 'Cloud provider (not configured)', calls: 0, tokensEst: 0 },
    ],
    subscriptions: [
      { id: 'sub-1', ownerLabel: 'Ayesha Khan (Student Free)', plan: 'Free + limited cloud AI', status: 'active', seats: 1 },
      { id: 'sub-2', ownerLabel: 'Dr. Sana Tariq (Teacher)', plan: 'Teacher Premium', status: 'active', seats: 1 },
      { id: 'sub-3', ownerLabel: 'Government Graduate College, Gujrat', plan: 'Institution Pro', status: 'active', seats: 850 },
    ],
  };
}

export function loadDB(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const db = JSON.parse(raw) as DB;
      if (db && db.users && db.chapters) {
        // Forward migration: pre-2026-27 demo DBs have no session on textbooks.
        // Keep all existing data/progress as the 2025-26 set and add the 2026-27 set alongside.
        if (db.textbooks?.length && !('session' in db.textbooks[0])) {
          db.textbooks.forEach((t) => { (t as Textbook).session = '2025-26'; });
          const fresh26 = buildTextbooks('punjab', '2026-27');
          db.textbooks = [...fresh26, ...db.textbooks];
          db.chapters = [...buildChapters(fresh26), ...db.chapters];
          saveDB(db);
        }
        // Real PCTB structures (PECTAA 2026–27 prep): replace placeholder Class 9/10/11/12 chapters
        // + their bank questions with the verified SNC book structures. Idempotent per class:
        // runs only while that class's Biology Ch. 1 still has the old placeholder title.
        const realClasses: [number, string, string, SubjectId[]][] = [
          [9, 'The Science of Biology', '2026–27 PECTAA New Syllabus — PCTB textbook · BISE 2027 smart syllabus (Notif. 1238)', ['biology', 'mathematics', 'physics', 'chemistry', 'computer-science']],
          [10, 'Human Digestive System', '2026–27 PECTAA New Syllabus — PCTB textbook · BISE 2027 smart syllabus (Notif. 1266)', ['biology', 'mathematics', 'physics', 'chemistry', 'computer-science']],
          [11, 'Biodiversity and Classification', '2026–27 PECTAA New Syllabus — PCTB textbook · BISE 2027 smart syllabus (Notif. 1239)', ['biology', 'mathematics', 'physics', 'chemistry', 'computer-science', 'statistics']],
          [12, 'Thermoregulation and Osmoregulation', '2026–27 PECTAA New Syllabus — PCTB textbook · BISE 2027 smart syllabus (Notif. 1258)', ['biology', 'mathematics', 'physics', 'chemistry', 'computer-science', 'statistics']],
        ];
        for (const [cls, marker, edition26, realSubs] of realClasses) {
          const ctbs = (db.textbooks ?? []).filter((t) => t.boardId === 'punjab' && t.classLevel === cls && realSubs.includes(t.subjectId));
          const bioCh1 = db.chapters.find((c) => c.textbookId === `punjab-2026-27-${cls}-biology` && c.number === 1);
          if (ctbs.length === realSubs.length * 2 && bioCh1 && bioCh1.title !== marker) {
            const freshCh = buildChapters(ctbs);
            const oldIds = new Set(db.chapters.filter((c) => ctbs.some((t) => t.id === c.textbookId)).map((c) => c.id));
            db.chapters = [...db.chapters.filter((c) => !oldIds.has(c.id)), ...freshCh];
            db.questions = db.questions.filter((q) => !oldIds.has(q.chapterId));
            const tbMapN = new Map(ctbs.map((t) => [t.id, { classLevel: t.classLevel, subjectId: t.subjectId, title: '', textbookId: t.id }]));
            const regen = attachChapterIds(buildQuestions([], tbMapN), freshCh, ctbs).map((q) => ({ ...q, id: `q${uid()}` }));
            db.questions = [...db.questions, ...regen];
            db.textbooks.forEach((t) => { if (t.id.startsWith(`punjab-2026-27-${cls}-`) && t.classLevel === cls) t.edition = edition26; });
            saveDB(db);
          }
        }
        // Zekâ Schools removed (Dec 2026): purge legacy school_admin accounts from
        // existing installs and clear a stale session that pointed at one.
        const beforeUsers = db.users.length;
        db.users = db.users.filter((u) => (u as unknown as { role: string }).role !== 'school_admin');
        if (db.users.length !== beforeUsers) {
          try {
            const sid = localStorage.getItem('zeka_session_v1');
            if (sid && !db.users.some((u) => u.id === sid)) localStorage.removeItem('zeka_session_v1');
          } catch { /* ignore */ }
          saveDB(db);
        }
        return db;
      }
    }
  } catch { /* fall through to seed */ }
  const db = seedDB();
  saveDB(db);
  return db;
}

export function saveDB(db: DB) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* quota — downloads are the large part */ }
}

export function resetDB(): DB {
  localStorage.removeItem(KEY);
  localStorage.removeItem('zeka_session_v1');
  const db = seedDB();
  saveDB(db);
  return db;
}
