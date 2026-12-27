"""
Zekâ AI — FastAPI backend (PRD §11, §18).

Modular by design:
  * models.py      — PostgreSQL schema (SQLAlchemy): users, boards, textbooks,
                     chapters, topics, definitions, questions, attempts, papers,
                     lesson plans, tutor threads, evaluations, downloads,
                     institutions, school classes, subscriptions, audit log.
  * security.py    — bcrypt passwords, JWT sessions, role-based access (PRD §10).
  * ai_service.py  — provider-independent AI layer: LocalKnowledgeProvider (offline
                     RAG over the curriculum KB) and CloudProvider (OpenAI/Gemini/
                     Anthropic via env keys, server-side only). Router implements
                     PRD §7.4 model routing.
  * main.py        — REST API consumed identically by the web PWA and the future
                     Flutter (Android/iOS/Windows) clients.

Run:  uvicorn main:app --reload --port 8000     (set DATABASE_URL for PostgreSQL;
      defaults to local SQLite for development)
Env:  JWT_SECRET, OPENAI_API_KEY / GEMINI_API_KEY / ANTHROPIC_API_KEY (optional —
      without keys the tutor answers from the local knowledge engine).
"""
from __future__ import annotations

import os
from datetime import datetime, timezone
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

import models
import security
from ai_service import TutorContext, ask_tutor
from database import SessionLocal, ensure_columns, engine, get_db

models.Base.metadata.create_all(bind=engine)
ensure_columns()

app = FastAPI(title="Zekâ AI API", version="1.0.0",
              description="One connected education ecosystem — students, teachers, schools, intelligence.")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


def now() -> datetime:
    return datetime.now(timezone.utc)


# ---------------------------------------------------------------- schemas
class RegisterIn(BaseModel):
    name: str
    email: str
    password: str = Field(min_length=6)
    role: str = "student"  # student | teacher | school_admin (platform_admin is provisioned manually)
    class_level: Optional[int] = None
    institution_id: Optional[str] = None


class LoginIn(BaseModel):
    email: str
    password: str


class GoogleLoginIn(BaseModel):
    id_token: str
    class_level: Optional[int] = None  # for students created on first Google sign-in


class TutorIn(BaseModel):
    message: str
    context: TutorContext = TutorContext()
    online: bool = True


class AttemptIn(BaseModel):
    user_id: str
    question_id: str
    given: str
    synced: bool = True


class GradeIn(BaseModel):
    student_answer: str
    reference_answer: str
    rubric: list[str]
    max_marks: float = 3
    teacher_override: Optional[float] = None


# ---------------------------------------------------------------- helpers
def public_user(u: models.User) -> dict:
    return {"id": u.id, "name": u.name, "email": u.email, "role": u.role,
            "class_level": u.class_level, "institution_id": u.institution_id,
            "board_id": u.board_id, "language": u.language, "active": u.active,
            "auth_provider": getattr(u, "auth_provider", "password"), "picture": getattr(u, "picture", None)}


def require_role(user: models.User, *roles: str) -> models.User:
    if user.role not in roles and user.role != "platform_admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Insufficient permissions for this resource.")
    return user


# ---------------------------------------------------------------- routes
@app.get("/health")
def health():
    return {"status": "ok", "service": "zeka-ai-api", "time": now().isoformat()}


@app.post("/api/auth/register", status_code=201)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    if body.role == "platform_admin":
        raise HTTPException(403, "Platform admin accounts are provisioned by the Zekâ team.")
    if db.query(models.User).filter(models.User.email == body.email.lower()).first():
        raise HTTPException(409, "An account with this email already exists.")
    u = models.User(name=body.name, email=body.email.lower(),
                    password_hash=security.hash_password(body.password), role=body.role,
                    class_level=body.class_level, institution_id=body.institution_id)
    db.add(u); db.commit(); db.refresh(u)
    return {"user": public_user(u), "access_token": security.create_token(u.id, u.role), "token_type": "bearer"}


@app.post("/api/auth/login")
def login(body: LoginIn, db: Session = Depends(get_db)):
    u = db.query(models.User).filter(models.User.email == body.email.lower()).first()
    if not u or not security.verify_password(body.password, u.password_hash):
        raise HTTPException(401, "Invalid email or password.")
    if not u.active:
        raise HTTPException(403, "This account has been deactivated.")
    return {"user": public_user(u), "access_token": security.create_token(u.id, u.role), "token_type": "bearer"}


@app.post("/api/auth/google")
def google_login(body: GoogleLoginIn, db: Session = Depends(get_db)):
    """Sign in / register with Google (PRD §10). Verifies the ID token server-side with
    GOOGLE_CLIENT_ID as audience, then links to the existing account with that email
    or creates a new student account. Password login stays disabled for Google accounts."""
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    if not client_id:
        raise HTTPException(503, "Google sign-in is not configured on this server (set GOOGLE_CLIENT_ID).")
    try:
        info = security.verify_google_token(body.id_token, client_id)
    except Exception:
        raise HTTPException(401, "Invalid or expired Google credential.")
    verified = info.get("email_verified")
    if not (verified is True or verified == "true"):
        raise HTTPException(403, "Google did not verify this email address.")
    email = str(info.get("email", "")).lower()
    if not email:
        raise HTTPException(401, "Google credential has no email.")
    user = db.query(models.User).filter(models.User.email == email).first()
    if user:
        if not user.active:
            raise HTTPException(403, "This account has been deactivated.")
    else:
        name = (info.get("name") or email.split("@")[0]).strip()
        user = models.User(name=name, email=email,
                           password_hash="!google-managed-no-password", role="student",
                           class_level=body.class_level or 11, auth_provider="google",
                           picture=info.get("picture"))
        db.add(user)
    if getattr(user, "auth_provider", "password") != "google":
        user.auth_provider = "google"  # linked existing account
    if info.get("picture"):
        user.picture = info["picture"]
    db.add(models.AuditLog(actor_id=user.id, action="login_google", detail=f"Google sign-in for {email}"))
    db.commit(); db.refresh(user)
    return {"user": public_user(user), "access_token": security.create_token(user.id, user.role), "token_type": "bearer"}


@app.get("/api/me")
def me(user: models.User = Depends(security.get_current_user)):
    return public_user(user)


@app.get("/api/curriculum")
def curriculum(db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    """Full academic hierarchy: board → textbook → chapter → topic (PRD §3.3). Content is data, never code."""
    textbooks = db.query(models.Textbook).all()
    chapters = db.query(models.Chapter).filter(models.Chapter.published.is_(True)).all()
    topics = db.query(models.Topic).all()
    return {
        "boards": [{"id": b.id, "country": b.country, "name": b.name, "level": b.level} for b in db.query(models.Board).all()],
        "textbooks": [{"id": t.id, "board_id": t.board_id, "session": getattr(t, "session", "2026-27"), "class_level": t.class_level, "subject_id": t.subject_id, "title": t.title, "edition": t.edition} for t in textbooks],
        "chapters": [{"id": c.id, "textbook_id": c.textbook_id, "number": c.number, "title": c.title,
                      "topics": [{"id": t.id, "title": t.title, "outcomes": t.outcomes, "minutes": t.minutes}
                                 for t in topics if t.chapter_id == c.id]} for c in chapters],
    }


@app.get("/api/questions")
def questions(class_level: Optional[int] = None, subject_id: Optional[str] = None, type: Optional[str] = None,
              db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    q = db.query(models.Question)
    if class_level: q = q.filter(models.Question.class_level == class_level)
    if subject_id: q = q.filter(models.Question.subject_id == subject_id)
    if type: q = q.filter(models.Question.type == type)
    return [{"id": x.id, "class_level": x.class_level, "subject_id": x.subject_id, "chapter_title": x.chapter_title,
             "topic_title": x.topic_title, "type": x.type, "text": x.text, "options": x.options,
             "answer": x.answer, "explanation": x.explanation, "difficulty": x.difficulty, "marks": x.marks, "rubric": x.rubric}
            for x in q.all()]


@app.post("/api/tutor")
def tutor(body: TutorIn, db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    """Curriculum-grounded tutoring with source citations and honest confidence (PRD §8.2)."""
    result = ask_tutor(db, body.message, body.context, online=body.online)
    usage = db.query(models.AIUsage).filter(models.AIUsage.provider == result["provider"]).first()
    if usage is None:
        usage = models.AIUsage(provider=result["provider"], calls=0, tokens_est=0); db.add(usage)
    usage.calls += 1
    usage.tokens_est += int(len(body.message) * 2.2)
    db.commit()
    return result


@app.post("/api/attempts", status_code=201)
def record_attempt(body: AttemptIn, db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    """Students record only their own attempts — private records stay private (PRD §10)."""
    if user.role == "student" and body.user_id != user.id:
        raise HTTPException(403, "Students can only record their own attempts.")
    q = db.query(models.Question).filter(models.Question.id == body.question_id).first()
    if not q:
        raise HTTPException(404, "Question not found.")
    correct = (body.given.strip().lower() == q.answer.strip().lower()) if q.type == "mcq" else None
    a = models.Attempt(user_id=body.user_id, question_id=q.id, subject_id=q.subject_id,
                       class_level=q.class_level, chapter_title=q.chapter_title, topic_title=q.topic_title,
                       given=body.given, correct=correct, score=(q.marks if correct else 0),
                       max_marks=q.marks, mode="practice", synced=body.synced)
    db.add(a); db.commit(); db.refresh(a)
    return {"id": a.id, "correct": a.correct, "score": a.score, "max_marks": a.max_marks, "synced": a.synced}


@app.get("/api/progress/me")
def my_progress(db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    attempts = db.query(models.Attempt).filter(models.Attempt.user_id == user.id).all()
    scored = [a for a in attempts if a.correct is not None]
    accuracy = round(sum(1 for a in scored if a.correct) / len(scored) * 100) if scored else 0
    return {"attempts": len(attempts), "accuracy_pct": accuracy,
            "topics_completed": db.query(models.TopicProgress).filter_by(user_id=user.id, completed=True).count(),
            "awaiting_sync": sum(1 for a in attempts if not a.synced)}


@app.post("/api/evaluate")
def evaluate(body: GradeIn, db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    """Rubric-based typed-answer evaluation with partial credit; teacher override always wins (PRD §5.5)."""
    require_role(user, "teacher")
    from ai_service import evaluate_typed
    r = evaluate_typed(body.student_answer, body.reference_answer, body.rubric, body.max_marks)
    final = body.teacher_override if body.teacher_override is not None else r["score"]
    db.add(models.AuditLog(actor_id=user.id, action="evaluate_answer",
                           detail=f"AI {r['score']}/{body.max_marks} → final {final}/{body.max_marks}"))
    db.commit()
    return {**r, "final_score": final}


@app.get("/api/papers")
def list_papers(db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    require_role(user, "teacher")
    papers = db.query(models.Paper).filter(models.Paper.owner_id == user.id).all()
    return [{"id": p.id, "title": p.title, "total_marks": p.total_marks, "status": p.status,
             "questions": len(p.questions)} for p in papers]


@app.get("/api/admin/overview")
def admin_overview(db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    require_role(user, "platform_admin")
    return {
        "users": db.query(models.User).count(),
        "institutions": db.query(models.Institution).count(),
        "attempts": db.query(models.Attempt).count(),
        "ai_usage": [{"provider": u.provider, "calls": u.calls, "tokens_est": u.tokens_est}
                     for u in db.query(models.AIUsage).all()],
    }


@app.get("/api/schools/me/analytics")
def school_analytics(db: Session = Depends(get_db), user: models.User = Depends(security.get_current_user)):
    require_role(user, "school_admin", "teacher")
    member_ids = [u.id for u in db.query(models.User).filter(models.User.institution_id == user.institution_id).all()]
    attempts = db.query(models.Attempt).filter(models.Attempt.user_id.in_(member_ids), models.Attempt.correct.isnot(None)).all() if member_ids else []
    by_subject: dict[str, list] = {}
    for a in attempts:
        by_subject.setdefault(a.subject_id, []).append(a)
    return {"students": len(member_ids), "attempts": len(attempts),
            "subject_accuracy_pct": {s: round(sum(1 for a in v if a.correct) / len(v) * 100) if v else 0 for s, v in by_subject.items()}}
