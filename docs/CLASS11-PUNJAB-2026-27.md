# Class 11 — Real PCTB Textbooks + PECTAA 2026–27 Smart Syllabus (BISE 2027)

Curriculum data landed in `src/lib/curriculum.ts` (`C11` dataset behind the generalized
`REAL[9|10|11]` map). Same session semantics as Classes 9–10: **structure in both sessions;
flags only in 2026–27** — 2025–26 keeps the full book, while 2026–27 shows removed chapters
("Not in BISE 2027") and excluded topics (struck through in Learn) citing the notification.

## Official frame

- PECTAA **Notification PECTAA/C&C Unit/2026/1239, 6 Nov 2026**, session **2026–27**,
  applies to **BISE Annual Examination 2027** (all Punjab boards). (A supplementary
  notification 1256 covers Christian Education only — not a Zekâ subject.)
- **Statistics becomes a real subject in Class 11** — a prescribed BISE paper with its own
  PCTB book. No deletions were notified for it, so the full book is examinable; the Classes
  9–10 Statistics "bridge" labelling no longer applies here.
- Research sources (Dec 2026): PrepSure's per-subject reproduction of Notif. 1239 (counts:
  Biology 41 topics/35 groups, Chemistry 22/41, Physics 48/56, Mathematics 19/24,
  CS & Entrepreneurship 11/19); chapter lists from ilmkidunya book pages, cross-checked
  against punjabboardnotes (Mathematics). As before, only chapter titles and exclusion
  facts are recorded — no textbook prose.

## Book structures (in-app numbering 1..n)

| Subject | Chapters | Notes |
| --- | --- | --- |
| Biology | 12 | **Ch. 7 Structural and Computational Biology removed entirely**; Inquisitive Questions excluded in every other chapter |
| Chemistry | 16 | **Ch. 15 Basic Separation Techniques + Ch. 16 Lab Safety and Practical Skills removed entirely** |
| Physics | 12 | No chapter removed; heaviest topic deletions (48 topics) |
| Mathematics | 14 units | **Unit 8 Mathematical Induction and Binomial Theorem removed entirely**; Units 5 (Partial Fractions) and 9 (Division of Polynomials) kept in full |
| Computer Science & Entrepreneurship | 9 units | No unit removed; Units 4 and 8 unaffected |
| Statistics | 9 | Real BISE paper from Class 11; **no deletions notified** |

Index counts (Notif. 1239): Physics 48 topics + 56 exercise groups; Biology 41 + 35;
Chemistry 22 + 41; Mathematics 19 + 24; CS & Entrepreneurship 11 + 19 (across the 7 affected
units). PrepSure's "12 chapters" for Mathematics counts the 12 units carrying deletions
(14 units − 2 kept in full).

## 2026–27 exclusions (Notif. 1239) — implemented flags

Rule (per the notification): papers are set from the entire textbook **except** the listed
exclusions; no question from excluded content in any section.

- **Biology** — Ch.1: Archaea uniqueness, taxonomic hierarchy (+table), vertebrate/virus
  classification, biodiversity, species & speciation; Ch.2: bacterial motility, ecology &
  diversity, importance of bacteria; Ch.3: basic unit of life, cell theory, microscopy,
  membrane-study techniques, eukaryote/prokaryote differences; Ch.4: biological molecules,
  bonds in biology, condensation/hydrolysis; Ch.5: factors affecting enzyme-action rate;
  Ch.6: ATP energy currency, photosynthetic pigments, organic fuels, photorespiration;
  **Ch.7 removed entirely**; Ch.8: plant nutrition, support, water potential, growth
  regulators; Ch.9: liver storage/metabolic role; Ch.10: respiratory-surface properties,
  gas transport, otitis media; Ch.11: blood vessels, cardiovascular disorders; Ch.12: bone
  development, skeletal disorders, tetany/tetanus comparison. Plus Inquisitive Questions
  (complete section) in all remaining chapters.
- **Chemistry** — Ch.1: history, modern table features, blocks, families; Ch.2: atomic
  spectra, electronic-configuration topics (2.7–2.9); Ch.3: bonding types, electronegativity,
  intermolecular forces, bond energy/length, bond-type comparison; Ch.4: limiting/excess
  reactant, stoichiometry in medicine dosage; Ch.5: phase-change energetics, solids; Ch.6:
  entropy, free energy; Ch.7: rate-constant determination, reaction mechanism; Ch.8:
  macro/micro equilibrium, physical-state equilibrium, conditions for equilibrium,
  equilibrium-constant relationships, industrial applications; Ch.9: Brønsted–Lowry, Lewis
  concept, salt hydrolysis, indicators; Ch.10: electrolysis mass calculations,
  E° applications, Nernst equation, activity series, Winkler/BOD/DO; Ch.11: conjugated
  dienes, isomerism, organic redox; Ch.12: sulfur in organic synthesis, sulphuric acid;
  Ch.13: hydrogen-halide stability/reactivity series (13.6–13.10); Ch.14: air-quality
  cluster (14.8–14.16); **Ch.15–16 removed entirely**.
- **Physics** — Ch.1: physical quantities/units, SI system; Ch.2: scalars, vectors,
  graphical derivation of motion equations, 2-D elastic/inelastic collisions, rocket
  propulsion; Ch.3: centripetal-force applications, flywheel, gyroscope; Ch.4: work by a
  constant force, kinetic energy; Ch.5: solid classification, Young's-modulus determination,
  flow-velocity increase, viscous real fluids, superfluids; Ch.6: kinetic-theory
  assumptions, heat engine; Ch.7: waves intro, stationary waves, instrument tuning; Ch.8:
  polarization types, optical activity, space-time distortion; Ch.9: field lines, Gauss's
  law applications, charged-particle motion/path, shielding, galvanometer use; Ch.10:
  flux linkage, velocity selector, Lenz's law; Ch.11: space-time in relativity; Ch.12:
  conservation laws, plasma universe, force theories, Standard Model.
- **Mathematics** — Ch.1: polar form + real-world complex numbers; Ch.2: real-life function
  applications; Ch.3: real-world quadratic problems; Ch.4: row operations, echelon forms,
  linear systems (4.8–4.9), real-world applications; Ch.6: arithmetico-geometric
  progression, real-life sequence problems; Ch.7: exercise questions only; **Unit 8 removed
  entirely**; Ch.10: triple-angle identities; Ch.11: trigonometric graphs (sin/cos/tan);
  Ch.12: transcendental real-world limit problems; Ch.13: applications of differentiation;
  Ch.14: scalar triple product. Units 5 and 9 kept in full.
- **Computer Science & Entrepreneurship** — Unit 1: graphical representation of software
  systems; Unit 2: OOP in Python, advanced Python, testing & debugging; Unit 3: complexity
  classes (P/NP/NP-hard/NP-complete); Unit 5: building statistical models, boxplots; Unit 6:
  blockchain introduction + applications; Unit 7: the digital divide; Unit 9: financial
  concepts for business. Units 4 and 8 unaffected.
- **Statistics** — no deletions notified (official long-standing PCTB book still prescribed):
  Introduction → Binomial & Hypergeometric Distribution, all examinable.

## Implementation notes

- `buildChapters()` NOTIF selection now per class (1238 → Gr.9, 1266 → Gr.10, **1239 →
  Gr.11**); 2026–27 Class 11 editions cite Notif. 1239. All three classes examine in **2027**,
  so existing "BISE 2027" UI wording stays correct.
- Bank questions repointed to real Class 11 titles (Physics Force and Motion / Work, Energy
  and Power / Circular and Rotational Motion; Chemistry Chemical Energetics; Biology Cells
  and Subcellular Organelles; Mathematics Permutations and Combinations; CS Python
  Programming; Statistics Measures of Location). Class 9 `Dynamics` items left untouched
  (Class 9 Physics genuinely has that chapter).
- Six new Class 11 bank items added (double circulation, exothermic reactions, power,
  derivative of x³, Python lists, range).
- Definitions repointed to real homes (`Dynamics`/`Kinematics` → Force and Motion;
  `Mechanical Properties of Matter` → Solids and Fluid Dynamics; `Basic Concepts` →
  Stoichiometry; `Fundamentals of Programming` → Python Programming; `Genetics` →
  Inheritance; `Quadratic Equations` → Theory of Quadratic Functions; plus knowledge.ts
  entries: Coordination and Control → Coordination, Chromosomes and DNA → Molecular
  Biology, Biological Molecules → Human Digestive System, Vector Algebra → Vectors in
  Space, Functions and Limits → Limit and Continuity). One genquestions test retargeted from
  placeholder 'Thermodynamics' to 'Heat and Thermodynamics'.
- **Migration for existing installs**: `store.ts` migration now carries per-class subject
  lists (Class 11 includes Statistics — 6 subjects × 2 sessions) and replaces placeholder
  Class 11 chapters/questions when Biology Ch. 1 isn't yet "Biodiversity and Classification".

## Still to confirm / next class

- Statistics 11 book: ilmkidunya notes the long-standing (2017–18) edition remains prescribed;
  if PECTAA issues a revised SNC edition with new chapter titles, update `C11.statistics`.
- CS Unit 5 title: book TOC says "Data Analysis", PrepSure notification heading says "Data
  Analytics" — coded as "Data Analysis" (book), noted here.
- English (4 units removed), Urdu (4 lessons), Islamiat (5 topics) exclusions exist in
  Notif. 1239 but are **not yet coded** (languages not yet onboarded as Zekâ subjects).
- **Class 12 is the last placeholder class** — same playbook next (expected Notif. for
  Grade 12, session 2026–27).
