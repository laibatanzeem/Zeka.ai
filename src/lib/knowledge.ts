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
    { term: "Newton's second law", statement: 'F = ma — net force equals mass × acceleration (newton = kg·m/s²).', chapter: 'Force and Motion', problem: 'A 3 kg object accelerates at 4 m/s². Find the net force.', problemAnswer: 'F = ma = 3 × 4 = 12 N.' },
    { term: 'Momentum', statement: 'p = mv — momentum equals mass × velocity (kg·m/s).', chapter: 'Force and Motion', problem: 'A 2 kg ball moves at 5 m/s. Find its momentum.', problemAnswer: 'p = mv = 2 × 5 = 10 kg·m/s.' },
    { term: "Ohm's law", statement: 'V = IR — potential difference equals current × resistance.', chapter: 'Electricity', problem: 'A 6 Ω resistor carries 2 A. Find the potential difference.', problemAnswer: 'V = IR = 2 × 6 = 12 V.' },
    { term: 'Kinetic energy', statement: 'Ek = ½mv² — energy of a moving body (joule).', chapter: 'Work, Energy and Power', problem: 'A 2 kg body moves at 4 m/s. Find its kinetic energy.', problemAnswer: 'Ek = ½ × 2 × 16 = 16 J.' },
    { term: 'Work done', statement: 'W = F × d × cosθ — work equals force × displacement along the force.', chapter: 'Work, Energy and Power', problem: 'A 20 N force moves an object 3 m along its direction. Find the work.', problemAnswer: 'W = 20 × 3 = 60 J.' },
    { term: 'Gravitational potential energy', statement: 'Ep = mgh — stored energy at height h.', chapter: 'Work, Energy and Power', problem: 'A 0.5 kg ball is lifted 20 m (g = 10 m/s²). Find Ep.', problemAnswer: 'Ep = 0.5 × 10 × 20 = 100 J.' },
    { term: 'Centripetal force', statement: 'Fc = mv²/r — force needed for circular motion.', chapter: 'Circular and Rotational Motion', problem: 'A 0.2 kg stone on a 1 m string moves at 4 m/s. Find Fc.', problemAnswer: 'Fc = 0.2 × 16 / 1 = 3.2 N.' },
    { term: 'Electric power', statement: 'P = VI = I²R — electrical power (watt).', chapter: 'Electricity' },
    { term: 'Wave speed', statement: 'v = fλ — speed equals frequency × wavelength.', chapter: 'Waves and Vibrations' },
    { term: 'Capacitance', statement: 'C = Q/V — capacitance equals charge stored per volt.', chapter: 'Electrostatics' },
    { term: 'Time period of SHM', statement: 'T = 2π√(m/k) for a mass–spring system; T = 2π√(l/g) for a simple pendulum.', chapter: 'Simple Harmonic Motion', problem: 'A 0.4 kg mass on a spring (k = 10 N/m) oscillates. Find T (π² ≈ 9.87).', problemAnswer: 'T = 2π√(0.4/10) = 2π × 0.2 ≈ 1.26 s.' },
    { term: 'First law of thermodynamics', statement: 'ΔU = Q − W: change in internal energy = heat supplied − work done by the system.', chapter: 'Heat and Thermodynamics' },
    { term: 'RMS value of AC', statement: 'Vrms = V0/√2 ≈ 0.707 × peak value — the AC value equivalent to DC for heating.', chapter: 'Alternating Current', problem: 'An AC supply peaks at 311 V. Find its rms voltage.', problemAnswer: 'Vrms = 311/√2 ≈ 220 V.' },
  ],
  mathematics: [
    { term: 'Quadratic formula', statement: 'x = (−b ± √(b² − 4ac)) / 2a for ax² + bx + c = 0.', chapter: 'Theory of Quadratic Functions', problem: 'Solve x² − 7x + 12 = 0.', problemAnswer: '(x−3)(x−4) = 0 → x = 3 or x = 4.' },
    { term: 'Fundamental identity', statement: 'sin²θ + cos²θ = 1, from Pythagoras’ theorem.', chapter: 'Trigonometric Identities' },
    { term: 'Power rule for differentiation', statement: 'd/dx(xⁿ) = nxⁿ⁻¹.', chapter: 'Differentiation', problem: 'Find dy/dx when y = x³, at x = 2.', problemAnswer: 'dy/dx = 3x² = 3 × 4 = 12.' },
    { term: 'Integration power rule', statement: '∫xⁿ dx = xⁿ⁺¹/(n+1) + C.', chapter: 'Integration' },
    { term: 'Distance formula', statement: 'd = √((x₂−x₁)² + (y₂−y₁)²).', chapter: 'Analytical Geometry' },
    { term: '(a + b)² expansion', statement: '(a + b)² = a² + 2ab + b².', chapter: 'Factorization and Algebraic Manipulation' },
    { term: 'Permutations', statement: 'ⁿPᵣ = n! / (n−r)! — arrangements where order matters.', chapter: 'Permutations and Combinations', problem: 'How many 2-letter codes from 4 letters without repetition?', problemAnswer: '⁴P₂ = 4 × 3 = 12.' },
    { term: 'Logarithm laws', statement: 'log(ab) = log a + log b;  log(aⁿ) = n log a.', chapter: 'Graphical Representation of Functions' },
    { term: 'Discriminant', statement: 'D = b² − 4ac: D>0 distinct real roots, D=0 equal roots, D<0 no real roots.', chapter: 'Theory of Quadratic Functions' },
    { term: 'Standard limit', statement: 'lim(x→0) sinx/x = 1 (x in radians).', chapter: 'Limit and Continuity', problem: 'Evaluate lim(x→0) sin(5x)/(5x).', problemAnswer: 'Let u = 5x → 0; lim sin(u)/u = 1.' },
    { term: 'Integration by parts', statement: '∫u·dv = uv − ∫v·du.', chapter: 'Integration', problem: 'Integrate x·eˣ dx.', problemAnswer: 'Take u = x, dv = eˣdx → xeˣ − ∫eˣdx = eˣ(x − 1) + C.' },
    { term: 'Sine rule', statement: 'a/sinA = b/sinB = c/sinC = 2R in any triangle.', chapter: 'Trigonometry', problem: 'In a triangle a = 8 and A = 90°. Find the circumdiameter 2R.', problemAnswer: '2R = a/sinA = 8/1 = 8, so R = 4.' },
  ],
  chemistry: [
    { term: 'Mole concept', statement: 'n = mass / molar mass; 1 mol = 6.022×10²³ particles.', chapter: 'Stoichiometry', problem: 'How many moles are in 36 g of water (M = 18 g/mol)?', problemAnswer: 'n = 36/18 = 2 mol.' },
    { term: 'Molarity', statement: 'M = moles of solute / volume of solution in dm³ (mol/dm³).', chapter: 'Stoichiometry', problem: '0.5 mol dissolved in 500 cm³. Find molarity.', problemAnswer: 'M = 0.5 / 0.5 = 1.0 mol/dm³.' },
    { term: 'pH', statement: 'pH = −log₁₀[H⁺]; pH < 7 acidic, = 7 neutral, > 7 basic.', chapter: 'Salts', problem: 'Find pH if [H⁺] = 10⁻² mol/dm³.', problemAnswer: 'pH = −log(10⁻²) = 2.0 (strongly acidic).' },
    { term: 'Equilibrium constant Kc', statement: 'Kc = [products]ᶜ / [reactants]ᵃ at equilibrium, temperature-dependent only.', chapter: 'Chemical Equilibrium' },
    { term: "Le Chatelier's principle", statement: 'A system at equilibrium shifts to oppose any imposed change (concentration, pressure, temperature).', chapter: 'Chemical Equilibrium' },
    { term: 'Ideal gas equation', statement: 'PV = nRT.', chapter: 'States and Phases of Matter' },
    { term: 'Hess’s law', statement: 'Total enthalpy change is path-independent (state function).', chapter: 'Chemical Energetics' },
    { term: 'Oxidation & reduction', statement: 'Oxidation = loss of electrons; reduction = gain of electrons (OIL RIG).', chapter: 'Electrochemistry' },
    { term: 'Rf value (chromatography)', statement: 'Rf = distance moved by solute / distance moved by solvent front (between 0 and 1).', chapter: 'Chromatography', problem: 'A spot moves 4 cm while the solvent front moves 10 cm. Find Rf.', problemAnswer: 'Rf = 4/10 = 0.4.' },
  ],
  biology: [
    { term: 'Photosynthesis equation', statement: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (in chloroplasts, using light energy).', chapter: 'Bioenergetics' },
    { term: 'Cell theory', statement: 'All living things are made of cells; cells arise from pre-existing cells; the cell is the basic unit of life.', chapter: 'The Cell' },
    { term: 'Mitosis vs meiosis', statement: 'Mitosis: 2 identical diploid cells (growth/repair). Meiosis: 4 different haploid cells (gametes, variation).', chapter: 'Cell Cycle', problem: 'A human cell has 46 chromosomes. How many in a gamete after meiosis?', problemAnswer: '23 — meiosis halves the chromosome number.' },
    { term: 'DNA base pairing', statement: 'A pairs with T (2 H-bonds); G pairs with C (3 H-bonds). %A = %T and %G = %C (Chargaff).', chapter: 'Inheritance' },
    { term: "Mendel's monohybrid ratio", statement: 'Self-cross Aa × Aa gives phenotypes 3 dominant : 1 recessive.', chapter: 'Inheritance', problem: 'In pea plants, round (R) is dominant over wrinkled (r). Rr × Rr — % wrinkled?', problemAnswer: 'rr occurs in 1/4 → 25% wrinkled.' },
    { term: 'Enzyme action', statement: 'Enzymes lower activation energy at an active site; optimum temperature & pH; denatured by extremes.', chapter: 'Enzymes' },
    { term: 'Respiration', statement: 'Aerobic: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energy (ATP). Anaerobic occurs without oxygen.', chapter: 'Bioenergetics' },
  ],
  'computer-science': [
    { term: 'Binary → decimal', statement: 'Sum digit × 2^(position). 1101₂ = 8 + 4 + 0 + 1 = 13.', chapter: 'Data Representation', problem: 'Convert 1010₂ to decimal.', problemAnswer: '8 + 0 + 2 + 0 = 10.' },
    { term: 'Algorithm properties', statement: 'Finite, unambiguous, correct, efficient, language-independent steps.', chapter: 'Python Programming' },
    { term: 'Boolean laws', statement: 'AND, OR, NOT; De Morgan: ¬(A∧B) = ¬A ∨ ¬B.', chapter: 'Computational Thinking and Algorithms' },
    { term: 'Binary search', statement: 'Requires sorted data; repeatedly halves the search range — O(log n).', chapter: 'Computational Thinking and Algorithms' },
    { term: 'SDLC stages', statement: 'Requirement → Design → Development → Testing → Implementation → Maintenance.', chapter: 'Introduction to Software Development' },
    { term: 'Flowchart symbol: decision', statement: 'A diamond represents a decision (condition) with Yes/No branches.', chapter: 'Python Programming' },
  ],
  statistics: [
    { term: 'Arithmetic mean', statement: 'x̄ = Σx / n.', chapter: 'Measures of Central Tendency', problem: 'Find the mean of 2, 4, 6, 8.', problemAnswer: '(2+4+6+8)/4 = 5.' },
    { term: 'Variance & SD', statement: 's² = Σ(x−x̄)²/n for population; SD = √variance.', chapter: 'Measures of Dispersion', problem: 'Data 2,4,4,4,5,5,7,9: mean 5. Find variance & SD.', problemAnswer: 'Squared deviations sum = 32; variance = 32/8 = 4; SD = 2.' },
    { term: 'Classical probability', statement: 'P(E) = favourable outcomes / total equally likely outcomes.', chapter: 'Probability', problem: 'Two fair coins tossed. P(both heads)?', problemAnswer: '1 favourable of 4 → 1/4.' },
    { term: 'Empirical rule (normal)', statement: '≈68% within ±1σ, ≈95% within ±2σ, ≈99.7% within ±3σ of the mean.', chapter: 'Normal Distribution' },
    { term: 'Z-score', statement: 'z = (x − μ)/σ — standardised distance from the mean.', chapter: 'Normal Distribution' },
    { term: 'Binomial distribution', statement: 'P(X=k) = C(n,k) pᵏ (1−p)ⁿ⁻ᵏ.', chapter: 'Binomial and Hypergeometric Probability Distribution' },
    { term: 'Confidence interval (mean)', statement: 'x̄ ± z·σ/√n for a large sample from a normal population (95%: z = 1.96).', chapter: 'Estimation', problem: 'x̄ = 52, σ = 10, n = 100, z = 1.96. Find the 95% interval.', problemAnswer: '52 ± 1.96 × 10/10 = 52 ± 1.96 → (50.04, 53.96).' },
  ],
};

export const EXPANDED_DEFINITIONS: Definition[] = [
  { term: 'Transformer', urdu: 'ٹرانسفارمر', subjectId: 'physics', chapterTitle: 'Electromagnetic Induction and Electromagnetic Waves', definition: 'A device that changes AC voltage by electromagnetic induction between two coils on a shared iron core: Vs/Vp = Ns/Np. It works only with alternating current.' },
  { term: 'Capacitor', urdu: 'کیپیسٹر', subjectId: 'physics', chapterTitle: 'Electrostatics', definition: 'A device that stores electric charge and energy in an electric field. Capacitance C = Q/V. In series capacitances combine like resistors in parallel, and vice versa.' },
  { term: 'Diode', urdu: 'ڈائیوڈ', subjectId: 'physics', chapterTitle: 'Quantum Physics', definition: 'A semiconductor device (PN junction) that allows current in one direction only — forward biased conducts, reverse biased blocks. Used as a rectifier.' },
  { term: 'Transistor', urdu: 'ٹرانزسٹر', subjectId: 'physics', chapterTitle: 'Quantum Physics', definition: 'A three-terminal semiconductor device (emitter, base, collector) that amplifies or switches signals. The base current controls a much larger collector current — the basis of all modern electronics.' },
  { term: 'Induced EMF', urdu: 'حوصلہ افزائی برق', subjectId: 'physics', chapterTitle: 'Electromagnetic Induction and Electromagnetic Waves', definition: 'An EMF generated when magnetic flux through a coil changes (Faraday’s law). Lenz’s law: the induced current flows so as to oppose the change that produced it.' },
  { term: 'Galvanic cell', urdu: 'گیلوانک سیل', subjectId: 'chemistry', chapterTitle: 'Electrochemistry', definition: 'A cell that converts chemical energy of a spontaneous redox reaction into electrical energy. Oxidation at the anode, reduction at the cathode.' },
  { term: 'Rate law', urdu: 'شرح کا قانون', subjectId: 'chemistry', chapterTitle: 'Reaction Kinetics', definition: 'rate = k[A]ᵐ[B]ⁿ, found experimentally. m and n are orders determined from experiments, not from balancing the equation; k depends only on temperature.' },
  { term: 'Functional group', urdu: 'فعلی گروپ', subjectId: 'chemistry', chapterTitle: 'Organic Chemistry', definition: 'An atom or group of atoms responsible for the characteristic reactions of an organic compound (e.g. –OH alcohols, –COOH carboxylic acids, >C=O aldehydes/ketones).' },
  { term: 'Polymerization', urdu: 'پولیمرائزیشن', subjectId: 'chemistry', chapterTitle: 'Polymers', definition: 'Small monomer molecules join into a long-chain polymer. Poly(ethene) forms from ethene under high pressure with a catalyst — addition polymerization.' },
  { term: 'Allele', urdu: 'ایلیل', subjectId: 'biology', chapterTitle: 'Inheritance', definition: 'One of two or more alternative forms of a gene at the same locus, e.g. T (tall) and t (dwarf) for height in peas. Genotype is the allele pair; phenotype is the expressed trait.' },
  { term: 'Homeostasis', urdu: 'ہومیوسٹاسس', subjectId: 'biology', chapterTitle: 'Coordination', definition: 'Maintenance of a stable internal environment (temperature, glucose, water) by negative feedback — e.g. insulin lowers blood glucose, glucagon raises it.' },
  { term: 'Limit of a function', urdu: 'حد', subjectId: 'mathematics', chapterTitle: 'Limit and Continuity', definition: 'The value a function approaches as x approaches a point, written lim x→a f(x) = L. Limits underpin derivatives and continuity.' },
  { term: 'Trigonometric ratios', urdu: 'مثلثیاتی تناسب', subjectId: 'mathematics', chapterTitle: 'Trigonometric Ratios', definition: 'sinθ = opposite/hypotenuse, cosθ = adjacent/hypotenuse, tanθ = opposite/adjacent in a right-angled triangle; used for height-and-distance problems.' },
  { term: 'Loop (programming)', urdu: 'لوپ', subjectId: 'computer-science', chapterTitle: 'Python Programming', definition: 'A control structure repeating a block while a condition holds: for (known count), while (condition checked first), do-while (runs at least once). Infinite loops occur when the condition never becomes false.' },
  { term: 'Database key', urdu: 'ڈیٹا بیس کی', subjectId: 'computer-science', chapterTitle: 'Data Analysis', definition: 'A field (or set of fields) that uniquely identifies each record — the primary key. Foreign keys link tables in relational databases.' },
  { term: 'Operating system', urdu: 'آپریٹنگ سسٹم', subjectId: 'computer-science', chapterTitle: 'Operating Systems: Structure and Services', definition: 'System software that manages hardware, runs applications, handles files/memory/security — e.g. Windows, Linux, Android. It is the interface between user, applications and hardware.' },
  { term: 'Sampling', urdu: 'نمونہ سازی', subjectId: 'statistics', chapterTitle: 'Sampling Techniques', definition: 'Selecting a subset (sample) from a population to estimate population properties. Random sampling gives every item an equal chance and avoids bias.' },
  { term: 'Correlation', urdu: 'باہمی تعلق', subjectId: 'statistics', chapterTitle: 'Simple Linear Regression', definition: 'A measure of the strength and direction of linear association between two variables, r from −1 to +1. Correlation does not prove causation.' },
  { term: 'Hypothesis testing', urdu: 'مفروضے کی جانچ', subjectId: 'statistics', chapterTitle: 'Hypothesis Testing', definition: 'A formal check of a claim: assume the null hypothesis, compute a test statistic, and reject it if the evidence is stronger than the chosen significance level allows.' },
  { term: 'Resistors in series and parallel', urdu: 'ریزسٹرز', subjectId: 'physics', chapterTitle: 'Electricity', definition: 'Series: same current, resistances add (R = R₁ + R₂ + …). Parallel: same voltage, reciprocals add (1/R = 1/R₁ + 1/R₂ + …); equivalent resistance is smaller than the smallest branch.' },
  { term: 'Reflection and refraction', urdu: 'انعکاس و انکسار', subjectId: 'physics', chapterTitle: 'Light', definition: 'Reflection: light bounces off a surface (angle in = angle out). Refraction: light bends when entering a medium of different optical density because its speed changes (Snell’s law).' },
  { term: 'Chromosome', urdu: 'کروموسوم', subjectId: 'biology', chapterTitle: 'Molecular Biology', definition: 'A DNA molecule packaged with proteins carrying many genes. Humans have 46 chromosomes (23 pairs) in somatic cells; gametes have 23.' },
  { term: 'Digestion', urdu: 'ہضم', subjectId: 'biology', chapterTitle: 'Human Digestive System', definition: 'Mechanical and chemical breakdown of food into absorbable molecules. Enzymes in the mouth, stomach and small intestine hydrolyse starch, proteins and fats.' },
  { term: 'Vector', urdu: 'ویکٹر', subjectId: 'mathematics', chapterTitle: 'Vectors in Space', definition: 'A quantity with magnitude and direction, drawn as an arrow. Vectors add tip-to-tail; dot product gives magnitude × cos(angle), cross product gives a perpendicular vector.' },
  { term: 'Species', urdu: 'انواع', subjectId: 'biology', chapterTitle: 'Biodiversity', definition: 'A group of organisms that can interbreed to produce fertile offspring and are reproductively isolated from other such groups.' },
  { term: 'Carbohydrate', urdu: 'کاربوہائیڈریٹ', subjectId: 'biology', chapterTitle: 'Biomolecules', definition: 'An organic compound of carbon, hydrogen and oxygen (about 1:2:1) used for energy and structure, e.g. glucose and starch.' },
  { term: 'Pollination', urdu: 'پولینیشن', subjectId: 'biology', chapterTitle: 'Reproduction in Plants', definition: 'Transfer of pollen grains from the anther to the stigma of a flower of the same species, enabling fertilisation.' },
  { term: 'Isotope', urdu: 'آئسوٹوپ', subjectId: 'chemistry', chapterTitle: 'Atomic Structure', definition: 'Atoms of the same element with the same atomic number but different mass numbers, because the number of neutrons differs.', example: 'Carbon-12 and carbon-14 are isotopes of carbon.' },
  { term: 'Exothermic reaction', urdu: 'ایکسوتھرمک', subjectId: 'chemistry', chapterTitle: 'Energetics', definition: 'A reaction that releases heat to the surroundings; products have less energy than reactants and ΔH is negative.' },
  { term: 'Periodic trend', urdu: 'وقفہ وار رجحان', subjectId: 'chemistry', chapterTitle: 'Periodic Table and Periodicity', definition: 'A regular change in a property across a period or down a group, such as atomic radius decreasing across a period as nuclear charge rises.', example: 'Ionisation energy generally increases across a period.' },
  { term: 'Torque', urdu: 'ٹارک', subjectId: 'physics', chapterTitle: 'Turning Effects of Force', definition: 'The turning effect of a force about a pivot: torque = force × perpendicular distance from the pivot, unit N·m.', example: 'A 10 N force at 0.5 m from a hinge gives torque 5 N·m.' },
  { term: 'Electromagnet', urdu: 'برقی مقناطیس', subjectId: 'physics', chapterTitle: 'Magnetism', definition: 'A temporary magnet made by passing current through a coil on a soft-iron core; its strength can be controlled and switched off.', example: 'Electromagnets lift scrap iron in junkyards.' },
  { term: 'Irrational number', urdu: 'غیر ناطق عدد', subjectId: 'mathematics', chapterTitle: 'Real Numbers', definition: 'A real number that cannot be written as a simple fraction p/q, such as √2 and π; its decimal expansion never terminates or repeats.', example: '√2 ≈ 1.4142135… continues without pattern.' },
  { term: 'Function', urdu: 'فنکشن', subjectId: 'mathematics', chapterTitle: 'Sets and Functions', definition: 'A rule assigning to every input in the domain exactly one output in the range, written f(x).', example: 'f(x) = 2x + 1 maps 3 to 7.' },
  { term: 'Similar figures', urdu: 'مماثل اشکال', subjectId: 'mathematics', chapterTitle: 'Similar Figures', definition: 'Figures with the same shape: corresponding angles are equal and corresponding sides are in the same ratio.' },
  { term: 'Network topology', urdu: 'نیٹ ورک ٹوپولوجی', subjectId: 'computer-science', chapterTitle: 'Introduction to Computer Networks', definition: 'The physical or logical arrangement of nodes and links in a network, e.g. star, bus and ring topologies.' },
  { term: 'HTML tag', urdu: 'ایچ ٹی ایم ایل ٹیگ', subjectId: 'computer-science', chapterTitle: 'Web Development with HTML, CSS and JavaScript', definition: 'A keyword in angle brackets, e.g. <p>, that structures content on a web page; most tags come in opening/closing pairs.', example: '<p>Hello</p> displays a paragraph.' },
  { term: 'Alveolus', urdu: 'ہوائی تھیلی', subjectId: 'biology', chapterTitle: 'Human Respiratory System', definition: 'A tiny air sac at the end of a bronchiole with a thin, moist wall and dense capillary network where gas exchange occurs.', example: 'About 300 million alveoli give the lungs a huge surface area.' },
  { term: 'Double circulation', urdu: 'دوہری گردش', subjectId: 'biology', chapterTitle: 'Human Blood Circulatory System', definition: 'Blood passes through the heart twice in one complete circuit: once to the lungs (pulmonary) and once to the body (systemic).' },
  { term: 'Neuron', urdu: 'عصبی خلیہ', subjectId: 'biology', chapterTitle: 'Coordination', definition: 'A nerve cell transmitting electrical impulses: dendrites receive signals, the cell body processes them, and the axon carries them away.', example: 'Motor neurons carry signals from brain to muscles.' },
  { term: 'Electrolysis', urdu: 'برقی تحلیل', subjectId: 'chemistry', chapterTitle: 'Electrochemistry', definition: 'Decomposition of an electrolyte by direct electric current, causing ions to discharge at the electrodes.', example: 'Electrolysis of water gives hydrogen and oxygen gas.' },
  { term: 'Catalyst', urdu: 'کیٹالسٹ', subjectId: 'chemistry', chapterTitle: 'Reaction Kinetics', definition: 'A substance that speeds up a reaction by providing an alternative path of lower activation energy, without being consumed.', example: 'Iron speeds up ammonia manufacture in the Haber process.' },
  { term: 'Hydrocarbon', urdu: 'ہائیڈروکاربن', subjectId: 'chemistry', chapterTitle: 'Organic Chemistry', definition: 'A compound containing only carbon and hydrogen, such as methane, ethene and benzene.', example: 'Natural gas is mainly methane, a hydrocarbon.' },
  { term: 'Pitch', urdu: 'پچ', subjectId: 'physics', chapterTitle: 'Sound', definition: 'The characteristic of sound determined by frequency: higher frequency gives a higher pitch (a shrill sound).', example: 'A whistle has higher pitch than a drum beat.' },
  { term: 'Discriminant', urdu: 'ڈسکرمننٹ', subjectId: 'mathematics', chapterTitle: 'Quadratic Equations and Inequalities', definition: 'For ax² + bx + c = 0, the discriminant b² − 4ac decides the roots: positive gives two distinct real roots, zero gives equal roots, negative gives no real roots.' },
  { term: 'Resultant vector', urdu: 'حاصل ویکٹر', subjectId: 'mathematics', chapterTitle: 'Vectors in Plane', definition: 'The single vector that has the same effect as two or more vectors combined.', example: 'Two perpendicular 3 N and 4 N forces give a 5 N resultant.' },
  { term: 'Frequency polygon', urdu: 'فریکوینسی پولیگن', subjectId: 'mathematics', chapterTitle: 'Information Handling', definition: 'A graph formed by joining the midpoints of the tops of histogram rectangles with straight line segments.' },
  { term: 'Chatbot', urdu: 'چیٹ بوٹ', subjectId: 'computer-science', chapterTitle: 'Applications of AI', definition: 'A program that simulates conversation with users through text or voice, often using natural-language processing.', example: 'Support chatbots answer routine customer questions instantly.' },
  { term: 'Machine learning', urdu: 'مشین لرننگ', subjectId: 'computer-science', chapterTitle: 'Introduction to Artificial Intelligence (AI) and Machine Learning (ML)', definition: 'A branch of AI in which computers learn patterns from data instead of being explicitly programmed with fixed rules.', example: 'A spam filter learns from thousands of labelled emails.' },
  { term: 'Binomial nomenclature', urdu: 'بائنومیل نام', subjectId: 'biology', chapterTitle: 'Biodiversity and Classification', definition: 'The system of giving each species a two-part Latin name: genus first, then species, e.g. Homo sapiens.', example: 'The genus is always capitalised, the species epithet is not.' },
  { term: 'Virus', urdu: 'وائرس', subjectId: 'biology', chapterTitle: 'Bacteria and Viruses', definition: 'A non-cellular particle of nucleic acid inside a protein coat that reproduces only inside a living host cell.', example: 'Influenza virus hijacks respiratory cells to copy itself.' },
  { term: 'Transpiration', urdu: 'ٹرانسپائریشن', subjectId: 'biology', chapterTitle: 'Plant Physiology', definition: 'Loss of water vapour from the aerial parts of a plant, mainly through stomata in the leaves.', example: 'Transpiration pulls water up xylem vessels from roots to leaves.' },
  { term: 'Joint', urdu: 'جوڑ', subjectId: 'biology', chapterTitle: 'Human Skeletal and Muscular Systems', definition: 'A point where two or more bones meet and movement can occur, e.g. the hinge joint of the elbow.', example: 'The ball-and-socket joint of the shoulder allows wide movement.' },
  { term: 'Ionisation energy', urdu: 'آئنائزیشن توانائی', subjectId: 'chemistry', chapterTitle: 'Periodic Table and Periodic Properties', definition: 'The energy needed to remove one mole of electrons from one mole of gaseous atoms, forming positive ions.', example: 'Noble gases have very high ionisation energies.' },
  { term: 'Intermolecular forces', urdu: 'بین مالیکیولر قوتیں', subjectId: 'chemistry', chapterTitle: 'States and Phases of Matter', definition: 'Attractions between molecules (van der Waals forces and hydrogen bonds) that influence boiling points and states of matter.', example: 'Hydrogen bonding raises the boiling point of water.', },
  { term: 'Buffer solution', urdu: 'بفر محلول', subjectId: 'chemistry', chapterTitle: 'Acid-Base Chemistry', definition: 'A solution resisting pH change when small amounts of acid or alkali are added, e.g. ethanoic acid with sodium ethanoate.', example: 'Blood is buffered near pH 7.4.' },
  { term: 'Alkane', urdu: 'الکین', subjectId: 'chemistry', chapterTitle: 'Hydrocarbons', definition: 'A saturated hydrocarbon with only single bonds, general formula CnH2n+2, undergoing mainly substitution reactions.', example: 'Methane CH4 is the simplest alkane.' },
  { term: 'Significant figures', urdu: 'اہم ہندسے', subjectId: 'physics', chapterTitle: 'Measurements', definition: 'Digits in a measurement known reliably plus one estimated digit; they show the precision of the measurement.', example: '2.45 cm has three significant figures.' },
  { term: 'Angular velocity', urdu: 'زاویائی رفتار', subjectId: 'physics', chapterTitle: 'Circular and Rotational Motion', definition: 'Rate of change of angular displacement, ω = Δθ/Δt, measured in rad/s.', example: 'A wheel completing 2π rad in 1 s has ω = 2π rad/s.' },
  { term: 'Internal energy', urdu: 'اندرونی توانائی', subjectId: 'physics', chapterTitle: 'Heat and Thermodynamics', definition: 'The total kinetic and potential energy of the particles of a system; it changes with heat supplied and work done: ΔU = Q − W.', example: 'Heating a gas at constant volume raises its internal energy by Q.' },
  { term: 'Resonance', urdu: 'گونج', subjectId: 'physics', chapterTitle: 'Waves and Vibrations', definition: 'Vibration of maximum amplitude produced when a system is driven at its natural frequency.', example: 'Pushing a swing at its natural frequency builds amplitude.' },
  { term: 'Time dilation', urdu: 'وقت میں توسیع', subjectId: 'physics', chapterTitle: 'Special Theory of Relativity', definition: 'Moving clocks run slower relative to a stationary observer, a prediction of special relativity confirmed by experiments.', example: 'Muons created high in the atmosphere survive longer than expected.' },
  { term: 'Domain and range', urdu: 'ڈومین اور رینج', subjectId: 'mathematics', chapterTitle: 'Functions and Graphs', definition: 'The domain is the set of allowed inputs of a function; the range is the set of outputs those inputs produce.', example: 'For f(x) = √x, domain is x ≥ 0 and range is y ≥ 0.' },
  { term: 'Arithmetic progression', urdu: 'حسابی سلسلہ', subjectId: 'mathematics', chapterTitle: 'Sequences and Series', definition: 'A sequence where each term differs from the previous term by a constant common difference d.', example: '2, 5, 8, 11, … has d = 3.' },
  { term: 'Combination', urdu: 'کمبینیشن', subjectId: 'mathematics', chapterTitle: 'Permutations and Combinations', definition: 'A selection of objects where order does not matter: ⁿCᵣ = n! / (r!(n−r)!).', example: 'Choosing 2 students from 5: ⁵C₂ = 10 ways.' },
  { term: 'Determinant', urdu: 'ڈیٹرمننٹ', subjectId: 'mathematics', chapterTitle: 'Matrices and Determinants', definition: 'A number associated with a square matrix, equal to ad − bc for a 2×2 matrix; zero determinant means no inverse.', example: 'det [[2,1],[3,4]] = 8 − 3 = 5.' },
  { term: 'Pseudocode', urdu: 'سوڈو کوڈ', subjectId: 'computer-science', chapterTitle: 'Algorithms and Problem Solving', definition: 'An informal, language-like description of an algorithm’s steps, used to plan logic before coding in a real language.', example: 'SET total ← 0; REPEAT for each mark: ADD mark TO total.' },
  { term: 'Boolean algebra', urdu: 'بولین الجبرا', subjectId: 'computer-science', chapterTitle: 'Computational Structure', definition: 'Algebra of binary variables with logic operations AND, OR and NOT, used to design and simplify digital circuits.', example: 'A AND NOT B is true only when A is 1 and B is 0.' },
  { term: 'Data cleaning', urdu: 'ڈیٹا کی صفائی', subjectId: 'computer-science', chapterTitle: 'Data Analysis', definition: 'Checking data for errors, duplicates and missing values and correcting or removing them before analysis.', example: 'Replacing impossible ages (e.g. 250) before computing averages.' },
  { term: 'Population and sample', urdu: 'آبادی اور نمونہ', subjectId: 'statistics', chapterTitle: 'Introduction to Statistics', definition: 'The population is the complete set of observations of interest; a sample is the subset actually studied to draw conclusions about it.', example: 'All students in Punjab (population); 500 surveyed students (sample).' },
  { term: 'Index number', urdu: 'اشاریہ نمبر', subjectId: 'statistics', chapterTitle: 'Index Numbers', definition: 'A percentage measure showing how a quantity such as price has changed relative to a chosen base period (=100).', example: 'A price index of 125 means prices rose 25% since the base year.' },
  { term: 'Random variable', urdu: 'بے ترتیب متغیر', subjectId: 'statistics', chapterTitle: 'Random Variables', definition: 'A variable whose value is a numerical outcome of a random experiment, e.g. the number of heads when tossing coins.', example: 'Number of defective bulbs in a box of 10 is a random variable.' },
  { term: 'Cerebrum', urdu: 'سیریبرم', subjectId: 'biology', chapterTitle: 'Human Nervous System', definition: 'The largest part of the brain, divided into two hemispheres, responsible for conscious thought, memory and voluntary actions.', example: 'The cerebrum controls reading, reasoning and movement.' },
  { term: 'Hormone', urdu: 'ہارمون', subjectId: 'biology', chapterTitle: 'Human Endocrine System', definition: 'A chemical messenger secreted by an endocrine gland directly into the blood to coordinate body activities.', example: 'Insulin from the pancreas lowers blood glucose.' },
  { term: 'Ecosystem', urdu: 'ماحولیاتی نظام', subjectId: 'biology', chapterTitle: 'Ecology', definition: 'A biological community together with its physical environment, interacting as a system through energy flow and nutrient cycling.', example: 'A pond with its plants, animals, water and light is an ecosystem.' },
  { term: 'Antibiotic', urdu: 'اینٹی بایوٹک', subjectId: 'biology', chapterTitle: 'Pharmacology', definition: 'A medicine that kills or inhibits disease-causing bacteria without harming host cells.', example: 'Penicillin was the first widely used antibiotic.' },
  { term: 'Transition metal', urdu: 'منتقلی دھات', subjectId: 'chemistry', chapterTitle: 'Transition Metals', definition: 'A d-block element whose atoms or ions have an incompletely filled d subshell, giving coloured compounds and catalytic properties.', example: 'Iron and copper are transition metals.' },
  { term: 'Alcohol', urdu: 'الکحل', subjectId: 'chemistry', chapterTitle: 'Hydroxy Compounds', definition: 'An organic compound containing the hydroxyl (–OH) group attached to a carbon atom, e.g. ethanol.', example: 'Combustion of ethanol releases carbon dioxide and water.' },
  { term: 'Polymer', urdu: 'پولیمر', subjectId: 'chemistry', chapterTitle: 'Polymers', definition: 'A macromolecule built from many repeating monomer units joined together, e.g. poly(ethene) and nylon.', example: 'Polythene bags are polymers of ethene.' },
  { term: 'Time period', urdu: 'دورانیہ', subjectId: 'physics', chapterTitle: 'Simple Harmonic Motion', definition: 'The time taken for one complete oscillation, T = 1/f, measured in seconds.', example: 'A pendulum with T = 2 s beats seconds accurately.' },
  { term: 'RMS value', urdu: 'آر ایم ایس قدر', subjectId: 'physics', chapterTitle: 'Alternating Current', definition: 'The root-mean-square value of an alternating quantity: the steady DC value producing the same heating effect.', example: 'Mains 220 V is an rms value; its peak is about 311 V.' },
  { term: 'Ultrasound', urdu: 'الٹراساؤنڈ', subjectId: 'physics', chapterTitle: 'Medical Physics', definition: 'Sound waves of frequency above 20 kHz, used in medical imaging because they reflect from tissue boundaries.', example: 'Obstetric scans image a foetus with ultrasound.' },
  { term: 'Differential equation', urdu: 'تفریقی مساوات', subjectId: 'mathematics', chapterTitle: 'Differential Equations', definition: 'An equation involving a function and its derivatives, expressing a relationship between them.', example: 'dy/dx = 2x is a differential equation.' },
  { term: 'Eccentricity', urdu: 'ایکسینٹریسٹی', subjectId: 'mathematics', chapterTitle: 'Conics', definition: 'For a conic, the constant ratio of distances from a point on the curve to a focus and to a directrix; e < 1 ellipse, e = 1 parabola, e > 1 hyperbola.', example: 'A circle has eccentricity 0.' },
  { term: 'Slope', urdu: 'ڈھلان', subjectId: 'mathematics', chapterTitle: 'Analytical Geometry', definition: 'The gradient of a straight line: rise divided by run, measuring how steep the line is.', example: 'Through (0,1) and (2,5): slope = (5−1)/(2−0) = 2.' },
  { term: 'Protocol', urdu: 'پروٹوکول', subjectId: 'computer-science', chapterTitle: 'Computer Networks', definition: 'An agreed set of rules governing communication between devices in a network, e.g. TCP/IP and HTTP.', example: 'HTTP rules let a browser request a web page.' },
  { term: 'Cybersecurity', urdu: 'سائبر سیکیورٹی', subjectId: 'computer-science', chapterTitle: 'Cybersecurity and Safe Digital Collaboration', definition: 'The practice of protecting systems, networks and data from digital attacks, theft and damage.', example: 'Strong passwords and updates are basic cybersecurity habits.' },
  { term: 'Confidence interval', urdu: 'اعتماد کا وقفہ', subjectId: 'statistics', chapterTitle: 'Estimation', definition: 'A range of values computed from a sample that is likely to contain the true population parameter.', example: '95% CI (50.0, 54.0) means the true mean likely lies in that range.' },
  { term: 'Time series', urdu: 'ٹائم سیریز', subjectId: 'statistics', chapterTitle: 'Analysis of Time Series', definition: 'Data collected over successive, equally spaced time periods, analysed for trend, seasonal and cyclical variation.', example: 'Monthly rainfall for five years forms a time series.' },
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
  const defsByChapter = new Map<string, Definition[]>();
  for (const d of allDefinitions(db)) {
    const k = `${d.subjectId}::${d.chapterTitle}`;
    const arr = defsByChapter.get(k) ?? [];
    arr.push(d);
    defsByChapter.set(k, arr);
  }
  const out: TopicGuide[] = [];
  for (const ch of db.chapters) {
    const tb = tbMap.get(ch.textbookId);
    if (!tb) continue;
    const chapDefs = defsByChapter.get(`${tb.subjectId}::${ch.title}`) ?? [];
    const chapFormulas = FORMULAS[tb.subjectId] ?? [];
    for (const [tj, topic] of ch.topics.entries()) {
      const t = topic.title.toLowerCase();
      const topicDefs = chapDefs.filter((d) => {
        const term = d.term.toLowerCase();
        return t.includes(term) || term.split(/[^a-z0-9]+/).some((w) => w.length > 4 && t.includes(w));
      });
      const teachDefs = (topicDefs.length ? topicDefs : chapDefs).slice(0, 2);
      const termFormulas = chapFormulas.filter((f) => t.includes(f.term.toLowerCase()));
      const chapterFormula = !termFormulas.length && tj === 0 ? chapFormulas.find((f) => f.chapter === ch.title) : undefined;
      const formulaHits = termFormulas.length ? termFormulas : chapterFormula ? [chapterFormula] : [];
      const parts: string[] = [
        `“${topic.title}” — Chapter ${ch.number} (${ch.title}), ${subjectName(tb.subjectId)}, Class ${tb.classLevel}.`,
      ];
      if (teachDefs.length) {
        const d0 = teachDefs[0];
        parts.push(`Key concept — ${d0.term}: ${d0.definition}${d0.example ? ` Example: ${d0.example}` : ''}`);
      }
      if (formulaHits.length) {
        const f = formulaHits[0];
        parts.push(`Key formula — ${f.term}: ${f.statement}${f.problem ? ` Worked example: ${f.problem} → ${f.problemAnswer ?? ''}` : ''}`);
      }
      if (teachDefs.length && chapDefs.length > teachDefs.length) {
        parts.push(`Also in this chapter: ${chapDefs.filter((d) => !teachDefs.includes(d)).map((d) => d.term).join(', ')}.`);
      }
      parts.push(`You should be able to: ${topic.outcomes.join(' ')}`);
      parts.push(SCAFFOLD[tb.subjectId]);
      parts.push(`Study plan: work through the chapter notes in Learn, then attempt its practice questions (guide time ≈ ${topic.minutes} minutes for this topic).`);
      out.push({ term: topic.title, session: tb.session, subjectId: tb.subjectId, classLevel: tb.classLevel, chapterTitle: ch.title, body: parts.join(' '), outcomes: topic.outcomes });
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
