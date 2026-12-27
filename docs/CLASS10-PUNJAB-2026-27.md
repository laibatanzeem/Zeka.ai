# Class 10 — Real PCTB Textbooks + PECTAA 2026–27 Smart Syllabus (BISE 2027)

Curriculum data landed in `src/lib/curriculum.ts` (`C10` dataset, generalized with `C9`
behind a `REAL[9|10]` map). Same session semantics as Class 9
(`docs/CLASS9-PUNJAB-2026-27.md`): **structure in both sessions; flags only in 2026–27** —
2025–26 keeps the full book, while 2026–27 shows removed chapters ("Not in BISE 2027"),
excluded topics (struck through in Learn) and revision notes citing the notification.

## Official frame

- PECTAA **Notification PECTAA/C&C Unit/2026/1266, 20 Nov 2026**, session **2026–27**,
  applies to **BISE Annual Examination 2027** (all Punjab boards).
- Books are the PCTB Revised National Curriculum 2023 / SNC textbooks (valid from 2025–26
  onward — so the "new" books ARE the 2026–27 books).
- Research sources (Dec 2026): PrepSure's per-subject reproduction of Notif. 1266; chapter
  lists cross-checked across ilmkidunya, studyplusplus, MathCity and mariyamnotes
  (AfrazAcademy's Class 10 Punjab page had no books uploaded). As with Class 9, the sandbox
  cannot reach `pectaa.edu.pk`/`ptb.punjab.gov.pk` directly, so official PDF text was NOT
  reproduced — only chapter titles and exclusion facts (facts, not textbook prose).

## Book structures (in-app numbering 1..n)

The printed Physics book numbers its chapters **10–21** and Chemistry **14–26** (continuation
from Class 9); Zekâ numbers them 1..n within each book.

| Subject | Chapters | Notes |
| --- | --- | --- |
| Biology | 10 | Digestive → Evolution; no chapter fully removed |
| Chemistry | 13 | printed 14–26; no chapter fully removed |
| Physics | 12 | printed 10–21; no chapter fully removed |
| Mathematics | 12 | Complex Numbers → Probability; Ch. 9 exercises only (no topic deletions) |
| Computer Science & Entrepreneurship | 8 units | **Unit 2 removed entirely** |
| Statistics | bridge only | No separate Class 10 BISE paper (starts Class 11); labelled foundation module |

## 2026–27 exclusions (Notif. 1266) — implemented flags

Rule (per the notification): papers are set from the entire textbook **except** the listed
exclusions; no question from excluded content in any section (summary, MCQs, short, long).

- **Biology** — Ch.1: nutrition importance, digestive disorders; Ch.2: respiratory disorders
  + smoking effects; Ch.3: cardiovascular disorders; Ch.4: kidney disorders; Ch.5:
  background information + Table 5; Ch.6: hormones in sexual development; Ch.7: chromosome
  structure; Ch.8: intro to biotechnology + risks; Ch.9: pathogens (Table 9.1); Ch.10:
  Darwin's observations, species/speciation.
- **Chemistry** — 14.3 heating/cooling curves, 14.9 diffusion of medicine; 15.6 limiting
  reactant, 15.7 yield; 16.5 redox, 16.8–16.12 specified electrolysis topics, 16.14
  corrosion, 16.17 reactivity order; 17.2/17.3/17.4/17.5 rate factors & food industries;
  18.5(b) insoluble bases; 19.2 sulphuric acid, 19.5 reactivity series, 19.6 NOx; 20.5
  domestic water treatment, 20.7 water scarcity, 20.8 plant-growth elements; 21.4
  isomerism, 21.5 functional groups, 21.6(4–6); 22.4/22.5 petroleum; 23.3–23.5 alcohol
  applications/daily life; 24.4–24.5 industrial/daily applications; 25.5 vitamins, 25.7
  biochemistry applications; 26.3 plastics, 26.4 textiles, 26.5 plastic effects.
- **Physics** — 10.2 specific heat capacity, 10.4 evaporation, 10.6 superconductivity;
  11.3 radiation; 12.4 wave properties, 12.5 seismic/tsunami; 13.4 echo, 13.5 refraction +
  diffraction of sound, 13.7 acoustic protection; 14 prism refraction, TIR, optical fibre,
  optical devices, gravitational/acoustic lens, dispersion; 15.3 electrostatics
  applications, 15.6/15.7 conduction/accumulation of charges; 16.4 resistance combinations,
  16.7 colour codes, 16.8 uses of electricity, 16.10 household circuits/safety; 17.4
  electric motor, 17.5 magnetic-effects uses; 18.2 AC generator, 18.4 electron-beam
  deflection, 18.5 oscilloscope, 18.6 atmospheric scattering; 19.2 analogue/digital,
  19.3 Boolean logic, 19.5 logic-gate applications; 20.1 atomic structure, 20.2 nucleus,
  20.3 isotopes, 20.5 radioactive decay, 20.9 radiation effects/uses; 21.1 sun/planetary data.
- **Mathematics** — Ch.1 conjugate/modulus proofs + simultaneous complex equations; Ch.2
  graphical solutions, quadratic inequalities, real-world applications; Ch.3 matrix
  multiplication laws, (AB)⁻¹ challenge, real-world/science sections; Ch.4 real-life and
  absolute-value examples; Ch.5 exponential/reciprocal/special equation types + real-world
  problems; Ch.6 translation by vector + geometric problems; Ch.7 3-D trig + three-figure
  bearings; Ch.8 congruent arcs/chords/central-angle theorems; Ch.10 completing a circle
  without centre; Ch.11 ogive + grouped variance/SD; Ch.12 non-mutually-exclusive addition
  law, multiplication law/conditional probability. (Ch.9: exercise questions only.)
- **Computer Science & Entrepreneurship** — Unit 1: process scheduling concepts; **Unit 2
  (System Recovery and Advanced Maintenance) removed entirely**; Unit 5: tools for data
  visualization; Unit 6: linear regression; Unit 8: ethical business practice/digital
  ethics + legal framework/compliance. Units 3, 4, 7: nothing excluded.
- **Statistics (bridge)** — no Class 10 BISE paper; foundation support for Math Ch.11
  (Information Handling) and data skills.

Index counts (Notif. 1266): Math 27 topics + 36 exercise groups; Physics 12 + 12;
Chemistry 13 + 14; Biology 11 + 10; CS&Entrepreneurship 4 topics + 5 groups across 5
affected units incl. 1 unit removed entirely.

## Implementation notes

- `buildChapters()` is now class-generalized: `REAL = { 9: C9, 10: C10 }`, notification
  numbers per class (1238 for 9, **1266** for 10); 2026–27 editions cite the right
  notification. The Statistics bridge covers Classes 9 **and** 10.
- Bank questions repointed to real Class 10 chapter titles (Physics "Electricity",
  "Electromagnetic Induction and Electromagnetic Waves"; Chemistry "Salts"; Biology
  "Coordination"; Math "Quadratic Equations and Inequalities", "Trigonometry"; CS "Control
  Structures in Python"). One item whose topic ("mitosis and meiosis") belongs to Class 9
  Cell Cycle was retagged Class 9.
- Six new Class 10 bank items added (villi, antibodies, laws of reflection, i², hard
  water, Python comments).
- **Migration for existing installs**: `store.ts`'s idempotent migration now covers both
  classes — when Class 10 Biology Ch. 1 is not "Human Digestive System", the placeholder
  Class 10 chapters/questions are replaced and 2026–27 editions updated (2025–26 keeps the
  full book, flags stripped by the builder).

## Still to confirm / next classes

- CS practicals: 5 excluded per PrepSure index (titles unverified — not coded).
- English (3 units removed), Urdu (6 lessons removed), General Science (4 topics + 3
  groups / 3 chapters) exclusions exist in Notif. 1266 but are **not yet coded** (Zekâ's
  PRD subjects are the six sciences/math; added when languages are onboarded).
- Classes 11–12 still use the structured placeholder data; Class 11 next.
