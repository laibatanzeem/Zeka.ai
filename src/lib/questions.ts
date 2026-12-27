/* Question bank seed (PRD §8.1). Each item is tagged to board/class/subject/chapter/topic
   with answer, explanation, difficulty, marks and a concept rubric for typed evaluation (§5.5). */
import type { Question, QuestionType, SubjectId } from './types';

type Raw = {
  c: number; s: SubjectId; ch: string; t: string; q: string;
  opts?: string[]; a: string; e: string; d?: Question['difficulty']; m?: number; r?: string[];
  type?: QuestionType;
};

const RAW: Raw[] = [
  // Physics 9
  { c: 9, s: 'physics', ch: 'Dynamics', t: "Newton's laws", q: 'A 2 kg object accelerates at 5 m/s². The net force on it is:', opts: ['2.5 N', '10 N', '7 N', '25 N'], a: '10 N', e: 'F = ma = 2 × 5 = 10 N (Newton’s second law).', r: ['F=ma', 'force equals mass times acceleration', '10 N'] },
  { c: 9, s: 'physics', ch: 'Kinematics', t: 'Speed and velocity', q: 'A car travels 150 km in 2.5 hours. Its average speed is:', opts: ['37.5 km/h', '60 km/h', '75 km/h', '150 km/h'], a: '60 km/h', e: 'Average speed = distance/time = 150/2.5 = 60 km/h.', d: 'medium', r: ['distance divided by time', '60'] },
  { c: 9, s: 'physics', ch: 'Work, Energy and Power', t: 'Kinetic and potential energy', q: 'The kinetic energy of a 2 kg body moving at 3 m/s is:', opts: ['3 J', '6 J', '9 J', '12 J'], a: '9 J', e: 'Ek = ½mv² = ½ × 2 × 9 = 9 J.' },
  { c: 9, s: 'physics', ch: 'Dynamics', t: 'Momentum', q: 'Momentum of a 1.5 kg ball moving at 4 m/s is:', opts: ['1.5 kg·m/s', '6 kg·m/s', '2.67 kg·m/s', '5.5 kg·m/s'], a: '6 kg·m/s', e: 'p = mv = 1.5 × 4 = 6 kg·m/s.' },
  { c: 9, s: 'physics', ch: 'Kinematics', t: 'Acceleration', q: 'Define acceleration and write its SI unit.', a: 'Acceleration is the rate of change of velocity, a = (v−u)/t, measured in m/s².', e: 'Acceleration has both magnitude and direction when velocity changes.', type: 'short', m: 2, r: ['rate of change of velocity', 'm/s²', 'change in velocity per unit time'] },
  // Physics 10/11/12
  { c: 10, s: 'physics', ch: 'Electricity', t: "Ohm's law", q: 'A 12 Ω resistor has 2 A current through it. The potential difference across it is:', opts: ['6 V', '14 V', '24 V', '10 V'], a: '24 V', e: 'V = IR = 2 × 12 = 24 V.' },
  { c: 11, s: 'physics', ch: 'Force and Motion', t: "Newton's laws of motion", q: 'Which law defines force quantitatively?', opts: ["Newton's first law", "Newton's second law", "Newton's third law", 'Law of gravitation'], a: "Newton's second law", e: 'F = ma defines force in terms of mass and acceleration.' },
  { c: 11, s: 'physics', ch: 'Work, Energy and Power', t: 'Conservation of mechanical energy', q: 'A 0.5 kg ball falls from 20 m (g = 10 m/s²). Its potential energy at the top is:', opts: ['100 J', '200 J', '50 J', '10 J'], a: '100 J', e: 'Ep = mgh = 0.5 × 10 × 20 = 100 J.' },
  { c: 12, s: 'physics', ch: 'Electrostatics', t: 'Capacitance', q: 'A capacitor stores charge Q = CV. If both V and C double, Q becomes:', opts: ['2Q', '4Q', 'Q/2', 'Q/4'], a: '4Q', e: 'Q scales with both C and V, so 2 × 2 = 4 times.', d: 'medium' },
  { c: 10, s: 'physics', ch: 'Electromagnetic Induction and Electromagnetic Waves', t: 'Faraday’s law', q: 'State Faraday’s law of electromagnetic induction.', a: 'The induced EMF in a coil equals the rate of change of magnetic flux through it: ε = −N ΔΦ/Δt.', e: 'Lenz’s law adds that the induced EMF opposes the change producing it.', type: 'short', m: 3, r: ['rate of change of flux', 'induced emf', 'opposes'] },
  // Chemistry
  { c: 9, s: 'chemistry', ch: 'Stoichiometry', t: 'Mole concept', q: 'The relative atomic mass of oxygen is 16. Number of atoms in 32 g of O₂ is:', opts: ['6.022×10²³', '2 × 6.022×10²³', '6.022×10²²', '1'], a: '2 × 6.022×10²³', e: '32 g O₂ = 1 mole of molecules → 2 moles of atoms = 2 × Avogadro’s number.', d: 'hard', r: ['one mole', 'Avogadro', 'two moles of atoms'] },
  { c: 11, s: 'chemistry', ch: 'Chemical Bonding', t: 'VSEPR theory', q: 'The shape of a methane (CH₄) molecule is:', opts: ['Linear', 'Trigonal planar', 'Tetrahedral', 'Bent'], a: 'Tetrahedral', e: 'Four bonding pairs repel to tetrahedral vertices (~109.5°).' },
  { c: 11, s: 'chemistry', ch: 'Chemical Equilibrium', t: 'Le Chatelier’s principle', q: 'For N₂ + 3H₂ ⇌ 2NH₃ (exothermic), increasing pressure shifts equilibrium:', opts: ['To the left', 'To the right', 'No effect', 'Backwards only'], a: 'To the right', e: 'Right side has fewer moles (2 < 4), so higher pressure favours products.' },
  { c: 10, s: 'chemistry', ch: 'Salts', t: 'pH scale', q: 'A solution with pH 3 is:', opts: ['Strongly basic', 'Weakly basic', 'Neutral', 'Acidic'], a: 'Acidic', e: 'pH < 7 is acidic; pH 3 means [H⁺] = 10⁻³ mol/dm³.' },
  { c: 9, s: 'chemistry', ch: 'Chemical Bonding', t: 'Covalent bonding', q: 'Which substance contains covalent bonds?', opts: ['NaCl', 'MgO', 'CH₄', 'CaCl₂'], a: 'CH₄', e: 'Methane shares electron pairs between C and H; the others are ionic.' },
  { c: 12, s: 'chemistry', ch: 'Hydroxy Compounds', t: 'Preparation', q: 'Ethanol can be prepared from ethene by:', opts: ['Hydrogenation', 'Hydration (steam, acid catalyst)', 'Oxidation only', 'Polymerization'], a: 'Hydration (steam, acid catalyst)', e: 'C₂H₄ + H₂O → C₂H₅OH under phosphoric acid/heat.' },
  { c: 11, s: 'chemistry', ch: 'Chemical Energetics', t: 'Hess’s law', q: 'Explain Hess’s law and why enthalpy is a state function.', a: 'The total enthalpy change of a reaction is independent of the route, because enthalpy depends only on initial and final states, not the path taken.', e: 'This lets us calculate reaction enthalpies from steps we can measure.', type: 'short', m: 3, r: ['independent of path', 'initial and final states', 'state function'] },
  // Biology
  { c: 9, s: 'biology', ch: 'The Cell', t: 'Cell structure and organelles', q: 'Which organelle is known as the powerhouse of the cell?', opts: ['Nucleus', 'Ribosome', 'Mitochondrion', 'Golgi body'], a: 'Mitochondrion', e: 'Mitochondria produce ATP by cellular respiration.' },
  { c: 9, s: 'biology', ch: 'Enzymes', t: 'Factors affecting enzyme activity', q: 'Enzymes work best at:', opts: ['Any temperature', 'An optimum temperature and pH', '0 °C always', 'Only in acid'], a: 'An optimum temperature and pH', e: 'Denaturation at extremes changes enzyme shape and active site.' },
  { c: 11, s: 'biology', ch: 'Cells and Subcellular Organelles', t: 'Meiosis', q: 'Meiosis produces daughter cells that are:', opts: ['Genetically identical, diploid', 'Genetically different, haploid', 'Identical, haploid', 'Different, diploid'], a: 'Genetically different, haploid', e: 'Crossing over and independent assortment create variation; chromosome number halves.' },
  { c: 12, s: 'biology', ch: 'Chromosomes and DNA', t: 'Protein synthesis', q: 'In translation, the sequence of amino acids is determined by:', opts: ['DNA directly', 'mRNA codons', 'tRNA anticodons only', 'Ribosomal RNA shape'], a: 'mRNA codons', e: 'Each 3-base mRNA codon specifies one amino acid at the ribosome.' },
  { c: 9, s: 'biology', ch: 'Cell Cycle', t: 'Mitosis and meiosis', q: 'Write two differences between mitosis and meiosis.', a: 'Mitosis: 2 identical diploid cells, for growth/repair, one division. Meiosis: 4 genetically different haploid cells, for gametes, two divisions.', e: 'Meiosis maintains chromosome number across generations.', type: 'short', m: 3, r: ['identical', 'haploid', 'genetically different', 'growth', 'gametes'] },
  { c: 9, s: 'biology', ch: 'Biomolecules', t: 'Carbohydrates', q: 'The monomer of starch is:', opts: ['Glucose', 'Fructose', 'Amino acid', 'Fatty acid'], a: 'Glucose', e: 'Starch is a polymer of α-glucose units.' },
  // Mathematics
  { c: 9, s: 'mathematics', ch: 'Factorization and Algebraic Manipulation', t: 'Factorization', q: 'Solutions of x² − 5x + 6 = 0 are:', opts: ['x = 2, 3', 'x = −2, −3', 'x = 1, 6', 'x = −1, −6'], a: 'x = 2, 3', e: 'Factorise: (x−2)(x−3) = 0.' },
  { c: 10, s: 'mathematics', ch: 'Quadratic Equations and Inequalities', t: 'Discriminant', q: 'For 2x² + 3x + 1 = 0, the discriminant is:', opts: ['1', '17', '−1', '7'], a: '1', e: 'b² − 4ac = 9 − 8 = 1 → distinct real roots.' },
  { c: 12, s: 'mathematics', ch: 'Further Differentiation', t: 'Rules of differentiation', q: 'If y = x⁴ − 3x² + 2x, then dy/dx equals:', opts: ['4x³ − 6x + 2', 'x⁴ − 3x + 2', '4x³ − 3x² + 2', '12x² − 6x + 2'], a: '4x³ − 6x + 2', e: 'Power rule term-by-term: 4x³ − 6x + 2.' },
  { c: 12, s: 'mathematics', ch: 'Integration', t: 'Indefinite integrals', q: '∫(3x² + 2x) dx equals:', opts: ['x³ + x² + C', '6x + 2 + C', '3x³ + x² + C', 'x² + 2 + C'], a: 'x³ + x² + C', e: 'Integrate term by term and add constant C.' },
  { c: 11, s: 'mathematics', ch: 'Permutations and Combinations', t: 'Counting principles', q: 'How many 3-letter codes can be formed from 5 distinct letters without repetition?', opts: ['60', '125', '20', '15'], a: '60', e: 'P(5,3) = 5×4×3 = 60.' , d: 'medium'},
  { c: 10, s: 'mathematics', ch: 'Trigonometry', t: 'Fundamental identities', q: 'Prove that sin²θ + cos²θ = 1.', a: 'From a right triangle, sinθ = opp/hyp and cosθ = adj/hyp. By Pythagoras opp² + adj² = hyp²; dividing by hyp² gives sin²θ + cos²θ = 1.', e: 'This identity follows directly from Pythagoras’ theorem.', type: 'long', m: 4, r: ['Pythagoras', 'opp', 'hypotenuse', 'dividing'] },
  // Computer Science
  { c: 9, s: 'computer-science', ch: 'Introduction to Computational Systems', t: 'Number systems and binary representation', q: 'Decimal 13 in binary is:', opts: ['1101', '1011', '1110', '1001'], a: '1101', e: '13 = 8 + 4 + 1 → 1101₂.' },
  { c: 11, s: 'computer-science', ch: 'Python Programming', t: 'Functions and procedures', q: 'What is the output of: print(7 % 3) in Python?', opts: ['2', '1', '2.33', 'Error'], a: '1', e: '% is remainder: 7 = 2×3 + 1, remainder 1.' },
  { c: 10, s: 'computer-science', ch: 'Control Structures in Python', t: 'Control structures', q: 'A loop that checks its condition before each iteration is a:', opts: ['for loop', 'while loop', 'do-while loop only', 'selection statement'], a: 'while loop', e: 'While loops test the condition at the top; the body may run zero times.' },
  { c: 12, s: 'computer-science', ch: 'Computational Thinking and Algorithms', t: 'Searching and sorting', q: 'Binary search requires the data to be:', opts: ['Unsorted', 'Sorted', 'Numeric only', 'In a queue'], a: 'Sorted', e: 'Binary search repeatedly halves a sorted range.' },
  // Statistics
  { c: 11, s: 'statistics', ch: 'Measures of Location', t: 'Mean, median and mode', q: 'Mean of 4, 8, 15, 16, 7 is:', opts: ['8', '10', '12', '15'], a: '10', e: 'Sum = 50; 50/5 = 10.' },
  { c: 11, s: 'statistics', ch: 'Probability', t: 'Basic probability', q: 'A fair die is rolled. Probability of an even number is:', opts: ['1/6', '1/3', '1/2', '2/3'], a: '1/2', e: 'Favourable {2,4,6} out of 6 equally likely outcomes.' },
  { c: 12, s: 'statistics', ch: 'Normal Distribution', t: 'Normal distribution', q: 'In a normal distribution, about what percentage of data lies within ±1 standard deviation of the mean?', opts: ['50%', '68%', '95%', '99.7%'], a: '68%', e: 'Empirical rule: ~68% within 1σ, ~95% within 2σ, ~99.7% within 3σ.' },
  { c: 9, s: 'statistics', ch: 'Introduction to Statistics', t: 'Population and sample', q: 'Define population and sample in statistics.', a: 'Population is the entire set of items of interest; a sample is a subset selected from the population to represent it.', e: 'Good sampling lets us infer population properties from a sample.', type: 'short', m: 2, r: ['entire set', 'subset', 'represent'] },
  // Cross-cutting numerical / conceptual
  { c: 11, s: 'physics', ch: 'Circular and Rotational Motion', t: 'Centripetal force', q: 'A 0.2 kg stone on a 1 m string is whirled at 4 m/s. Centripetal force is:', opts: ['0.8 N', '3.2 N', '8 N', '16 N'], a: '3.2 N', e: 'Fc = mv²/r = 0.2 × 16 / 1 = 3.2 N.', type: 'numerical' },
  { c: 9, s: 'chemistry', ch: 'States of Matter and Phase Changes', t: 'Intermolecular forces', q: 'Explain why ice floats on water, in terms of hydrogen bonding.', a: 'In ice, hydrogen bonding forms an open cage-like lattice with empty spaces, making ice less dense than liquid water, so it floats.', e: 'Most substances contract on freezing; water is unusual.', type: 'conceptual', m: 3, r: ['hydrogen bonding', 'open lattice', 'less dense', 'floats'] },
  { c: 10, s: 'biology', ch: 'Coordination', t: 'Hormonal control', q: 'Which hormone lowers blood glucose, and which organ secretes it?', a: 'Insulin, secreted by β-cells of the islets of Langerhans in the pancreas.', e: 'Glucagon raises glucose; insulin lowers it — antagonistic control.', type: 'short', m: 2, r: ['insulin', 'pancreas'] },
  { c: 12, s: 'chemistry', ch: 'Carbonyl Compounds and Carboxylic Acids', t: 'Acidity', q: 'Ethanoic acid reacts with sodium carbonate. State the observations.', a: 'Effervescence (CO₂ bubbles) occurs; the CO₂ turns limewater milky. Sodium ethanoate and water also form.', e: '2CH₃COOH + Na₂CO₃ → 2CH₃COONa + H₂O + CO₂↑.', type: 'long', m: 4, r: ['effervescence', 'carbon dioxide', 'limewater', 'milky'] },
  // Class 9 — new SNC (PCTB) book chapters, added Dec 2026
  { c: 9, s: 'biology', ch: 'Bioenergetics', t: 'ATP', q: 'The immediate energy currency of the cell is:', opts: ['Adenosine triphosphate (ATP)', 'Glucose', 'DNA', 'Oxygen'], a: 'Adenosine triphosphate (ATP)', e: 'ATP releases energy when its terminal phosphate bond is broken, coupling energy to cell work.' },
  { c: 9, s: 'biology', ch: 'The Science of Biology', t: 'The scientific method', q: 'List the main steps of the scientific method used in biology.', a: 'Observation and question, hypothesis, experiment/design, data analysis, conclusion, and theory formation.', e: 'The biological method tests explanations against evidence.', type: 'short', m: 3, r: ['observation', 'hypothesis', 'experiment', 'data analysis', 'conclusion'] },
  { c: 9, s: 'chemistry', ch: 'Atomic Structure', t: 'Sub-atomic particles', q: 'Which particles are found in the nucleus of an atom?', opts: ['Protons and neutrons', 'Electrons only', 'Protons and electrons', 'Neutrons only'], a: 'Protons and neutrons', e: 'The nucleus contains protons and neutrons; electrons occupy shells/orbitals around it.' },
  { c: 9, s: 'physics', ch: 'Turning Effects of Force', t: 'Torque', q: 'A 10 N force acts perpendicular to a spanner at 0.5 m from the nut. The torque is:', opts: ['2 N·m', '5 N·m', '10 N·m', '20 N·m'], a: '5 N·m', e: 'Torque = force × perpendicular distance = 10 × 0.5 = 5 N·m.' },
  { c: 9, s: 'mathematics', ch: 'Real Numbers', t: 'Rational and irrational numbers', q: 'Which of the following is an irrational number?', opts: ['√2', '0.25', '22/7', '−5'], a: '√2', e: '√2 cannot be expressed as a ratio of integers; 22/7 is rational (an approximation of π).' },
  { c: 9, s: 'computer-science', ch: 'Computational Thinking', t: 'Decomposition', q: 'Breaking a problem into smaller, manageable parts is called:', opts: ['Debugging', 'Decomposition', 'Binary conversion', 'Abstraction only'], a: 'Decomposition', e: 'Decomposition splits a complex problem into sub-problems that are easier to solve.' },
  // Class 10 — new SNC (PCTB) book chapters, added Dec 2026
  { c: 10, s: 'biology', ch: 'Human Digestive System', t: 'Absorption in the small intestine', q: 'The finger-like projections that increase the surface area for absorption in the small intestine are:', opts: ['Villi', 'Alveoli', 'Nephrons', 'Choroid villi only'], a: 'Villi', e: 'Villi greatly increase the absorptive surface of the small intestine.' },
  { c: 10, s: 'biology', ch: 'Diseases and Immunity', t: 'Antibodies', q: 'Antibodies are produced by:', opts: ['B-lymphocytes (plasma cells)', 'Red blood cells', 'Platelets', 'Bone cells'], a: 'B-lymphocytes (plasma cells)', e: 'Plasma cells (activated B-lymphocytes) secrete antibodies against antigens.' },
  { c: 10, s: 'physics', ch: 'Light', t: 'Reflection of light', q: 'According to the laws of reflection, the angle of reflection is:', opts: ['Equal to the angle of incidence', 'Double the angle of incidence', 'Half the angle of incidence', 'Zero'], a: 'Equal to the angle of incidence', e: 'The angle of reflection equals the angle of incidence, both measured from the normal.' },
  { c: 10, s: 'mathematics', ch: 'Complex Numbers', t: 'Imaginary unit', q: 'The value of i² is:', opts: ['−1', '1', '0', 'i'], a: '−1', e: 'By definition i = √−1, so i² = −1.' },
  { c: 10, s: 'chemistry', ch: 'Water', t: 'Hard water', q: 'Temporary hardness of water is caused by dissolved:', opts: ['Calcium and magnesium bicarbonates', 'Sodium chloride', 'Calcium sulphate only', 'Carbon dioxide gas'], a: 'Calcium and magnesium bicarbonates', e: 'Boiling removes temporary hardness by decomposing bicarbonates.' },
  { c: 10, s: 'computer-science', ch: 'Introduction to Python Programming', t: 'Python comments', q: 'In Python, a single-line comment starts with:', opts: ['#', '//', '<!--', '**'], a: '#', e: 'Python uses # for comments; // is not a comment in Python.' },
  // Class 11 — new SNC (PCTB) book chapters, added Dec 2026
  { c: 11, s: 'biology', ch: 'Human Circulatory System', t: 'Double circulation', q: 'In double circulation, blood passes through the heart:', opts: ['Once per cycle to the body', 'Twice — once to the lungs and once to the body', 'Only to the lungs', 'Three times'], a: 'Twice — once to the lungs and once to the body', e: 'Pulmonary and systemic circuits both pass through the heart, completing double circulation.' },
  { c: 11, s: 'chemistry', ch: 'Chemical Energetics', t: 'Exothermic reactions', q: 'In an exothermic reaction, the temperature of the surroundings:', opts: ['Falls', 'Rises', 'Stays the same', 'Becomes zero'], a: 'Rises', e: 'Energy is released to the surroundings as heat, so their temperature rises; ΔH is negative.' },
  { c: 11, s: 'physics', ch: 'Work, Energy and Power', t: 'Power', q: 'A motor does 5,000 J of work in 10 s. Its power is:', opts: ['5 W', '50 W', '500 W', '5,000 W'], a: '500 W', e: 'P = W/t = 5000/10 = 500 W.' },
  { c: 11, s: 'mathematics', ch: 'Differentiation', t: 'Power rule', q: 'The derivative of x³ with respect to x is:', opts: ['x²', '3x²', '3x', 'x³/3'], a: '3x²', e: 'By the power rule, d/dx(xⁿ) = nxⁿ⁻¹, so d/dx(x³) = 3x².' },
  { c: 11, s: 'computer-science', ch: 'Python Programming', t: 'Lists', q: 'In Python, the expression [1, 2, 3] creates:', opts: ['A tuple', 'A list', 'A dictionary', 'A set'], a: 'A list', e: 'Square brackets create a mutable list in Python.' },
  { c: 11, s: 'statistics', ch: 'Measures of Dispersion', t: 'Range', q: 'The range of 3, 7, 10, 15 is:', opts: ['18', '15', '12', '7'], a: '12', e: 'Range = maximum − minimum = 15 − 3 = 12.' },
  // Class 12 — new SNC (PCTB) book chapters, added Dec 2026
  { c: 12, s: 'biology', ch: 'Human Nervous System', t: 'Structure of the brain', q: 'The largest part of the human brain is the:', opts: ['Medulla', 'Cerebrum', 'Cerebellum', 'Hypothalamus'], a: 'Cerebrum', e: 'The cerebrum is the largest portion of the brain, responsible for conscious thought and voluntary action.' },
  { c: 12, s: 'chemistry', ch: 'Group 2 Elements', t: 'Thermal stability of carbonates', q: 'Which Group 2 carbonate decomposes most easily on heating?', opts: ['CaCO₃', 'SrCO₃', 'BaCO₃', 'MgCO₃'], a: 'MgCO₃', e: 'Thermal stability of Group 2 carbonates increases down the group, so MgCO₃ decomposes most easily.' },
  { c: 12, s: 'physics', ch: 'Alternating Current', t: 'RMS values', q: 'An AC supply has a peak voltage of 311 V. Its rms voltage is approximately:', opts: ['311 V', '220 V', '110 V', '440 V'], a: '220 V', e: 'Vrms = Vpeak/√2 ≈ 311/1.414 ≈ 220 V.' },
  { c: 12, s: 'mathematics', ch: 'Integration', t: 'Standard integrals', q: '∫ dx/x equals:', opts: ['ln|x| + C', '1/x² + C', 'x²/2 + C', '−1/x² + C'], a: 'ln|x| + C', e: 'The integral of 1/x is the natural logarithm of |x|, plus the constant C.' },
  { c: 12, s: 'computer-science', ch: 'Object-Oriented Programming using Python', t: 'Classes', q: 'Which Python keyword is used to define a class?', opts: ['def', 'class', 'object', 'new'], a: 'class', e: 'Classes in Python are defined with the class keyword, followed by the class name.' },
  { c: 12, s: 'statistics', ch: 'Hypothesis Testing', t: 'Null hypothesis', q: 'The null hypothesis (H₀) is:', opts: ['The claim we hope to prove', 'The assumption of no effect/difference that is tested', 'The result after the test', 'Always false'], a: 'The assumption of no effect/difference that is tested', e: 'H₀ states no effect or no difference; data are judged against it at a chosen significance level.' },
];

let seq = 0;
export function buildQuestions(chapters: { id: string; textbookId: string }[], chapterLookup: Map<string, { classLevel: number; subjectId: SubjectId; title: string; textbookId: string }>): Question[] {
  void chapters;
  return RAW.map((r) => {
    seq += 1;
    const type: QuestionType = r.type ?? (r.opts ? 'mcq' : 'short');
    return {
      id: `q${seq}`,
      boardId: 'punjab',
      classLevel: r.c,
      subjectId: r.s,
      chapterId: '',
      chapterTitle: r.ch,
      topicTitle: r.t,
      type,
      text: r.q,
      options: r.opts,
      answer: r.a,
      explanation: r.e,
      difficulty: r.d ?? (type === 'long' ? 'hard' : type === 'mcq' ? 'easy' : 'medium'),
      marks: r.m ?? (type === 'mcq' ? 1 : r.m ?? 2),
      rubric: r.r ?? [r.a],
    };
  }).map((q) => {
    // attach the seeded chapter id when it matches class/subject/chapter title
    for (const [, v] of chapterLookup) {
      if (v.classLevel === q.classLevel && v.subjectId === q.subjectId && v.title === q.chapterTitle) {
        // find id
      }
    }
    return q;
  });
}

export function attachChapterIds(questions: Question[], chapterIds: { id: string; textbookId: string; title: string }[], textbooks: { id: string; classLevel: number; subjectId: SubjectId }[]): Question[] {
  const tbMap = new Map(textbooks.map((t) => [t.id, t]));
  return questions.map((q) => {
    const hit = chapterIds.find((ch) => {
      const tb = tbMap.get(ch.textbookId);
      return tb && tb.classLevel === q.classLevel && tb.subjectId === q.subjectId && ch.title === q.chapterTitle;
    });
    return hit ? { ...q, chapterId: hit.id } : q;
  });
}

export const QUESTION_TYPES: { id: QuestionType; label: string }[] = [
  { id: 'mcq', label: 'MCQ' },
  { id: 'short', label: 'Short question' },
  { id: 'long', label: 'Long question' },
  { id: 'numerical', label: 'Numerical' },
  { id: 'conceptual', label: 'Conceptual' },
];
