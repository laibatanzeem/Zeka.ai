import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./zeka.db")
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
kwargs = {"connect_args": connect_args}
if DATABASE_URL in ("sqlite:///:memory:", "sqlite://"):
    # Single shared connection so the in-memory DB survives across sessions (tests).
    from sqlalchemy.pool import StaticPool

    kwargs["poolclass"] = StaticPool
engine = create_engine(DATABASE_URL, **kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def ensure_columns():
    """Tiny forward migration for columns added after a dev DB was created
    (production uses Alembic/PostgreSQL; this keeps local SQLite working)."""
    from sqlalchemy import inspect, text

    insp = inspect(engine)
    if "users" in insp.get_table_names():
        cols = {c["name"] for c in insp.get_columns("users")}
        missing = {"auth_provider": "VARCHAR DEFAULT 'password'", "picture": "VARCHAR"}
        with engine.begin() as conn:
            for name, ddl in missing.items():
                if name not in cols:
                    conn.execute(text(f"ALTER TABLE users ADD COLUMN {name} {ddl}"))


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
