"""PostgreSQL schema (SQLAlchemy). Mirrors PRD §3.3 hierarchy and §10 roles.
SQLite fallback via DATABASE_URL for local development; production uses PostgreSQL."""
import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


def uid():
    return uuid.uuid4().hex[:16]


def now():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=uid)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False, default="student")  # student|teacher|school_admin|platform_admin
    board_id = Column(String, default="punjab")
    class_level = Column(Integer, nullable=True)
    section = Column(String, nullable=True)
    institution_id = Column(String, ForeignKey("institutions.id"), nullable=True)
    language = Column(String, default="en")
    active = Column(Boolean, default=True)
    auth_provider = Column(String, default="password")  # password | google
    picture = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=now)


class Institution(Base):
    __tablename__ = "institutions"
    id = Column(String, primary_key=True, default=uid)
    name = Column(String, nullable=False)
    city = Column(String, default="")
    board_id = Column(String, default="punjab")
    session = Column(String, default="2026–27")
    plan = Column(String, default="School Pro")
    created_at = Column(DateTime(timezone=True), default=now)


class Board(Base):
    __tablename__ = "boards"
    id = Column(String, primary_key=True)
    country = Column(String, default="Pakistan")
    name = Column(String, nullable=False)
    level = Column(String, default="")


class Textbook(Base):
    __tablename__ = "textbooks"
    id = Column(String, primary_key=True, default=uid)
    board_id = Column(String, ForeignKey("boards.id"), nullable=False)
    session = Column(String, default="2026-27")  # syllabus module/session, e.g. 2026-27 PECTAA new syllabus
    class_level = Column(Integer, nullable=False)
    subject_id = Column(String, nullable=False)
    title = Column(String, nullable=False)
    edition = Column(String, default="")
    publisher = Column(String, default="")


class Chapter(Base):
    __tablename__ = "chapters"
    id = Column(String, primary_key=True, default=uid)
    textbook_id = Column(String, ForeignKey("textbooks.id"), nullable=False)
    number = Column(Integer, nullable=False)
    title = Column(String, nullable=False)
    published = Column(Boolean, default=True)
    topics = relationship("Topic", back_populates="chapter", cascade="all, delete-orphan")


class Topic(Base):
    __tablename__ = "topics"
    id = Column(String, primary_key=True, default=uid)
    chapter_id = Column(String, ForeignKey("chapters.id"), nullable=False)
    title = Column(String, nullable=False)
    outcomes = Column(JSON, default=list)
    minutes = Column(Integer, default=30)
    chapter = relationship("Chapter", back_populates="topics")


class Definition(Base):
    """Knowledge-base entries used for RAG grounding (PRD §8)."""
    __tablename__ = "definitions"
    id = Column(String, primary_key=True, default=uid)
    term = Column(String, nullable=False)
    urdu = Column(String, default="")
    definition = Column(Text, nullable=False)
    example = Column(Text, nullable=True)
    subject_id = Column(String, nullable=False)
    chapter_title = Column(String, default="")


class Question(Base):
    __tablename__ = "questions"
    id = Column(String, primary_key=True, default=uid)
    board_id = Column(String, default="punjab")
    class_level = Column(Integer, nullable=False)
    subject_id = Column(String, nullable=False)
    chapter_id = Column(String, ForeignKey("chapters.id"), nullable=True)
    chapter_title = Column(String, default="")
    topic_title = Column(String, default="")
    type = Column(String, nullable=False)  # mcq|short|long|numerical|conceptual
    text = Column(Text, nullable=False)
    options = Column(JSON, nullable=True)
    answer = Column(Text, nullable=False)
    explanation = Column(Text, default="")
    difficulty = Column(String, default="medium")
    marks = Column(Float, default=1)
    rubric = Column(JSON, default=list)


class Attempt(Base):
    __tablename__ = "attempts"
    id = Column(String, primary_key=True, default=uid)
    user_id = Column(String, ForeignKey("users.id"), index=True, nullable=False)
    question_id = Column(String, ForeignKey("questions.id"), nullable=False)
    subject_id = Column(String, nullable=False)
    class_level = Column(Integer, nullable=False)
    chapter_title = Column(String, default="")
    topic_title = Column(String, default="")
    given = Column(Text, default="")
    correct = Column(Boolean, nullable=True)
    score = Column(Float, default=0)
    max_marks = Column(Float, default=1)
    feedback = Column(Text, nullable=True)
    mode = Column(String, default="practice")
    synced = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=now)


class TopicProgress(Base):
    __tablename__ = "topic_progress"
    __table_args__ = {}
    id = Column(String, primary_key=True, default=uid)
    user_id = Column(String, ForeignKey("users.id"), index=True, nullable=False)
    topic_id = Column(String, ForeignKey("topics.id"), nullable=False)
    completed = Column(Boolean, default=False)
    updated_at = Column(DateTime(timezone=True), default=now, onupdate=now)


class Paper(Base):
    __tablename__ = "papers"
    id = Column(String, primary_key=True, default=uid)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    board_id = Column(String, default="punjab")
    class_level = Column(Integer, nullable=False)
    subject_id = Column(String, nullable=False)
    total_marks = Column(Float, default=0)
    time_allowed = Column(Integer, default=180)
    questions = Column(JSON, default=list)
    status = Column(String, default="draft")  # draft|approved
    kind = Column(String, default="exam")
    created_at = Column(DateTime(timezone=True), default=now)


class LessonPlan(Base):
    __tablename__ = "lesson_plans"
    id = Column(String, primary_key=True, default=uid)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    class_level = Column(Integer)
    subject_id = Column(String)
    chapter_title = Column(String, default="")
    topic_title = Column(String, default="")
    duration = Column(String, default="40 minutes")
    objectives = Column(JSON, default=list)
    starter = Column(Text, default="")
    main_activity = Column(Text, default="")
    examples = Column(JSON, default=list)
    homework = Column(Text, default="")
    assessment = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=now)


class Evaluation(Base):
    __tablename__ = "evaluations"
    id = Column(String, primary_key=True, default=uid)
    teacher_id = Column(String, ForeignKey("users.id"), nullable=False)
    student_name = Column(String, default="")
    question_text = Column(Text, default="")
    reference_answer = Column(Text, default="")
    rubric = Column(JSON, default=list)
    student_answer = Column(Text, default="")
    ai_score = Column(Float, default=0)
    ai_feedback = Column(Text, default="")
    confidence = Column(Float, default=0)
    final_score = Column(Float, nullable=True)
    status = Column(String, default="pending")
    created_at = Column(DateTime(timezone=True), default=now)


class DownloadedPack(Base):
    __tablename__ = "downloaded_packs"
    id = Column(String, primary_key=True, default=uid)
    user_id = Column(String, ForeignKey("users.id"), index=True, nullable=False)
    subject_id = Column(String, nullable=False)
    class_level = Column(Integer, nullable=False)
    label = Column(String, default="")
    size_kb = Column(Integer, default=0)
    chapters = Column(Integer, default=0)
    questions = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), default=now)


class SchoolClass(Base):
    __tablename__ = "school_classes"
    id = Column(String, primary_key=True, default=uid)
    institution_id = Column(String, ForeignKey("institutions.id"), nullable=False)
    class_level = Column(Integer, nullable=False)
    section = Column(String, nullable=False)
    teacher_id = Column(String, ForeignKey("users.id"), nullable=True)
    subject_id = Column(String, nullable=True)


class AIUsage(Base):
    __tablename__ = "ai_usage"
    provider = Column(String, primary_key=True)
    calls = Column(Integer, default=0)
    tokens_est = Column(Integer, default=0)


class Subscription(Base):
    __tablename__ = "subscriptions"
    id = Column(String, primary_key=True, default=uid)
    owner_label = Column(String, nullable=False)
    plan = Column(String, default="Free")
    status = Column(String, default="active")
    seats = Column(Integer, default=1)


class AuditLog(Base):
    __tablename__ = "audit_log"
    id = Column(String, primary_key=True, default=uid)
    actor_id = Column(String, default="system")
    action = Column(String, nullable=False)
    detail = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=now)
