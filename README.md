# Zekâ AI — AI Education Ecosystem

**One connected education ecosystem** for students, teachers and schools: curriculum-aligned AI tutoring,
an examination & practice lab, teacher productivity tools, school management, and offline learning —
built to the **Master PRD v1.0** (December 2026, initial market Pakistan, Punjab Board Classes 9–12).

Brand: Midnight Navy `#101A35` · Electric Blue `#4169F5` · Violet `#7657E8` · Soft White `#F7F8FC`

## The ecosystem (four connected products, one platform)

| Product | What it does |
|---|---|
| **Zekâ Learn** (§4) | Student dashboard, board→textbook→chapter→topic learning, AI Tutor, practice lab, progress |
| **Zekâ Teach** (§5–6) | Lesson planner, examination paper generator (edit → approve → DOCX/PDF), worksheets, rubric answer evaluation with teacher override |
| **Zekâ Schools** (§9) | Institution setup, student/teacher accounts, classes & sections, teacher assignment, academic analytics |
| **Zekâ Intelligence** (§7–8) | Provider-independent AI layer: local knowledge engine (offline) + cloud providers, RAG grounding with sources & honest confidence |

## Quick start

### Frontend (web PWA — installable, offline-capable)
```bash
npm install
npm run dev        # http://localhost:5173  (binds 0.0.0.0)
npm test           # 20 unit tests (scoring, curriculum integrity, tutor grounding)
npm run build
```
Demo logins (password `demo1234`): `student@zeka.ai` · `teacher@zeka.ai` · `school@zeka.ai` · `admin@zeka.ai`
— each role opens a different workspace with its own permissions.

### Backend (FastAPI + PostgreSQL-ready)
```bash
cd backend
pip install -r requirements.txt
python seed.py                      # demo accounts + knowledge base
uvicorn main:app --reload --port 8000
pytest                              # API tests: auth, RBAC/privacy, tutor, evaluation
```
Set `DATABASE_URL` for PostgreSQL (see `docker-compose.yml`); set `OPENAI_API_KEY` / `GEMINI_API_KEY` /
`ANTHROPIC_API_KEY` to enable cloud tutoring. Keys live **only** on the server. Without keys the tutor
answers from the local knowledge engine — fully offline-safe.

**Google Sign-In:** create an OAuth 2.0 Web Client ID in Google Cloud Console (authorized JavaScript origin = your app URL), then set `GOOGLE_CLIENT_ID` on the backend and `VITE_GOOGLE_CLIENT_ID` on the frontend. The frontend loads Google Identity Services; the backend verifies ID tokens at `POST /api/auth/google` (audience-checked) and links/creates the Zekâ account by verified email. Without a Client ID the UI shows a clearly-labelled demo account chooser.

## Architecture at a glance

```
Flutter (Android/iOS/Windows) ─┐
Web PWA (this repo, src/) ─────┼─► FastAPI API (backend/) ─► PostgreSQL
                               │        ├─ auth (bcrypt + JWT, RBAC)
                               │        ├─ curriculum KB → RAG retrieval
                               │        └─ AI providers (local ↔ cloud routing, §7.4)
Local-first store (offline packs, queued attempts, sync on reconnect)
```
Modular rules (PRD §18): frontend / backend / AI services stay separated; curriculum content is **data**
(`src/lib/curriculum.ts`, `questions.ts`, DB tables) — never hard-coded into screens; every external
dependency sits behind an interface.

## Documentation
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system design, data model, AI routing, offline & sync
- [`docs/FEATURE_CHECKLIST.md`](docs/FEATURE_CHECKLIST.md) — PRD-section-by-section status + acceptance criteria §17
- [`docs/ADR-001-platform.md`](docs/ADR-001-platform.md) — why web PWA first, Flutter shell next (same API, same design system)

## Honest scope notes
- The browser demo persists data in `localStorage` (a faithful mirror of the PostgreSQL schema) so it runs
  anywhere with zero setup; the FastAPI backend is the production source of truth.
- Handwritten answer recognition (§6) is a **later, separately validated phase** — the teacher review queue
  is built for it, with confidence flags and no silent marks.
- Seed curriculum follows the Punjab Board structure with original explanatory material; replace/extend
  via Admin → Curriculum, respecting content rights (§8.3).

<sub>Zekâ AI · الحمد للہ — built for Pakistan's classrooms, online and offline.</sub>
