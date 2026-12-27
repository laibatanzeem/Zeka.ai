"""Seed the database with the Punjab Board structure + demo accounts.
Usage: python seed.py   (demo password: demo1234)"""
import models
import security
from database import SessionLocal, ensure_columns, engine

models.Base.metadata.create_all(bind=engine)
ensure_columns()
db = SessionLocal()

if not db.query(models.Board).first():
    for b in [("punjab", "Punjab Board (BISE)"), ("federal", "Federal Board (FBISE)"),
              ("sindh", "Sindh Board"), ("kpk", "KPK Board")]:
        db.add(models.Board(id=b[0], country="Pakistan", name=b[1], level="Secondary & Higher Secondary"))

inst = models.Institution(id="inst-ggc", name="Government Graduate College, Gujrat",
                          city="Gujrat, Punjab", board_id="punjab", session="2026–27", plan="School Pro")
if not db.query(models.Institution).filter_by(id=inst.id).first():
    db.add(inst)

demo = [
    ("u-student", "Ayesha Khan", "student@zeka.ai", "student", 11, "A"),
    ("u-teacher", "Dr. Sana Tariq", "teacher@zeka.ai", "teacher", None, None),
    ("u-school", "Principal Office", "school@zeka.ai", "school_admin", None, None),
    ("u-admin", "Platform Admin", "admin@zeka.ai", "platform_admin", None, None),
]
for uid_, name, email, role, cls, sec in demo:
    if not db.query(models.User).filter_by(email=email).first():
        db.add(models.User(id=uid_, name=name, email=email, role=role, class_level=cls, section=sec,
                           institution_id=inst.id if role != "platform_admin" else None,
                           password_hash=security.hash_password("demo1234")))

# Knowledge base (extend freely — content stays data, never code, PRD §18)
defs = [
    ("Newton’s second law", "نیوٹن کا دوسرا قانون", "Acceleration is directly proportional to net force and inversely proportional to mass: F = ma.", "A 2 kg trolley pushed with 10 N accelerates at 5 m/s².", "physics", "Dynamics"),
    ("Momentum", "مومنٹم", "Momentum is the product of mass and velocity: p = mv (kg·m/s).", None, "physics", "Force and Momentum"),
    ("Covalent bond", "اشتراکی بندھن", "A bond formed by sharing a pair of electrons between two atoms, e.g. CH₄ and H₂O.", None, "chemistry", "Chemical Bonding"),
    ("Cell", "خلیہ", "The smallest structural and functional unit of life.", None, "biology", "Cells and Tissues"),
    ("Enzyme", "انزائم", "Biological catalysts, mostly proteins, that lower activation energy; optimum temperature and pH.", None, "biology", "Enzymes"),
    ("Quadratic formula", "دو درجے کا فارمولا", "x = (−b ± √(b² − 4ac)) / 2a for ax² + bx + c = 0.", None, "mathematics", "Quadratic Equations"),
    ("Algorithm", "الگورتھم", "A finite step-by-step sequence of instructions for solving a problem.", None, "computer-science", "Fundamentals of Programming"),
    ("Probability", "احتمال", "P(E) = favourable outcomes / total equally likely outcomes, between 0 and 1.", None, "statistics", "Probability"),
]
for term, ur, definition, ex, subj, ch in defs:
    if not db.query(models.Definition).filter_by(term=term).first():
        db.add(models.Definition(term=term, urdu=ur, definition=definition, example=ex, subject_id=subj, chapter_title=ch))

db.commit()
print("Seeded. Demo logins: student@zeka.ai / teacher@zeka.ai / school@zeka.ai / admin@zeka.ai (password demo1234)")
db.close()
