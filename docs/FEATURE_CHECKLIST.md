# Zekâ AI — Feature Checklist (vs Master PRD v1.0)

Status key: ✅ working · 🟡 foundation/stub with real behaviour · ⏳ later phase (by design, §19)

## Phase 1 — Foundation (§16)
- ✅ Repository, modular structure (frontend/backend/AI separated, §18)
- ✅ Web PWA app structure + FastAPI backend + PostgreSQL schema (SQLite dev fallback, `docker-compose.yml`)
- ✅ Authentication (register/login, bcrypt in backend, JWT), password rules, deactivation
- ✅ **Google Sign-In**: GIS button → backend-verified ID token (`/api/auth/google`, audience-checked, verified-email required), account linking by email, new students auto-created; demo chooser when no Client ID is configured
- ✅ Roles & RBAC: student / teacher / platform_admin with distinct navigation & API gates
- ✅ Design system: brand colours, geometric-Z logo (SVG from supplied artwork), responsive, loading/empty states
- ✅ Curriculum data model (board→textbook→chapter→topic→outcomes→questions), migrations via SQLAlchemy models

## Phase 2 — Academic Core
- ✅ Classes 9–12 × six subjects × Punjab Board textbook structure (24 textbooks, 150+ chapters, 400+ topics)
- ✅ **PECTAA 2026–27 syllabus preparation**: multi-session curriculum versioning (2025–26 + 2026–27), 2026–27 default in the top-bar switcher everywhere (Learn, tutor retrieval, tests, paper/lesson generators, Admin), revised/new chapter flags, session-aware official import — see `docs/PECTAA-2026-27.md`
- ✅ **Class 10 real PCTB textbooks + PECTAA 2026–27 smart syllabus**: verified SNC chapter structures (Biology 10, Chemistry 13 (printed 14–26), Physics 12 (printed 10–21), Mathematics 12, CS & Entrepreneurship 8 units — Unit 2 removed entirely); BISE 2027 exclusions flagged per Notification 1266 (20 Nov 2026) — see `docs/CLASS10-PUNJAB-2026-27.md`
- ✅ **Teaching-depth pass**: topic guides now teach instead of templating — every guide injects its chapter's key definition(s) and formula card with a worked example where available; +65 hand-written definitions across Classes 9–12 (100+ chapters covered), formula cards repointed to real book titles
- ✅ **Class 12 real PCTB textbooks + PECTAA 2026–27 smart syllabus**: verified SNC chapter structures (Biology 13 printed 13–25 — Biostatistics removed, Chemistry 17 printed 17–33, Physics 9 printed 13–21, Mathematics 11, CS & Entrepreneurship 9 — Unit 5 removed, Statistics 8 with no notified deletions); BISE 2027 exclusions flagged per Notification 1258 (14 Nov 2026) — see `docs/CLASS12-PUNJAB-2026-27.md`. **All Classes 9–12 now trained.**
- ✅ **Class 11 real PCTB textbooks + PECTAA 2026–27 smart syllabus**: verified SNC chapter structures (Biology 12 — Ch.7 removed, Chemistry 16 — Ch.15–16 removed, Physics 12, Mathematics 14 — Unit 8 removed, CS & Entrepreneurship 9, Statistics 9 as a real BISE paper with no notified deletions); BISE 2027 exclusions flagged per Notification 1239 (6 Nov 2026) — see `docs/CLASS11-PUNJAB-2026-27.md`
- ✅ **Class 9 real PCTB textbooks + PECTAA 2026–27 smart syllabus**: verified SNC chapter structures (Biology 11, Chemistry 13, Physics 9, Mathematics 13, CS & Entrepreneurship 9 units); BISE 2027 exclusions/removals flagged in Learn/Admin per Notification 1238 (6 Nov 2026) — see `docs/CLASS9-PUNJAB-2026-27.md`
- ✅ Subject/chapter/topic views with learning outcomes, topic completion tracking
- ✅ Chapter study notes assembled from definitions KB; content search via Tutor retrieval + Admin publishing controls

## Phase 3 — AI Tutor
- ✅ Curriculum-aware retrieval (RAG over core + expanded definitions, formula cards, **auto topic guides for all 400+ topics**, chapters, question bank) with displayed sources
- ✅ **Train Zekâ**: Admin can index all topic guides or paste notes → chunked into the knowledge base, cited as “Trained material”
- ✅ **Test-from-any-chapter**: paper/chapter-test generation falls back to topic-guide questions (flagged “review”) when the bank is thin — any chapter works
- ✅ Tutor test intent: “Create a test from Thermodynamics” returns a ready test with answer key
- ✅ Step-by-step explanations, subject tips, follow-up context per thread, history saved per user
- ✅ English / Roman Urdu / Urdu interface modes; glossary shows Urdu terms
- ✅ Low-retrieval honesty (no invented references), confidence labels, report/flag → admin review queue + audit
- 🟡 Cloud providers implemented server-side (OpenAI/Gemini/Anthropic env-switched); enable with API keys. On-device LLM (llama.cpp/LiteRT-LM) behind the same interface — device builds next.

## Phase 4 — Practice & Assessment
- ✅ MCQ engine with instant scoring + explanations; topic/chapter/mixed tests
- ✅ Timed assessments (timer mode), written short/long/numerical/conceptual questions
- ✅ Typed-answer rubric evaluation: partial credit, synonym tolerance, confidence, missing concepts
- ✅ Progress: attempts, accuracy by subject, score trend, weak-topic detection, recommendations from real activity
- ✅ Offline practice with queued sync
- ✅ **Scan & Learn (§4.4)**: camera capture / photo / PDF / text upload → on-device OCR (tesseract.js, English + Urdu) & PDF text extraction → lesson breakdown (parts, glossary, exam points, formulas, study plan), step-by-step teaching with per-part check MCQs, and generated MCQ/short/conceptual/long/numerical questions from the student's own material (saved to bank, reusable in papers, tutor trained on the chunks; photos never leave the device)
- ✅ **Official syllabus import (§8.3)**: Admin imports PECTAA / Punjab Textbook Board chapter lists (linked in-app) into real chapters/topics — guides, tests and papers cover them instantly

## Phase 5 — Teacher Workspace
- ✅ Teacher dashboard: assigned classes, performance overview, pending reviews
- ✅ Lesson planner: objectives/starter/main/examples/homework/assessment — every section editable
- ✅ Paper generator: board/class/subject/chapters/types/counts/time/difficulty → draft assembled from approved bank
- ✅ Editor: edit text, change marks, reorder, remove; approve gate before export
- ✅ Export: DOCX (Word) + print/PDF, optional answer key & marking scheme
- ✅ Worksheets/assignments/class tests via the same generator (`kind`)
- ✅ Evaluation queue with accept/override + audit entries

## Phase 6 — Offline Capability
- ✅ Offline packs (chapters + question counts, on-device), app-shell service worker
- ✅ Offline MCQ/written practice, local progress, sync-on-reconnect with visible confirmation
- 🟡 Local LLM runtime integration (llama.cpp/LiteRT-LM) — interface + routing ready; native builds next
- 🟡 Device compatibility check — to run in native shells

## Phase 7 — School Platform — ⏹ removed Dec 2026
- Zekâ Schools removed by maintainer decision to keep the launch simple (Learn + Teach first):
  school_admin role, demo/Google accounts, Schools page, nav item and `/api/schools/me/analytics`
  endpoint all excised (frontend purge migration cleans existing installs).

## Phase 8 — Advanced AI Assessment (§6) — ⏳ later, validated phase
- 🟡 Data model + review workflow ready (confidence, flags, override, audit); OCR/segmentation/math-expression recognition intentionally deferred until typed evaluation is stable (§6.3).

## Phase 9 — Expansion — ⏳
- 🟡 Board rows seeded for Federal/Sindh/KPK; adding a board = adding textbooks/chapters data. English subject, more languages/countries follow the same model.

## Cross-cutting
- ✅ Monetization architecture (§13): subscription & entitlement records, plan toggles, usage limits modelled; no payment gateway yet (by design)
- ✅ Privacy (§14): private records enforced per-user (tested), AI labelling, reporting, audit log
- ✅ Tests: 28 frontend (scoring/curriculum/tutor/generation/training) + 5 backend API tests, all passing
- ✅ Docs: README, ARCHITECTURE, this checklist, ADR-001

## §17 Acceptance criteria — evidence
1. Register/login ✅ (demo + self-registration, browser & API)
2. Distinct student/teacher permissions ✅ (RBAC tested both layers)
3. Classes 9–12 + six subjects selectable ✅
4. Content organised board→textbook→chapter→topic ✅ (Admin can add/publish)
5. Tutor answers from approved KB with sources ✅ (uncertainty admitted when absent)
6. MCQ practice with scores ✅
7. Offline downloaded material ✅ (packs + SW shell)
8. Teachers create & edit papers ✅
9. Export to DOCX/PDF ✅
10. Progress stored correctly ✅ (attempts, accuracy, completion)
11. Private records protected ✅ (API 403 test + UI scoping)
12. Device testing ⏳ (responsive PWA verified in browser; native device matrix with Flutter shells)
