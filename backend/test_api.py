import os

os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ.setdefault("JWT_SECRET", "test-secret")

from fastapi.testclient import TestClient  # noqa: E402

import models  # noqa: E402
import security  # noqa: E402
from database import SessionLocal, engine  # noqa: E402
from main import app  # noqa: E402

models.Base.metadata.create_all(bind=engine)
db = SessionLocal()
db.add(models.User(id="s1", name="Ayesha", email="student@zeka.ai", role="student", class_level=11,
                   password_hash=security.hash_password("demo1234")))
db.add(models.User(id="t1", name="Sana", email="teacher@zeka.ai", role="teacher",
                   password_hash=security.hash_password("demo1234")))
db.add(models.Definition(term="Newton’s second law", urdu="نیوٹن کا دوسرا قانون",
                         definition="Acceleration is directly proportional to net force: F = ma.",
                         subject_id="physics", chapter_title="Dynamics"))
db.add(models.Question(id="q1", class_level=11, subject_id="physics", chapter_title="Dynamics",
                       topic_title="Newton's laws", type="mcq",
                       text="A 2 kg object accelerates at 5 m/s². Net force?",
                       options=["2.5 N", "10 N", "7 N", "25 N"], answer="10 N",
                       explanation="F = ma = 10 N.", marks=1, rubric=["F=ma"]))
db.commit(); db.close()

client = TestClient(app)


def auth(email):
    r = client.post("/api/auth/login", json={"email": email, "password": "demo1234"})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_health_and_auth():
    assert client.get("/health").status_code == 200
    assert client.get("/api/me").status_code == 401  # unauthenticated
    h = auth("student@zeka.ai")
    me = client.get("/api/me", headers=h)
    assert me.status_code == 200 and me.json()["role"] == "student"
    bad = client.post("/api/auth/login", json={"email": "student@zeka.ai", "password": "wrong"})
    assert bad.status_code == 401


def test_tutor_grounded_and_honest():
    h = auth("student@zeka.ai")
    r = client.post("/api/tutor", headers=h, json={
        "message": "Explain Newton's second law with an example",
        "context": {"class_level": 11, "subject_id": "physics", "language": "en"}, "online": True})
    assert r.status_code == 200
    body = r.json()
    assert body["sources"] and body["confidence"] >= 0.4
    assert "F = ma" in body["text"]

    r2 = client.post("/api/tutor", headers=h, json={
        "message": "What did the king of Atlantis say about quantum bananas?",
        "context": {"subject_id": "physics", "language": "en"}, "online": True})
    assert r2.json()["confidence"] < 0.5  # admits uncertainty, invents nothing


def test_attempt_privacy():
    h = auth("student@zeka.ai")
    ok = client.post("/api/attempts", headers=h, json={"user_id": "s1", "question_id": "q1", "given": "10 N"})
    assert ok.status_code == 201 and ok.json()["correct"] is True
    forbidden = client.post("/api/attempts", headers=h, json={"user_id": "t1", "question_id": "q1", "given": "10 N"})
    assert forbidden.status_code == 403  # cannot record for someone else (PRD §10)


def test_evaluate_role_gate_and_partial_credit():
    hs = auth("student@zeka.ai")
    ht = auth("teacher@zeka.ai")
    payload = {"student_answer": "Ice floats because it is less dense than water. Its hydrogen bonds arrange loosely.",
               "reference_answer": "Open hydrogen-bonded lattice; less dense; floats.",
               "rubric": ["hydrogen bonding", "less dense", "floats"], "max_marks": 3}
    assert client.post("/api/evaluate", headers=hs, json=payload).status_code == 403
    r = client.post("/api/evaluate", headers=ht, json=payload)
    assert r.status_code == 200
    assert 0 < r.json()["score"] <= 3
    assert "confidence" in r.json()


def test_register_rejects_platform_admin():
    r = client.post("/api/auth/register", json={
        "name": "X", "email": "x@zeka.ai", "password": "secret1", "role": "platform_admin"})
    assert r.status_code == 403


def test_google_login_not_configured(monkeypatch):
    monkeypatch.delenv("GOOGLE_CLIENT_ID", raising=False)
    r = client.post("/api/auth/google", json={"id_token": "whatever"})
    assert r.status_code == 503


def test_google_login_creates_then_reuses_account(monkeypatch):
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-client-id")
    monkeypatch.setattr(security, "verify_google_token", lambda tok, cid: {
        "email": "New.Parent@gmail.com", "name": "New Parent",
        "email_verified": True, "picture": "https://example.com/p.jpg", "sub": "g-123"})
    r = client.post("/api/auth/google", json={"id_token": "fake", "class_level": 10})
    assert r.status_code == 200, r.text
    u = r.json()["user"]
    assert u["email"] == "new.parent@gmail.com" and u["role"] == "student" and u["class_level"] == 10
    # second sign-in reuses the same account (no duplicate)
    r2 = client.post("/api/auth/google", json={"id_token": "fake"})
    assert r2.json()["user"]["id"] == u["id"]


def test_google_login_links_existing_and_requires_verified_email(monkeypatch):
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-client-id")
    monkeypatch.setattr(security, "verify_google_token", lambda tok, cid: {
        "email": "teacher@zeka.ai", "name": "Dr. Sana Tariq", "email_verified": "true", "sub": "g-999"})
    r = client.post("/api/auth/google", json={"id_token": "fake"})
    assert r.status_code == 200 and r.json()["user"]["id"] == "t1" and r.json()["user"]["role"] == "teacher"

    monkeypatch.setattr(security, "verify_google_token", lambda tok, cid: {
        "email": "unverified@gmail.com", "email_verified": False, "sub": "g-1"})
    assert client.post("/api/auth/google", json={"id_token": "fake"}).status_code == 403

    monkeypatch.setattr(security, "verify_google_token", lambda tok, cid: (_ for _ in ()).throw(ValueError("bad")))
    assert client.post("/api/auth/google", json={"id_token": "fake"}).status_code == 401
