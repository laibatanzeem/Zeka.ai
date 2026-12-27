"""
Provider-independent AI service layer (PRD §7.3–7.4, §8.2, §18).

- LocalKnowledgeProvider: keyword-retrieval RAG over the definitions/chapters/questions
  tables; always available, powers offline tutoring. (Production on-device builds swap
  in llama.cpp / LiteRT-LM behind this same interface.)
- CloudProvider: OpenAI / Gemini / Anthropic via httpx; keys read from env only.
- Router (ask_tutor): offline → local; online+complex → cloud (if configured);
  online+simple → local; cloud failure → graceful local fallback with a note.
"""
from __future__ import annotations

import os
import re
from typing import Optional

import httpx
from pydantic import BaseModel
from sqlalchemy.orm import Session

import models

STOP = set("the a an is are was were be been what why how when where who which can could explain define describe give tell me please and or of to in on for with as at by from that this these those it its do does did will would should i you we he she they my our your their".split())
SYNONYMS = {
    "force": ["newton", "f=ma", "acceleration"],
    "momentum": ["p=mv", "mass velocity"],
    "acid": ["h+", "ph", "litmus"],
    "bond": ["sharing", "transfer", "covalent", "ionic"],
    "cell": ["organelles", "nucleus"],
    "enzyme": ["catalyst", "active site", "substrate"],
    "derivative": ["differentiation", "rate"],
    "integral": ["integration", "antiderivative"],
    "probability": ["chance", "outcomes"],
    "equilibrium": ["kc", "le chatelier"],
    "mole": ["avogadro", "molar"],
}


class TutorContext(BaseModel):
    class_level: Optional[int] = None
    subject_id: Optional[str] = None
    chapter_title: Optional[str] = None
    language: str = "en"


def _tokens(text: str) -> list[str]:
    return [w for w in re.sub(r"[^a-z0-9\s]", " ", text.lower()).split() if len(w) > 2 and w not in STOP]


def _overlap(query: str, body: str) -> int:
    body_l = body.lower()
    words = set(_tokens(body))
    score = 0
    for t in _tokens(query):
        if t in words:
            score += 2
        for s in SYNONYMS.get(t, []):
            if s in body_l:
                score += 1
    return score


def retrieve(db: Session, query: str, ctx: TutorContext) -> list[dict]:
    chunks: list[dict] = []
    for d in db.query(models.Definition).all():
        s = _overlap(query, f"{d.term} {d.definition} {d.example or ''} {d.chapter_title}")
        if any(w in query.lower() for w in re.split(r"[\s()]+", d.term.lower()) if len(w) > 3):
            s += 6
        if ctx.subject_id and d.subject_id == ctx.subject_id:
            s += 1
        if s > 0:
            body = d.definition + (f" Example: {d.example}" if d.example else "")
            chunks.append({"kind": "Definition", "title": d.term, "body": body, "score": s, "chapter": d.chapter_title})
    for ch in db.query(models.Chapter).filter(models.Chapter.published.is_(True)).all():
        tb = db.query(models.Textbook).filter(models.Textbook.id == ch.textbook_id).first()
        if ctx.class_level and tb and tb.class_level != ctx.class_level:
            continue
        if ctx.subject_id and tb and tb.subject_id != ctx.subject_id:
            continue
        topics = ", ".join(t.title for t in ch.topics)
        s = _overlap(query, f"{ch.title} {topics}")
        if s > 0:
            chunks.append({"kind": "Chapter", "title": ch.title, "body": f"Topics: {topics}.", "score": s, "chapter": ch.title})
    for q in db.query(models.Question).limit(500).all():
        if ctx.subject_id and q.subject_id != ctx.subject_id:
            continue
        s = _overlap(query, f"{q.text} {q.answer} {q.explanation}")
        if s >= 4:
            chunks.append({"kind": "Question bank", "title": q.text[:70], "body": f"Answer: {q.answer}. {q.explanation}", "score": s, "chapter": q.chapter_title})
    return sorted(chunks, key=lambda c: -c["score"])[:4]


LANG = {
    "en": ("Here is a curriculum-aligned explanation", "I could not find a confident match in your selected textbook material, so I will not guess a textbook reference. Try asking about a specific term, or check the chapter notes in Learn."),
    "roman": ("Ye raha curriculum ke mutabiq asaan jawab", "Mujhe selected textbook material me confident match nahi mila, is liye mai textbook ka hawala andazay se nahi dunga. Koi specific term poochhen, ya Learn me chapter notes dekhen."),
    "ur": ("یہ رہا نصاب کے مطابق آسان جواب", "منتخب نصابی مواد میں confident match نہیں ملا، اس لیے textbook کا حوالہ قیاس سے نہیں دیا جائے گا۔"),
}


def _local_answer(query: str, chunks: list[dict], ctx: TutorContext) -> dict:
    intro, unsure = LANG.get(ctx.language, LANG["en"])
    sources = [f"{c['kind']}: {c['title']}" + (f" — {c['chapter']}" if c.get("chapter") else "") for c in chunks[:3]]
    if not chunks or chunks[0]["score"] < 4:
        return {"text": f"{unsure}\n\nYou asked: “{query}”", "sources": sources, "confidence": 0.25,
                "provider": "Local Knowledge Engine", "route": "local"}
    lines = [f"**{intro}**:"]
    for i, c in enumerate(chunks[:3], 1):
        lines.append(f"\n**Step {i} — {c['title']}**\n{c['body']}")
    confidence = min(0.95, 0.55 + chunks[0]["score"] * 0.04)
    return {"text": "\n".join(lines), "sources": sources, "confidence": round(confidence, 2),
            "provider": "Local Knowledge Engine", "route": "local"}


def route_for(query: str, online: bool) -> str:
    if not online:
        return "local"
    complex_q = bool(re.search(r"prove|derive|compare|evaluate|explain why|essay|long question", query, re.I)) or len(query) > 140
    return "cloud" if complex_q else "local"


def _cloud_answer(query: str, chunks: list[dict], ctx: TutorContext) -> Optional[dict]:
    context_text = "\n".join(f"[{c['kind']}] {c['title']}: {c['body']}" for c in chunks)
    prompt = (f"You are Zekâ AI Tutor for Punjab Board students (Class {ctx.class_level}, subject {ctx.subject_id}). "
              f"Answer using ONLY the retrieved curriculum material where possible; if it does not cover the question, say so honestly. "
              f"Explain step by step, give a board-exam tip, and cite sources like [Chapter: title]. Language: {ctx.language}.\n\n"
              f"Retrieved material:\n{context_text}\n\nStudent question: {query}")
    try:
        if os.getenv("OPENAI_API_KEY"):
            r = httpx.post("https://api.openai.com/v1/chat/completions", timeout=30,
                           headers={"Authorization": f"Bearer {os.environ['OPENAI_API_KEY']}"},
                           json={"model": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                                 "messages": [{"role": "user", "content": prompt}]})
            text = r.json()["choices"][0]["message"]["content"]
            return {"text": text, "provider": "OpenAI (cloud)", "route": "cloud"}
        if os.getenv("GEMINI_API_KEY"):
            r = httpx.post(f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={os.environ['GEMINI_API_KEY']}",
                           timeout=30, json={"contents": [{"parts": [{"text": prompt}]}]})
            text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
            return {"text": text, "provider": "Gemini (cloud)", "route": "cloud"}
        if os.getenv("ANTHROPIC_API_KEY"):
            r = httpx.post("https://api.anthropic.com/v1/messages", timeout=30,
                           headers={"x-api-key": os.environ["ANTHROPIC_API_KEY"], "anthropic-version": "2023-06-01"},
                           json={"model": os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-5"), "max_tokens": 1024,
                                 "messages": [{"role": "user", "content": prompt}]})
            text = r.json()["content"][0]["text"]
            return {"text": text, "provider": "Anthropic (cloud)", "route": "cloud"}
    except Exception:
        return None
    return None


def ask_tutor(db: Session, query: str, ctx: TutorContext, online: bool = True) -> dict:
    chunks = retrieve(db, query, ctx)
    if route_for(query, online) == "cloud" and online:
        cloud = _cloud_answer(query, chunks, ctx)
        if cloud:
            return {**cloud, "sources": [f"{c['kind']}: {c['title']}" for c in chunks[:3]],
                    "confidence": round(min(0.95, 0.6 + (chunks[0]["score"] * 0.03 if chunks else 0)), 2)}
        local = _local_answer(query, chunks, ctx)
        return {**local, "route": "local-fallback",
                "note": "Cloud route requested but no provider responded; answered locally from the curriculum knowledge base."}
    return _local_answer(query, chunks, ctx)


# ------------------------------------------------- typed-answer evaluation (mirrors frontend scoring.ts)
_SYN = {
    "rate of change": ["how fast", "rate at which"],
    "less dense": ["lower density", "lighter"],
    "induced emf": ["induced electromotive force", "an emf is induced", "induced voltage"],
    "hydrogen bonding": ["hydrogen bonds"],
}


def evaluate_typed(answer: str, reference: str, rubric: list[str], max_marks: float) -> dict:
    text = re.sub(r"\s+", " ", re.sub(r"[^a-z0-9\s]", " ", answer.lower())).strip()
    if len(text) < 3:
        return {"score": 0, "coverage": 0, "confidence": 0.95, "matched": [], "missing": rubric,
                "feedback": "No answer was given, so no marks can be awarded yet."}
    matched, missing = [], []
    words = set(text.split())
    for concept in rubric:
        c = re.sub(r"\s+", " ", re.sub(r"[^a-z0-9\s]", " ", concept.lower())).strip()
        alts = [c] + _SYN.get(c, [])
        hit = any(a in text for a in alts)
        if not hit:
            stems = [w for w in c.split() if len(w) > 3]
            hit = bool(stems) and sum(1 for w in stems if w in words) >= max(1, -(-len(stems) // 2))
        (matched if hit else missing).append(concept)
    coverage = len(matched) / len(rubric) if rubric else 0
    score = round(coverage * max_marks * 2) / 2
    words_n = len(text.split())
    confidence = max(0.35, min(0.92, 0.45 + coverage * 0.5)) * (0.7 + 0.3 * min(1, words_n / 18))
    if coverage >= 0.8:
        fb = f"Strong answer — covers {round(coverage*100)}% of key concepts ({'; '.join(matched)})." + (f" Minor gap: {'; '.join(missing)}." if missing else " Full coverage.")
    elif coverage >= 0.45:
        fb = f"Partly correct. Covers: {'; '.join(matched) or '—'}. Missing: {'; '.join(missing) or '—'}. Partial credit awarded; teacher should confirm borderline wording."
    else:
        fb = f"Weak or off-rubric answer. Missing concepts: {'; '.join(missing)}. Reference point: {reference}"
    return {"score": score, "coverage": round(coverage, 2), "confidence": round(confidence, 2),
            "matched": matched, "missing": missing, "feedback": fb}
