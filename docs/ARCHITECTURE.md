# Zekâ AI — Architecture

## 1. System overview

```
┌──────────────────────────── Clients ────────────────────────────┐
│ Web PWA (React+TS, installable, SW-cached)   Flutter shell     │
│ Android/iOS/Windows (next) — same API + design tokens           │
└──────────────┬──────────────────────────────────────────────────┘
               │ HTTPS / JWT
┌──────────────▼──────────── FastAPI (backend/) ──────────────────┐
│ auth (bcrypt+JWT, RBAC) │ curriculum API │ attempts/progress    │
│ papers/plans │ evaluation                       │ admin/audit     │
├──────────────────────────────────────────────────────────────────┤
│ AI service layer (provider-independent)                          │
│  router (§7.4) → LocalKnowledgeProvider (offline RAG)            │
│                → CloudProvider (OpenAI/Gemini/Anthropic, env)    │
├──────────────────────────────────────────────────────────────────┤
│ PostgreSQL (users, boards, textbooks, chapters, topics,         │
│ definitions, questions, attempts, papers, evaluations,          │
│ downloads, school_classes, subscriptions, audit_log, ai_usage) │
└──────────────────────────────────────────────────────────────────┘
Local-first device store: offline packs, queued attempts → sync on reconnect.
```

## 2. Curriculum data model (PRD §3.3)

`Country → Board → Level → Class → Subject → Textbook(edition) → Chapter → Topic → Outcomes → Questions`

- Boards are rows, not constants: Punjab (seeded), Federal, Sindh, KPK — each can have different
  chapter arrangements/marking schemes because chapters hang off a *textbook edition*.
- Subjects: Biology, Mathematics, Physics, Chemistry, Computer Science, Statistics × Classes 9–12 (24 textbooks).
- Content types (§8.1): textbook topics, definitions (RAG KB), question bank (MCQ/short/long/numerical/conceptual),
  each question tagged board/class/subject/chapter/topic + difficulty + marks + rubric concepts.

## 3. AI layer

- **Retrieval first (§8.2):** score definitions/chapters/questions against the query (+ subject/class context,
  synonym map), then generate. Sources (`kind: title — chapter`) are returned and displayed.
- **Honest uncertainty:** below the retrieval threshold the tutor explicitly declines to invent a textbook
  reference and suggests a specific term/chapter — instead of hallucinating.
- **Routing (§7.4):** offline → local; online complex (prove/derive/compare/essay/long) → cloud when
  configured; online simple → local (fast, free); any cloud failure → local fallback with a visible note.
- **Languages (§4.2):** English / Urdu (RTL) / Roman Urdu lead-ins and glossaries; full Urdu generation
  improves with the on-device/cloud model behind the same interface.
- **Usage accounting:** every call increments provider usage (Admin → AI & safety).

## 4. Assessment & evaluation

- Objective: instant scoring + explanation (§4.5). Timed mode available.
- Typed (§5.5): rubric-concept coverage with synonym stems → half-mark partial credit, confidence score,
  missing-concept feedback. Wording difference alone never fails an answer. Teacher accept/override writes
  to the audit log. Backend mirror: `POST /api/evaluate` (teacher-only).
- Handwriting (§6): deferred phase; `Evaluation` model already carries reference/rubric/confidence/final-mark
  fields + audit trail so OCR plugs in without redesign.

## 5. Offline & sync (§7)

- PWA service worker caches the app shell; **offline packs** snapshot a subject's chapters+questions on-device.
- Attempts made offline are queued (`synced=false`) and flushed on reconnect with a toast; progress then agrees everywhere.
- Device compatibility checks for local LLM (llama.cpp/LiteRT-LM) run at install time in the native builds.

## 6. Security & privacy (§10, §14)

- bcrypt passwords, JWT sessions, role-based authorization on every endpoint; students can only read/write
  their own attempts/progress (enforced + tested). Least-data collection; no training on student conversations;
  flagged-response reporting; deactivation; full audit log; consent workflows to be wired with school onboarding.

## 7. Repo map

| Path | Contents |
|---|---|
| `src/lib/curriculum.ts` | Boards, subjects, chapter/topic seed structure, definitions KB |
| `src/lib/questions.ts` | Question bank seed |
| `src/lib/store.ts` | Browser data layer (schema mirrors PostgreSQL) |
| `src/lib/ai.ts` | Retrieval, local generation, routing, cloud stub via `VITE_API_URL` |
| `src/lib/scoring.ts` | Rubric evaluation + objective scoring (tested) |
| `src/lib/generate.ts` | Paper/lesson generation + DOCX/print export |
| `src/pages/*` | Student / Teacher / School / Admin workspaces |
| `backend/` | FastAPI app, SQLAlchemy models, security, AI providers, seed, tests |
| `public/assets/` | Supplied brand artwork (primary, monochrome, reverse, Z symbol) |

## 8. Performance targets (to validate on devices before release, §15)

LCP < 2.5s on mid-range Android over 4G · tutor first-token (local) < 1s for KB hits · offline pack open < 300ms ·
API p95 < 400ms for curriculum reads. Instrument via Admin overview metrics before public launch.
