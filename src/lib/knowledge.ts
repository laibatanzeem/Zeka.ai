/* Expanded knowledge base (PRD §8) — "training data" for the tutor.
 *
 * Three layers, all retrieved together by the tutor:
 *  1. Hand-authored core definitions (curriculum.ts) + EXPANDED_DEFINITIONS below.
 *  2. FORMULAS: per-subject formula/fact cards with worked numeric problems.
 *  3. Topic guides: auto-built for EVERY topic in every textbook (400+), assembled
 *     from that topic's learning outcomes + subject method scaffolding. This is what
 *     lets the tutor explain any chapter in the books, not just the ~28 core terms.
 *     Guides never invent textbook page references — they teach the topic itself.
 * Admins can also materialise guides / upload their own text into definitions
 * (Admin → AI, Training & Safety), which then joins retrieval permanently. */
import type { DB, Definition, SubjectId } from './types';
import { subjectName } from './curriculum';

export interface FormulaCard {
  term: string;
  statement: string;
  chapter: string;
  problem?: string;
  problemAnswer?: string;
}

export const FORMULAS: Record<SubjectId, FormulaCard[]> = {
  physics: [
    { term: "Newton's second law", statement: 'F = ma — net force equals mass × acceleration (newton = kg·m/s²).', chapter: 'Dynamics', problem: 'A 3 kg object accelerates at 4 m/s². Find the net force.', problemAnswer: 'F = ma = 3 × 4 = 12 N.' },
    { term: 'Momentum', statement: 'p = mv — momentum equals mass × velocity (kg·m/s).', chapter: 'Force and Momentum', problem: 'A 2 kg ball moves at 5 m/s. Find its momentum.', problemAnswer: 'p = mv = 2 × 5 = 10 kg·m/s.' },
    { term: "Ohm's law", statement: 'V = IR — potential difference equals current × resistance.', chapter: 'Current Electricity', problem: 'A 6 Ω resistor carries 2 A. Find the potential difference.', problemAnswer: 'V = IR = 2 × 6 = 12 V.' },
    { term: 'Kinetic energy', statement: 'Ek = ½mv² — energy of a moving body (joule).', chapter: 'Work and Energy', problem: 'A 2 kg body moves at 4 m/s. Find its kinetic energy.', problemAnswer: 'Ek = ½ × 2 × 16 = 16 J.' },
    { term: 'Work done', statement: 'W = F × d × cosθ — work equals force × displacement along the force.', chapter: 'Work and Energy', problem: 'A 20 N force moves an object 3 m along its direction. Find the work.', problemAnswer: 'W = 20 × 3 = 60 J.' },
    { term: 'Gravitational potential energy', statement: 'Ep = mgh — stored energy at height h.', chapter: 'Energy', problem: 'A 0.5 kg ball is lifted 20 m (g = 10 m/s²). Find Ep.', problemAnswer: 'Ep = 0.5 × 10 × 20 = 100 J.' },
    { term: 'Centripetal force', statement: 'Fc = mv²/r — force needed for circular motion.', chapter: 'Rotational and Circular Motion', problem: 'A 0.2 kg stone on a 1 m string moves at 4 m/s. Find Fc.', problemAnswer: 'Fc = 0.2 × 16 / 1 = 3.2 N.' },
    { term: 'Electric power', statement: 'P = VI = I²R — electrical power (watt).', chapter: 'Current Electricity' },
    { term: 'Wave speed', statement: 'v = fλ — speed equals frequency × wavelength.', chapter: 'Waves' },
    { term: 'Capacitance', statement: 'C = Q/V — capacitance equals charge stored per volt.', chapter: 'Electrostatics' },
  ],
  mathematics: [
    { term: 'Quadratic formula', statement: 'x = (−b ± √(b² − 4ac)) / 2a for ax² + bx + c = 0.', chapter: 'Quadratic Equations', problem: 'Solve x² − 7x + 12 = 0.', problemAnswer: '(x−3)(x−4) = 0 → x = 3 or x = 4.' },
    { term: 'Fundamental identity', statement: 'sin²θ + cos²θ = 1, from Pythagoras’ theorem.', chapter: 'Trigonometric Identities' },
    { term: 'Power rule for differentiation', statement: 'd/dx(xⁿ) = nxⁿ⁻¹.', chapter: 'Differentiation', problem: 'Find dy/dx when y = x³, at x = 2.', problemAnswer: 'dy/dx = 3x² = 3 × 4 = 12.' },
    { term: 'Integration power rule', statement: '∫xⁿ dx = xⁿ⁺¹/(n+1) + C.', chapter: 'Integration' },
    { term: 'Distance formula', statement: 'd = √((x₂−x₁)² + (y₂−y₁)²).', chapter: 'Analytical Geometry' },
    { term: '(a + b)² expansion', statement: '(a + b)² = a² + 2ab + b².', chapter: 'Algebraic Manipulation' },
    { term: 'Permutations', statement: 'ⁿPᵣ = n! / (n−r)! — arrangements where order matters.', chapter: 'Permutation, Combination and Probability', problem: 'How many 2-letter codes from 4 letters without repetition?', problemAnswer: '⁴P₂ = 4 × 3 = 12.' },
    { term: 'Logarithm laws', statement: 'log(ab) = log a + log b;  log(aⁿ) = n log a.', chapter: 'Logarithms' },
    { term: 'Discriminant', statement: 'D = b² − 4ac: D>0 distinct real roots, D=0 equal roots, D<0 no real roots.', chapter: 'Quadratic Equations' },
  ],
  chemistry: [
    { term: 'Mole concept', statement: 'n = mass / molar mass; 1 mol = 6.022×10²³ particles.', chapter: 'Basic Concepts', problem: 'How many moles are in 36 g of water (M = 18 g/mol)?', problemAnswer: 'n = 36/18 = 2 mol.' },
    { term: 'Molarity', statement: 'M = moles of solute / volume of solution in dm³ (mol/dm³).', chapter: 'Solutions', problem: '0.5 mol dissolved in 500 cm³. Find molarity.', problemAnswer: 'M = 0.5 / 0.5 = 1.0 mol/dm³.' },
    { term: 'pH', statement: 'pH = −log₁₀[H⁺]; pH < 7 acidic, = 7 neutral, > 7 basic.', chapter: 'Acids, Bases and Salts', problem: 'Find pH if [H⁺] = 10⁻² mol/dm³.', problemAnswer: 'pH = −log(10⁻²) = 2.0 (strongly acidic).' },
    { term: 'Equilibrium constant Kc', statement: 'Kc = [products]ᶜ / [reactants]ᵃ at equilibrium, temperature-dependent only.', chapter: 'Chemical Equilibrium' },
    { term: "Le Chatelier's principle", statement: 'A system at equilibrium shifts to oppose any imposed change (concentration, pressure, temperature).', chapter: 'Chemical Equilibrium' },
    { term: 'Ideal gas equation', statement: 'PV = nRT.', chapter: 'States of Matter' },
    { term: 'Hess’s law', statement: 'Total enthalpy change is path-independent (state function).', chapter: 'Thermochemistry' },
    { term: 'Oxidation & reduction', statement: 'Oxidation = loss of electrons; reduction = gain of electrons (OIL RIG).', chapter: 'Electrochemistry' },
  ],
  biology: [
    { term: 'Photosynthesis equation', statement: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (in chloroplasts, using light energy).', chapter: 'Biological Molecules' },
    { term: 'Cell theory', statement: 'All living things are made of cells; cells arise from pre-existing cells; the cell is the basic unit of life.', chapter: 'Cells and Tissues' },
    { term: 'Mitosis vs meiosis', statement: 'Mitosis: 2 identical diploid cells (growth/repair). Meiosis: 4 different haploid cells (gametes, variation).', chapter: 'Cell Cycle and Cell Division', problem: 'A human cell has 46 chromosomes. How many in a gamete after meiosis?', problemAnswer: '23 — meiosis halves the chromosome number.' },
    { term: 'DNA base pairing', statement: 'A pairs with T (2 H-bonds); G pairs with C (3 H-bonds). %A = %T and %G = %C (Chargaff).', chapter: 'Genetics' },
    { term: "Mendel's monohybrid ratio", statement: 'Self-cross Aa × Aa gives phenotypes 3 dominant : 1 recessive.', chapter: 'Genetics', problem: 'In pea plants, round (R) is dominant over wrinkled (r). Rr × Rr — % wrinkled?', problemAnswer: 'rr occurs in 1/4 → 25% wrinkled.' },
    { term: 'Enzyme action', statement: 'Enzymes lower activation energy at an active site; optimum temperature & pH; denatured by extremes.', chapter: 'Enzymes' },
    { term: 'Respiration', statement: 'Aerobic: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energy (ATP). Anaerobic occurs without oxygen.', chapter: 'Biological Molecules' },
  ],
  'computer-science': [
    { term: 'Binary → decimal', statement: 'Sum digit × 2^(position). 1101₂ = 8 + 4 + 0 + 1 = 13.', chapter: 'Data Representation', problem: 'Convert 1010₂ to decimal.', problemAnswer: '8 + 0 + 2 + 0 = 10.' },
    { term: 'Algorithm properties', statement: 'Finite, unambiguous, correct, efficient, language-independent steps.', chapter: 'Fundamentals of Programming' },
    { term: 'Boolean laws', statement: 'AND, OR, NOT; De Morgan: ¬(A∧B) = ¬A ∨ ¬B.', chapter: 'Discrete Structures' },
    { term: 'Binary search', statement: 'Requires sorted data; repeatedly halves the search range — O(log n).', chapter: 'Programming with Data Structures' },
    { term: 'SDLC stages', statement: 'Requirement → Design → Development → Testing → Implementation → Maintenance.', chapter: 'Software Development' },
    { term: 'Flowchart symbol: decision', statement: 'A diamond represents a decision (condition) with Yes/No branches.', chapter: 'Fundamentals of Programming' },
  ],
  statistics: [
    { term: 'Arithmetic mean', statement: 'x̄ = Σx / n.', chapter: 'Measures of Central Tendency', problem: 'Find the mean of 2, 4, 6, 8.', problemAnswer: '(2+4+6+8)/4 = 5.' },
    { term: 'Variance & SD', statement: 's² = Σ(x−x̄)²/n for population; SD = √variance.', chapter: 'Measures of Dispersion', problem: 'Data 2,4,4,4,5,5,7,9: mean 5. Find variance & SD.', problemAnswer: 'Squared deviations sum = 32; variance = 32/8 = 4; SD = 2.' },
    { term: 'Classical probability', statement: 'P(E) = favourable outcomes / total equally likely outcomes.', chapter: 'Probability', problem: 'Two fair coins tossed. P(both heads)?', problemAnswer: '1 favourable of 4 → 1/4.' },
    { term: 'Empirical rule (normal)', statement: '≈68% within ±1σ, ≈95% within ±2σ, ≈99.7% within ±3σ of the mean.', chapter: 'Continuous Probability Distributions' },
    { term: 'Z-score', statement: 'z = (x − μ)/σ — standardised distance from the mean.', chapter: 'Continuous Probability Distributions' },
    { term: 'Binomial distribution', statement: 'P(X=k) = C(n,k) pᵏ (1−p)ⁿ⁻ᵏ.', chapter: 'Discrete Probability Distributions' },
  ],
};

export const EXPANDED_DEFINITIONS: Definition[] = [
  { term: 'Transformer', urdu: 'ٹرانسفارمر', subjectId: 'physics', chapterTitle: 'Electromagnetic Induction', definition: 'A device that changes AC voltage by electromagnetic induction between two coils on a shared iron core: Vs/Vp = Ns/Np. It works only with alternating current.' },
  { term: 'Capacitor', urdu: 'کیپیسٹر', subjectId: 'physics', chapterTitle: 'Electrostatics', definition: 'A device that stores electric charge and energy in an electric field. Capacitance C = Q/V. In series capacitances combine like resistors in parallel, and vice versa.' },
  { term: 'Diode', urdu: 'ڈائیوڈ', subjectId: 'physics', chapterTitle: 'Physics of Semiconductors', definition: 'A semiconductor device (PN junction) that allows current in one direction only — forward biased conducts, reverse biased blocks. Used as a rectifier.' },
  { term: 'Transistor', urdu: 'ٹرانزسٹر', subjectId: 'physics', chapterTitle: 'Physics of Semiconductors', definition: 'A three-terminal semiconductor device (emitter, base, collector) that amplifies or switches signals. The base current controls a much larger collector current — the basis of all modern electronics.' },
  { term: 'Induced EMF', urdu: 'حوصلہ افزائی برق', subjectId: 'physics', chapterTitle: 'Electromagnetic Induction', definition: 'An EMF generated when magnetic flux through a coil changes (Faraday’s law). Lenz’s law: the induced current flows so as to oppose the change that produced it.' },
  { term: 'Galvanic cell', urdu: 'گیلوانک سیل', subjectId: 'chemistry', chapterTitle: 'Electrochemistry', definition: 'A cell that converts chemical energy of a spontaneous redox reaction into electrical energy. Oxidation at the anode, reduction at the cathode.' },
  { term: 'Rate law', urdu: 'شرح کا قانون', subjectId: 'chemistry', chapterTitle: 'Reaction Kinetics', definition: 'rate = k[A]ᵐ[B]ⁿ, found experimentally. m and n are orders determined from experiments, not from balancing the equation; k depends only on temperature.' },
  { term: 'Functional group', urdu: 'فعلی گروپ', subjectId: 'chemistry', chapterTitle: 'Organic Chemistry', definition: 'An atom or group of atoms responsible for the characteristic reactions of an organic compound (e.g. –OH alcohols, –COOH carboxylic acids, >C=O aldehydes/ketones).' },
  { term: 'Polymerization', urdu: 'پولیمرائزیشن', subjectId: 'chemistry', chapterTitle: 'Organic Chemistry: Alkenes and Alkynes', definition: 'Small monomer molecules join into a long-chain polymer. Poly(ethene) forms from ethene under high pressure with a catalyst — addition polymerization.' },
  { term: 'Allele', urdu: 'ایلیل', subjectId: 'biology', chapterTitle: 'Genetics', definition: 'One of two or more alternative forms of a gene at the same locus, e.g. T (tall) and t (dwarf) for height in peas. Genotype is the allele pair; phenotype is the expressed trait.' },
  { term: 'Homeostasis', urdu: 'ہومیوسٹاسس', subjectId: 'biology', chapterTitle: 'Coordination and Control', definition: 'Maintenance of a stable internal environment (temperature, glucose, water) by negative feedback — e.g. insulin lowers blood glucose, glucagon raises it.' },
  { term: 'Limit of a function', urdu: 'حد', subjectId: 'mathematics', chapterTitle: 'Functions and Limits', definition: 'The value a function approaches as x approaches a point, written lim x→a f(x) = L. Limits underpin derivatives and continuity.' },
  { term: 'Trigonometric ratios', urdu: 'مثلثیاتی تناسب', subjectId: 'mathematics', chapterTitle: 'Trigonometric Ratios', definition: 'sinθ = opposite/hypotenuse, cosθ = adjacent/hypotenuse, tanθ = opposite/adjacent in a right-angled triangle; used for height-and-distance problems.' },
  { term: 'Loop (programming)', urdu: 'لوپ', subjectId: 'computer-science', chapterTitle: 'Fundamentals of Programming', definition: 'A control structure repeating a block while a condition holds: for (known count), while (condition checked first), do-while (runs at least once). Infinite loops occur when the condition never becomes false.' },
  { term: 'Database key', urdu: 'ڈیٹا بیس کی', subjectId: 'computer-science', chapterTitle: 'Introduction to Databases', definition: 'A field (or set of fields) that uniquely identifies each record — the primary key. Foreign keys link tables in relational databases.' },
  { term: 'Operating system', urdu: 'آپریٹنگ سسٹم', subjectId: 'computer-science', chapterTitle: 'Hardware and Software', definition: 'System software that manages hardware, runs applications, handles files/memory/security — e.g. Windows, Linux, Android. It is the interface between user, applications and hardware.' },
  { term: 'Sampling', urdu: 'نمونہ سازی', subjectId: 'statistics', chapterTitle: 'Sampling and Sampling Distributions', definition: 'Selecting a subset (sample) from a population to estimate population properties. Random sampling gives every item an equal chance and avoids bias.' },
  { term: 'Correlation', urdu: 'باہمی تعلق', subjectId: 'statistics', chapterTitle: 'Regression and Correlation', definition: 'A measure of the strength and direction of linear association between two variables, r from −1 to +1. Correlation does not prove causation.' },
  { term: 'Hypothesis testing', urdu: 'مفروضے کی جانچ', subjectId: 'statistics', chapterTitle: 'Hypothesis Testing', definition: 'A formal check of a claim: assume the null hypothesis, compute a test statistic, and reject it if the evidence is stronger than the chosen significance level allows.' },
  { term: 'Resistors in series and parallel', urdu: 'ریزسٹرز', subjectId: 'physics', chapterTitle: 'Current Electricity', definition: 'Series: same current, resistances add (R = R₁ + R₂ + …). Parallel: same voltage, reciprocals add (1/R = 1/R₁ + 1/R₂ + …); equivalent resistance is smaller than the smallest branch.' },
  { term: 'Reflection and refraction', urdu: 'انعکاس و انکسار', subjectId: 'physics', chapterTitle: 'Geometric Optics', definition: 'Reflection: light bounces off a surface (angle in = angle out). Refraction: light bends when entering a medium of different optical density because its speed changes (Snell’s law).' },
  { term: 'Chromosome', urdu: 'کروموسوم', subjectId: 'biology', chapterTitle: 'Chromosomes and DNA', definition: 'A DNA molecule packaged with proteins carrying many genes. Humans have 46 chromosomes (23 pairs) in somatic cells; gametes have 23.' },
  { term: 'Digestion', urdu: 'ہضم', subjectId: 'biology', chapterTitle: 'Biological Molecules', definition: 'Mechanical and chemical breakdown of food into absorbable molecules. Enzymes in the mouth, stomach and small intestine hydrolyse starch, proteins and fats.' },
  { term: 'Vector', urdu: 'ویکٹر', subjectId: 'mathematics', chapterTitle: 'Vector Algebra', definition: 'A quantity with magnitude and direction, drawn as an arrow. Vectors add tip-to-tail; dot product gives magnitude × cos(angle), cross product gives a perpendicular vector.' },
];

const SCAFFOLD: Record<SubjectId, string> = {
  physics: 'Board method: list the given quantities with units, pick the governing formula, substitute, then answer with its unit. Examiners award method marks for the formula and substitution even if the final arithmetic slips.',
  mathematics: 'Board method: write the general rule or formula first, substitute carefully, simplify step by step and box the final result. Show all working — method marks are awarded at every correct step.',
  chemistry: 'Board method: start from the balanced equation or the named concept (bonding, equilibrium, rate), mention conditions (temperature, pressure, catalyst) where relevant, then conclude in one clear sentence.',
  biology: 'Board method: define the term in your own words, describe the process in sequence, and add one labelled example or diagram where relevant. Keyword-rich, ordered answers score the most.',
  'computer-science': 'Board method: state the concept precisely, support it with pseudocode or a tiny traced example, and name inputs/outputs. Hand-trace one example to check your logic before writing the final answer.',
  statistics: 'Board method: write the formula, substitute values from the table, compute, and interpret the result in one sentence — what the number actually says about the data.',
};

export interface TopicGuide {
  term: string;
  session: string;
  subjectId: SubjectId;
  classLevel: number;
  chapterTitle: string;
  body: string;
  outcomes: string[];
}

/** Build a guide entry for every topic in every textbook (the tutor's long tail). */
export function buildTopicGuides(db: DB): TopicGuide[] {
  const tbMap = new Map(db.textbooks.map((t) => [t.id, t]));
  const out: TopicGuide[] = [];
  for (const ch of db.chapters) {
    const tb = tbMap.get(ch.textbookId);
    if (!tb) continue;
    for (const topic of ch.topics) {
      const body =
        `“${topic.title}” is a core topic in Chapter ${ch.number} (${ch.title}) of ${subjectName(tb.subjectId)}, Class ${tb.classLevel}. ` +
        `By the end of this topic you should be able to: ${topic.outcomes.join(' ')} ` +
        `${SCAFFOLD[tb.subjectId]} ` +
        `Study tip: read the chapter notes in Learn, ask the tutor to explain “${topic.title}” in simple words, then attempt its practice questions — ${topic.minutes} minutes is the guide time for this topic.`;
      out.push({ term: topic.title, session: tb.session, subjectId: tb.subjectId, classLevel: tb.classLevel, chapterTitle: ch.title, body, outcomes: topic.outcomes });
    }
  }
  return out;
}

export function allDefinitions(db: DB): Definition[] {
  const seen = new Set(db.definitions.map((d) => `${d.subjectId}:${d.term.toLowerCase()}`));
  const extra = EXPANDED_DEFINITIONS.filter((d) => !seen.has(`${d.subjectId}:${d.term.toLowerCase()}`));
  return [...db.definitions, ...extra];
}

export function formulaCards(subjectId?: SubjectId): FormulaCard[] {
  return subjectId ? FORMULAS[subjectId] ?? [] : Object.values(FORMULAS).flat();
}
