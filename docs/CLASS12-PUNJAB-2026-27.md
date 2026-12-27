# Class 12 — Real PCTB Textbooks + PECTAA 2026–27 Smart Syllabus (BISE 2027)

Curriculum data landed in `src/lib/curriculum.ts` (`C12` dataset; `REAL` now covers
**Classes 9, 10, 11 and 12** — every Punjab class uses a verified book structure).
Same session semantics as before: **structure in both sessions; flags only in 2026–27**.

## Official frame

- PECTAA **Notification PECTAA/C&C Unit/2026/1258, 14 Nov 2026**, session **2026–27**,
  applies to **BISE Annual Examination 2027** (all Punjab boards).
- Research sources (Dec 2026): PrepSure's per-subject reproduction of Notif. 1258 (counts:
  Chemistry 53 topics/79 exercise groups, Physics 33/43, Biology 31/43, CS & Entrepreneurship
  15/19, Mathematics 14/36); chapter lists from ilmkidunya book pages. Only titles and
  exclusion facts are recorded — no textbook prose.
- With Class 12 done, **all four classes (9–12) × six subjects** carry verified PCTB/SNC
  structures with notified BISE 2027 exclusions. Only the language subjects (English, Urdu,
  Islamiat, Pak Studies) remain un-coded, pending onboarding.

## Book structures (in-app numbering 1..n; printed numbering continues from Class 11)

| Subject | Chapters | Printed | Notes |
| --- | --- | --- | --- |
| Biology | 13 | 13–25 | **Biostatistics (22) removed entirely**; Inquisitive Questions excluded in every other chapter |
| Chemistry | 17 | 17–33 | No chapter removed; heaviest deletions (53 topics) |
| Physics | 9 | 13–21 | No chapter removed |
| Mathematics | 11 | 1–11 | No chapter removed; several chapters exercise-only deletions |
| Computer Science & Entrepreneurship | 9 units | 1–9 | **Unit 5 Code Testing and Debugging removed entirely** |
| Statistics | 8 | 1–8 | Long-standing PCTB book; **no deletions notified** |

## 2026–27 exclusions (Notif. 1258) — implemented flags

Papers are set from the entire textbook **except** the listed exclusions.

- **Biology** — Ch.13: homeostasis basics, excretory-products/habitat; Ch.14: urinary-tract
  disorders; Ch.15: cranial-nerve & autonomic tables, receptors, drug effects, nervous
  disorders, diagnostic tests; Ch.16: hormone chemical nature, synthetic-steroid box, other
  glands, endocrine feedback; Ch.17: Inquisitive Questions only; Ch.18: independent-
  assortment limitations, inheritance probabilities, polygenic/epistasis, sex-limited traits;
  Ch.19: prokaryote/eukaryote replication difference, DNA stability, gene regulation,
  mutation/disease boxes; Ch.20: GMOs; Ch.21: cell- & antibody-mediated immunity;
  **Ch.22 Biostatistics removed entirely**; Ch.23: monoclonal antibodies; Ch.24: evidences
  of evolution; Ch.25: ecological levels, population characteristics, ecosystems of Pakistan.
- **Chemistry** — Ch.17: Group-2 solubility, complex ions, uses; Ch.18: complex
  stereoisomerism, transition-metal redox; Ch.19: reaction mechanisms, isomerism,
  stereochemistry in drugs; Ch.20: benzene reactivity comparison, other benzene reactions;
  Ch.21: halogenoalkane reaction examples, halogenoarenes; Ch.22: alcohol/phenol acidity,
  phenol ring reactions; Ch.23: carbonyl oxidation, acyl chlorides + hydrolysis; Ch.24:
  amine distinctions, phenyl-amine reactions, nitriles, amides; Ch.25: retrosynthesis,
  pharmaceutical synthesis, AI in drug design; Ch.26: nylon, polymer identification,
  non-degradable challenge, artificial organs; Ch.27: nutrition/functions cluster (carbs,
  proteins, enzymes, lipids, nucleic acids, minerals); Ch.28: gas chromatography; Ch.29:
  hydrogen-deficiency index, atomic spectrum, mass spectrometry; Ch.30: 13C NMR; Ch.31:
  toxicity/recycling, energy density, solar cells; Ch.32: therapeutic index, opiates, viral
  challenges, climate & crops, genetic engineering, industrial applications, safety; Ch.33:
  pollution cluster (human activities, environment effects, conservation, regulations).
- **Physics** — Ch.13: stellar evolution; Ch.14: SHM↔circular motion, SHM graphs, resonance
  sharpness; Ch.15: microwave interference, Newton's rings, diffraction grating; Ch.16:
  combined capacitance, capacitor-discharge decay; Ch.17: AC through RC/RL series,
  rectification; Ch.18: wave–particle duality, electron microscope, atomic spectra; Ch.19:
  nuclear reactor, radioactive tracers, annihilation; Ch.20: CT scanning, PET scanning;
  Ch.21: stellar spectra, cosmic redshift, ocean currents/wind patterns, satellite remote
  sensing.
- **Mathematics** — Ch.1: exponential monotonicity, horizontal asymptote, hyperbolic graphs,
  logarithmic graph behaviour, Example 20, real-life exp/log applications; Ch.2: exercises
  only; Ch.3: selected examples (integration by parts, definite-integral properties) +
  exercises; Ch.4: real-life first-order applications; Ch.5: exercises only; Ch.6: selected
  examples (circle, tangent/normal) + exercises; Ch.7: exercises only; Ch.8: exercises only;
  Ch.9: inverse-trig graphs; Ch.10: exercises only; Ch.11: exercises only.
- **Computer Science & Entrepreneurship** — Unit 1: home-network/Wi-Fi/router setup,
  diagnostics, load balancing, usability–security trade-offs; Unit 2: predicate-logic
  applications, logic-based inference; Unit 3: polymorphism; Unit 4: Tkinter GUI development
  (+ its exercise set); **Unit 5 removed entirely**; Unit 6: validation/model improvement,
  predictive modeling & causality, ML tools; Unit 7: data visualization for hypothesis
  testing; Unit 8: ethical/cultural implications of AI; Unit 9: digital collaboration &
  equity, ethical/legal/environmental impacts.
- **Statistics** — no deletions notified: Normal Distribution → Orientation of Computers,
  all examinable.

## Implementation notes

- Notif selection in `buildChapters()` is now four-way (1238 Gr.9 · 1266 Gr.10 · 1239 Gr.11 ·
  **1258 Gr.12**); Class 12 2026–27 editions cite Notif. 1258. Printed chapter numbers for
  Biology/Chemistry/Physics continue from Class 11 (13–25 / 17–33 / 13–21); Zekâ numbers
  1..n within each book, matching Classes 9–11 handling.
- Bank questions repointed (Chemistry: Hydroxy Compounds, Carbonyl Compounds and Carboxylic
  Acids; Mathematics: Further Differentiation; CS: Computational Thinking and Algorithms;
  Statistics: Normal Distribution). Items whose titles already match real chapters
  (Physics Electrostatics, Biology Chromosomes and DNA, Mathematics Integration) unchanged.
- Six new Class 12 bank items (cerebrum, MgCO₃ decomposition, AC rms voltage, ∫dx/x,
  Python `class` keyword, null hypothesis).
- Definitions repointed: Diode/Transistor (`Physics of Semiconductors` → `Quantum Physics`),
  Resistors (`Current Electricity` → `Electricity`, Class 10), Sampling (`Sampling and
  Sampling Distributions` → `Sampling Techniques`), Correlation (`Regression and
  Correlation` → `Simple Linear Regression`). `Hypothesis Testing` and `Integration`
  definitions already match real Class 12 chapter titles.
- Title judgement calls vs book TOCs (notification wording preferred): Math "Conics" (book:
  "Conic section"), "Numerical Solutions of Nonlinear Equations" (book: "Numerical Method"),
  "Vector Valued Functions and Their Derivatives" (book: "…Differentiations"); CS
  "Object-Oriented Programming using Python", "Data and Analytics", "Applications of
  Computer Science".
- **Migration for existing installs**: `store.ts` migration gained the Class 12 entry
  (marker Biology Ch. 1 = "Thermoregulation and Osmoregulation", six subjects) — placeholder
  Class 12 chapters/questions are replaced automatically on next load.

## Syllabus training coverage — complete

With this commit, **Classes 9–12 all carry verified PCTB structures + PECTAA 2026–27
(BISE 2027) smart-syllabus flags** in both sessions (flags 2026–27 only). Remaining
follow-ups are content-depth work (more bank questions/definitions per chapter), languages
(English/Urdu/Islamiat/Pak Studies under Notifs. 1239/1258), other boards' books, and the
deferred phases (handwritten marking research, native offline LLM).
