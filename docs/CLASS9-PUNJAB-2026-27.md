# Class 9 — Real PCTB Textbooks + PECTAA 2026–27 Smart Syllabus

Implemented Dec 2026 by fetching public book listings and syllabus reproductions
(the official PECTAA/PCTB domains are unreachable from the build sandbox, so
sources were cross-checked across multiple independent sites).

## Sources (fetched Dec 2026)
- **AfrazAcademy — Class 9 Punjab Board textbooks** (book listings): chapter
  titles/counts for Biology (11), Chemistry (13), Physics (9),
  Computer Science & Entrepreneurship (9 units).
  https://www.afrazacademy.com/textbooks/punjab/9
- **ilmkidunya book pages / Rashid Notes / Swalnama / maryamnotes**: Mathematics
  13-chapter structure cross-checked in four places (incl. textbook contents
  page numbers via Scribd copy). ilmkidunya lists a 12-chapter CS outline;
  the final book is the 9-unit structure corroborated by AfrazAcademy and by
  the unit numbering in the PECTAA notification reproduction — Zekâ uses 9.
- **PrepSure — PECTAA smart syllabus 2026–27 reproductions**: per-chapter deleted
  topics/exercise questions for BISE 2027, citing official
  **Notification PECTAA/C&C Unit/2026/1238 (6 Nov 2026)**, session 2026–27.
  https://www.prepsure.pk/smart-syllabus/class-9 (+ per-subject pages)
- **Official notification PDF** (linked by PrepSure; domain blocked from the
  build sandbox, recorded for administrators):
  https://pectaa.edu.pk/wp-content/uploads/2026/11/ALP-9-Notification-06.11.2026-F.pdf
- **parho.pk** Class 9 Biology smart syllabus: per-chapter section names.

Copyright note: only chapter/section **titles** (factual curriculum metadata)
and the notification's exclusion lists are recorded. No textbook prose is
copied into Zekâ; per-chapter topics are original learning topics written to
each chapter's scope. Administrators can replace any structure via
Admin → Curriculum import with the official scheme of studies.

## Session semantics
The SNC/Revised National Curriculum 2023 books took effect from **2025–26**,
so the real chapter structure is used for **both** sessions in Zekâ.
The 2026–27 session additionally carries the smart-syllabus reductions for
the **BISE Annual Examination 2027**:

| Subject | Chapters | Removed entirely (2026–27) | Notable excluded topics |
| --- | --- | --- | --- |
| Biology | 11 | Biostatistics (+ Glossary) | Careers in Biology; History of classification; Meiosis–Mitosis comparison; Role of organ systems in homeostasis… |
| Chemistry | 13 | Empirical Data Collection & Analysis; Laboratory & Practical Skills | Isotopes/masses; Acid rain; Global warming; Important reactions of hydrocarbons… |
| Physics | 9 | — | Errors/Uncertainty/Precision; Free-body diagrams; Centre of gravity; Domain theory of magnetism… |
| Mathematics | 13 | Logic | Profit & loss applications; Laws of logs (Ex. 12–15); Angle of elevation/depression; Weighted mean; Expected frequency… |
| CS & Entrepreneurship | 9 units | System Design & Troubleshooting | Number systems & binary arithmetic; Styling with CSS; Intro to JavaScript; Intellectual Property Rights… |

Everything not listed remains examinable (per the notification). Specific
exercise questions are also excluded per chapter — the app states this
generally in each chapter's excluded-topics box.

**Statistics (Class 9):** not a separate BISE paper in Punjab (begins in
Class 11). Zekâ keeps a small foundation bridge module, labelled as such,
supporting Mathematics Ch. 12 (Information Handling) and science data skills.

## How it appears in the app
- **Learn**: chapters show the real book structure; excluded topics appear in
  an amber box (struck through) under the chapter's Topics; removed chapters
  carry a red **“Not in BISE 2027”** chip + banner (also noted in Study notes).
  Switching the top-bar session to 2025–26 shows the same books with no
  exclusions — the exact pre-reduction syllabus.
- **Tutor / tests / papers / lesson plans**: generated from the session's
  chapters automatically (guides are built from chapter/topic data at
  runtime). Removed chapters stay teachable (they are in the book) but are
  clearly flagged as out of BISE 2027 scope.
- **Admin → Curriculum**: same “Not in BISE 2027” chip; import can override
  any chapter with the official scheme.
- **Existing demo data**: browser DBs auto-migrate Class 9 chapters + bank
  questions to the real structure (progress/attempts preserved).

## Next classes (same method, on request)
Classes 10, 11 and 12 have equivalent PCTB book listings and PECTAA
smart-syllabus notifications; run the same fetch → verify → wire process per
class.
