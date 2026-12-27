# ADR-001 — Platform strategy: Web PWA first, Flutter shells second

**Date:** 2026-12-27 · **Status:** Accepted · **Context:** PRD §11 recommends Flutter
(Android/iOS/Windows/Web) + Python/FastAPI + PostgreSQL.

## Decision
Ship the first usable release (PRD §17) as an **installable web PWA** with the exact contract the
Flutter app will consume: same FastAPI endpoints, same PostgreSQL schema, same design tokens
(Midnight Navy / Electric Blue / Violet) and the same provider-independent AI layer.

## Why
1. **Verifiable now:** the PWA runs anywhere (incl. low-cost devices/browsers in Sindh/KPK/Balochistan)
   and can be acceptance-tested today against §17 without app-store or macOS/Xcode constraints (§11 note).
2. **No throwaway work:** API, data model, rubric engine, RAG tutor and offline/sync protocol are
   platform-agnostic and already implemented twice (browser mirror + FastAPI) proving the contract.
3. **Flutter remains the native path:** shells wrap the same API; offline packs + local LLM
   (llama.cpp/LiteRT-LM) drop into the native layer where device RAM/storage checks belong.

## Consequences
- Browser demo persists to `localStorage` mirroring the SQL schema; production reads/writes go
  through `backend/` (PostgreSQL). `VITE_API_URL` switches the tutor to the cloud backend.
- iOS still requires macOS + Xcode for signing (unchanged from PRD); Windows/Android/Web builds
  can proceed from the same Flutter codebase once shells are added under `clients/flutter/`.
- Revisit if PWA offline limits (storage quotas) bite on entry-level devices — the pack format is
  already chunked per subject to migrate cleanly into Drift/SQLite in Flutter.
