/* Seed curriculum — PRD §3: Country → Board → Level → Class → Subject → Textbook → Chapter → Topic.
   Content is illustrative seed material organised to the Punjab Board structure;
   replace/extend via Admin → Curriculum (content is data, never hard-coded in screens, PRD §18). */
import type { Board, Chapter, Definition, Subject, SubjectId, Textbook, Topic } from './types';

export const BOARDS: Board[] = [
  { id: 'punjab', country: 'Pakistan', name: 'Punjab Board (BISE)', level: 'Secondary & Higher Secondary' },
  { id: 'federal', country: 'Pakistan', name: 'Federal Board (FBISE)', level: 'Secondary & Higher Secondary' },
  { id: 'sindh', country: 'Pakistan', name: 'Sindh Board', level: 'Secondary & Higher Secondary' },
  { id: 'kpk', country: 'Pakistan', name: 'KPK Board', level: 'Secondary & Higher Secondary' },
];

export const SUBJECTS: Subject[] = [
  { id: 'biology', name: 'Biology', icon: 'leaf', hue: '#16a34a', blurb: 'Living systems, cells, genetics & ecosystems' },
  { id: 'mathematics', name: 'Mathematics', icon: 'sigma', hue: '#4169F5', blurb: 'Algebra, calculus, trigonometry & proof' },
  { id: 'physics', name: 'Physics', icon: 'atom', hue: '#7657E8', blurb: 'Motion, forces, energy, waves & modern physics' },
  { id: 'chemistry', name: 'Chemistry', icon: 'flask', hue: '#db2777', blurb: 'Atoms, bonding, organic chemistry & reactions' },
  { id: 'computer-science', name: 'Computer Science', icon: 'code', hue: '#0891b2', blurb: 'Programming, data, systems & algorithms' },
  { id: 'statistics', name: 'Statistics', icon: 'chart', hue: '#d97706', blurb: 'Data, probability & inference' },
];

export const CLASSES = [9, 10, 11, 12];
export const subjectName = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)?.name ?? id;

/* [chapter title, topics...] per class+subject */
type Raw = [string, string[]][];
const C: Record<string, Raw> = {
  // ---------- PHYSICS ----------
  '9-physics': [
    ['Physical Quantities and Measurement', ['SI units', 'Measurement instruments', 'Significant figures']],
    ['Motion', ['Rest and motion', 'Speed and velocity', 'Acceleration', 'Distance–time graphs']],
    ['Force and Momentum', ["Newton's laws", 'Momentum', 'Impulse', 'Friction']],
    ['Work and Energy', ['Work', 'Kinetic and potential energy', 'Power', 'Conservation of energy']],
    ['Properties of Matter', ['Density', 'Pressure', 'Elasticity', 'Pascal’s law']],
    ['Thermal Properties of Matter', ['Temperature scales', 'Thermal expansion']],
    ['Transfer of Heat', ['Conduction', 'Convection', 'Radiation']],
    ['Waves: Sound', ['Sound production', 'Echo', 'Ultrasound']],
    ['Geometric Optics', ['Reflection', 'Refraction', 'Lenses and mirrors']],
  ],
  '10-physics': [
    ['Electrostatics', ['Static charge', 'Electric field', 'Potential difference']],
    ['Current Electricity', ["Ohm's law", 'Resistors in series and parallel', 'Electric power']],
    ['Electromagnetism', ['Magnetic field', 'Force on a moving charge', 'Electric motor']],
    ['Electromagnetic Induction', ['Faraday’s law', 'AC generator', 'Transformer']],
    ['Alternating Current', ['AC fundamentals', 'RC and RL circuits']],
    ['Physics of Semiconductors', ['Diodes', 'Transistors', 'Logic gates']],
    ['Nuclear Physics', ['Radioactivity', 'Half-life', 'Nuclear fission and fusion']],
  ],
  '11-physics': [
    ['Physical Quantities and Measurement', ['SI base and derived units', 'Uncertainty', 'Vectors']],
    ['Kinematics', ['Motion in one dimension', 'Projectile motion', 'Relative velocity']],
    ['Dynamics', ["Newton's laws of motion", 'Friction', 'Equilibrium']],
    ['Energy', ['Work–energy theorem', 'Conservation of mechanical energy', 'Power']],
    ['Rotational and Circular Motion', ['Angular motion', 'Torque', 'Centripetal force']],
    ['Gravitation', ["Newton's law of gravitation", 'Weightlessness', 'Satellites']],
    ['Properties of Matter', ['Stress and strain', "Young's modulus", 'Viscosity']],
    ['Thermodynamics', ['First law', 'Processes', 'Heat engines']],
    ['Waves', ['Wave properties', 'Superposition', 'Doppler effect']],
    ['Optics', ['Interference', 'Diffraction', 'Polarization']],
  ],
  '12-physics': [
    ['Electrostatics', ['Coulomb’s law', 'Electric field intensity', 'Capacitance']],
    ['Current Electricity', ['Kirchhoff’s laws', 'Moving-coil galvanometer']],
    ['Electromagnetism', ['Magnetic fields due to currents', 'Lorentz force', 'Solenoid']],
    ['Electromagnetic Induction', ['Self and mutual induction', 'AC generator', 'Transformer']],
    ['Alternating Current', ['Series resonance', 'Power in AC circuits']],
    ['Physics of Semiconductors', ['Energy bands', 'PN junction', 'Transistor action']],
    ['Nuclear Physics', ['Mass defect', 'Binding energy', 'Nuclear reactors']],
  ],
  // ---------- CHEMISTRY ----------
  '9-chemistry': [
    ['Fundamentals of Chemistry', ['Matter and its classification', 'Elements, compounds and mixtures', 'Atoms and molecules']],
    ['Periodic Table and Periodicity of Properties', ['Periodic table', 'Trends in properties']],
    ['Structure of Atoms', ['Atomic structure', 'Orbitals and electronic configuration']],
    ['Chemical Bonding', ['Ionic bonding', 'Covalent bonding', 'Metallic bonding']],
    ['States of Matter', ['Solids, liquids and gases', 'Intermolecular forces']],
    ['Solutions', ['Concentration', 'Molarity and molality']],
    ['Electrochemistry', ['Oxidation and reduction', 'Electrolysis']],
    ['Chemical Reactions and Energetics', ['Exothermic and endothermic reactions', 'Reaction rate basics']],
  ],
  '10-chemistry': [
    ['Chemical Bonding', ['Coordinate covalent bond', 'Hybridization basics']],
    ['Organic Chemistry', ['Hydrocarbons', 'Functional groups', 'Alkanes and alkenes']],
    ['Acids, Bases and Salts', ['pH scale', 'Indicators', 'Preparation of salts']],
    ['Chemical Reactions and Energetics', ['Enthalpy changes', 'Hess’s law']],
    ['Electrochemistry', ['Galvanic cells', 'Standard electrode potential']],
  ],
  '11-chemistry': [
    ['Basic Concepts', ['Mole concept', 'Empirical and molecular formulas']],
    ['Experimental Techniques in Chemistry', ['Separation techniques', 'Purification']],
    ['Atoms and Molecules', ['Dalton’s atomic theory', 'Isotopes']],
    ['Periodic Table and Periodicity of Properties', ['Periodic trends', 'Ionization energy']],
    ['Chemical Bonding', ['VSEPR theory', 'Hybridization', 'Molecular orbital theory']],
    ['States of Matter', ['Gases and gas laws', 'Liquids and solids']],
    ['Solutions', ['Concentrations', 'Colligative properties']],
    ['Thermochemistry', ['Enthalpy', 'Hess’s law', 'Bond energies']],
    ['Chemical Equilibrium', ['Le Chatelier’s principle', 'Equilibrium constant Kc']],
    ['Reaction Kinetics', ['Rate law', 'Factors affecting rate']],
  ],
  '12-chemistry': [
    ['Organic Chemistry: Alkanes', ['Classification of organic compounds', 'Alkanes reactions']],
    ['Organic Chemistry: Alkenes and Alkynes', ['Addition reactions', 'Polymerization']],
    ['Organic Chemistry: Haloalkanes', ['Nucleophilic substitution', 'Elimination']],
    ['Organic Chemistry: Alcohols and Phenols', ['Preparation', 'Properties and reactions']],
    ['Organic Chemistry: Aldehydes and Ketones', ['Nucleophilic addition', 'Oxidation and reduction']],
    ['Organic Chemistry: Carboxylic Acids', ['Acidity', 'Derivatives']],
    ['Biochemistry', ['Carbohydrates', 'Proteins', 'Enzymes']],
    ['Industrial Chemistry', ['Manufacture of ammonia and sulphuric acid']],
  ],
  // ---------- BIOLOGY ----------
  '9-biology': [
    ['Introduction to Biology', ['Branches of biology', 'Levels of organization']],
    ['Solving a Biological Problem', ['Scientific method', 'Biological investigation']],
    ['Biodiversity', ['Classification', 'Kingdoms of life']],
    ['Cells and Tissues', ['Cell structure and organelles', 'Tissues']],
    ['Enzymes', ['Properties of enzymes', 'Factors affecting enzyme activity']],
    ['Biological Molecules', ['Carbohydrates', 'Lipids and proteins']],
    ['Cell Cycle', ['Mitosis', 'Meiosis']],
    ['Genetics', ['Mendel’s laws', 'Sex-linked traits']],
  ],
  '10-biology': [
    ['Biotechnology', ['Genetic engineering', 'Recombinant DNA']],
    ['Reproduction', ['Reproductive structures', 'Fertilization']],
    ['Inheritance and Variation', ['Chromosomes', 'Mutations']],
    ['Coordination and Control', ['Nervous system', 'Hormonal control']],
    ['Support and Movement', ['Skeleton', 'Muscles and joints']],
    ['Disease and Defence', ['Immune system', 'Common diseases']],
    ['Ecosystem', ['Food chains and webs', 'Energy flow']],
  ],
  '11-biology': [
    ['Biological Molecules', ['Water', 'Carbohydrates', 'Proteins and enzymes']],
    ['Enzymes', ['Mode of action', 'Factors affecting activity']],
    ['Cell Biology', ['Cell membrane', 'Organelles', 'Cell wall']],
    ['Cell Cycle and Cell Division', ['Mitosis', 'Meiosis', 'Cell cycle control']],
    ['Genetics', ['DNA structure', 'Gene expression', 'Mutation']],
    ['Evolution', ['Natural selection', 'Speciation']],
    ['Diversity of Life', ['Viruses and bacteria', 'Plants and animals']],
  ],
  '12-biology': [
    ['Reproduction', ['Human reproduction', 'Plant reproduction']],
    ['Chromosomes and DNA', ['DNA replication', 'Protein synthesis']],
    ['Molecular Biology', ['Transcription and translation', 'Genetic code']],
    ['Biotechnology', ['PCR', 'Genetic engineering applications']],
    ['Ecosystem', ['Energy flow', 'Nutrient cycles']],
    ['Evolution and Population Genetics', ['Hardy–Weinberg principle']],
  ],
  // ---------- MATHEMATICS ----------
  '9-mathematics': [
    ['Matrices and Determinants', ['Matrix operations', 'Determinants']],
    ['Real and Complex Numbers', ['Number systems', 'Complex numbers']],
    ['Logarithms', ['Logarithm laws', 'Common logarithms']],
    ['Algebraic Expressions and Algebraic Formulas', ['Algebraic manipulation', 'Surds']],
    ['Factorization', ['Factoring techniques']],
    ['Algebraic Manipulation', ['Highest common factor', 'Least common multiple']],
    ['Linear Equations and Inequalities', ['Equations in one variable', 'Inequalities']],
    ['Quadratic Equations', ['Solving quadratics', 'Factor method']],
    ['Practical Geometry — Triangles', ['Congruent triangles', 'Constructions']],
  ],
  '10-mathematics': [
    ['Quadratic Equations', ['Quadratic formula', 'Discriminant']],
    ['Theory of Quadratic Equations', ['Roots of equations', 'Symmetric functions']],
    ['Partial Fractions', ['Resolving fractions']],
    ['Sets and Functions', ['Sets', 'Functions and mappings']],
    ['Linear Inequalities', ['Solving inequalities', 'Sign tables']],
    ['Trigonometric Identities', ['Fundamental identities', 'Sum and difference formulas']],
    ['Trigonometric Ratios', ['Height and distance problems']],
  ],
  '11-mathematics': [
    ['Number Systems', ['Binary numbers', 'Complex numbers']],
    ['Sets, Functions and Groups', ['Logic', 'Truth tables']],
    ['Linear Inequalities', ['Quadratic inequalities']],
    ['Trigonometric Functions and Graphs', ['Radian measure', 'Graphs']],
    ['Fundamental Concepts of Trigonometry', ['Trigonometric ratios', 'Identities']],
    ['Permutation, Combination and Probability', ['Counting principles', 'Probability']],
    ['Matrices and Determinants', ['Inverse of a matrix', 'Systems of equations']],
  ],
  '12-mathematics': [
    ['Functions and Limits', ['Limits', 'Continuity']],
    ['Differentiation', ['Rules of differentiation', 'Chain rule']],
    ['Applications of the Derivative', ['Maxima and minima', 'Tangents and normals']],
    ['Integration', ['Indefinite integrals', 'Definite integrals']],
    ['Analytical Geometry', ['Coordinate geometry', 'Conic sections']],
    ['Vector Algebra', ['Vectors in plane', 'Dot and cross products']],
  ],
  // ---------- COMPUTER SCIENCE ----------
  '9-computer-science': [
    ['Fundamentals of Computer', ['Computer system components', 'Types of computers']],
    ['Fundamentals of Programming', ['Algorithms', 'Flowcharts and pseudocode']],
    ['Hardware and Software', ['Operating systems', 'Application software']],
    ['Data Representation', ['Number systems', 'Binary representation']],
    ['Communication and Networking Basics', ['Networks and the internet']],
  ],
  '10-computer-science': [
    ['Data Representation', ['Boolean logic', 'Encoding schemes']],
    ['Communication and Connectivity', ['Network topologies', 'Protocols']],
    ['Software and Hardware', ['System software', 'Storage devices']],
    ['Fundamentals of Programming', ['Variables and data types', 'Control structures']],
    ['Discrete Structures', ['Logic and sets', 'Graph basics']],
  ],
  '11-computer-science': [
    ['Computer System', ['CPU and memory', 'Input/output devices']],
    ['Fundamentals of Programming', ['Program development', 'Functions and procedures']],
    ['Data and Communication', ['Data transmission', 'Networks']],
    ['Discrete Structures', ['Propositional logic', 'Set theory']],
    ['Introduction to Databases', ['Tables and keys', 'SQL basics']],
  ],
  '12-computer-science': [
    ['Data and Communication', ['Modes of transmission', 'Wireless communication']],
    ['Software Development', ['SDLC', 'Testing and debugging']],
    ['Computer Architecture', ['Instruction cycle', 'Assembly language basics']],
    ['Discrete Structures and Mathematics', ['Boolean algebra', 'Graph theory']],
    ['Programming with Data Structures', ['Arrays and lists', 'Searching and sorting']],
  ],
  // ---------- STATISTICS ----------
  '9-statistics': [
    ['Introduction to Statistics', ['What is statistics?', 'Population and sample']],
    ['Data Collection and Presentation', ['Frequency tables', 'Graphs']],
    ['Measures of Central Tendency', ['Mean', 'Median', 'Mode']],
  ],
  '10-statistics': [
    ['Measures of Dispersion', ['Range', 'Variance and standard deviation']],
    ['Probability', ['Sample space', 'Events']],
    ['Correlation', ['Scatter diagrams', 'Correlation coefficient']],
  ],
  '11-statistics': [
    ['Introduction to Statistics', ['Population and sample', 'Variables']],
    ['Presentation of Data', ['Frequency distribution', 'Histograms']],
    ['Measures of Central Tendency', ['Mean, median and mode', 'Weighted mean']],
    ['Measures of Dispersion', ['Variance', 'Standard deviation']],
    ['Probability', ['Basic probability', 'Conditional probability']],
    ['Discrete Probability Distributions', ['Expectation', 'Binomial distribution']],
  ],
  '12-statistics': [
    ['Continuous Probability Distributions', ['Normal distribution', 'Uniform distribution']],
    ['Sampling and Sampling Distributions', ['Sampling methods', 'Standard error']],
    ['Estimation', ['Point and interval estimation']],
    ['Hypothesis Testing', ['Null hypothesis', 'Level of significance']],
    ['Regression and Correlation', ['Simple linear regression']],
  ],
};

/* ---- Class 9 — real PCTB/PECTAA textbooks (Revised National Curriculum 2023) ----
   Chapter titles verified Dec 2026 against book listings (AfrazAcademy, ilmkidunya) and
   syllabus reproductions (PrepSure, parho.pk). `ex` = topics excluded from BISE 2027 by the
   PECTAA 2026–27 smart syllabus — Notification PECTAA/C&C Unit/2026/1238 (6 Nov 2026);
   `rm` = chapter removed entirely for BISE 2027 (still in the textbook); `nw` = new chapter
   in the SNC book structure. These books are effective from 2025–26, so the structure applies
   to both sessions; exclusion/removal flags apply only to 2026–27. See docs/CLASS9-PUNJAB-2026-27.md. */
type Raw27 = { t: string; topics: string[]; ex?: string[]; rm?: boolean; nw?: boolean };
const C9: Partial<Record<SubjectId, Raw27[]>> = {
  biology: [
    { t: 'The Science of Biology', topics: ['Biology and its branches', 'The scientific method', 'Theory, hypothesis and law'], ex: ['Relation of Biology with other sciences', 'Careers in Biology', 'Science as a collaborative field', 'Malaria — an example of the biological method', 'Key Points'] },
    { t: 'Biodiversity', topics: ['Biodiversity and levels of diversity', 'Classification and taxonomic ranks', 'Binomial nomenclature'], ex: ['Advantages of classification', 'History of classification', 'Key Points'] },
    { t: 'The Cell', topics: ['History of cell discovery and cell theory', 'Cell structure and organelles', 'Specialised cells'], ex: ['Structural advantages of plant and animal cells', 'Division of labour within and across cells', 'Key Points'] },
    { t: 'Cell Cycle', topics: ['The cell cycle and its phases', 'Mitosis', 'Meiosis'], ex: ['Comparison between meiosis and mitosis', 'Key Points'] },
    { t: 'Tissues, Organs and Organ Systems', topics: ['Plant tissues', 'Animal tissues', 'Organs and organ systems', 'Levels of organisation'], ex: ['Emergent properties', 'Role of organ systems in homeostasis', 'Key Points'] },
    { t: 'Biomolecules', topics: ['Carbohydrates', 'Proteins', 'Lipids', 'Nucleic acids (DNA and RNA)'], ex: ['Key Points'] },
    { t: 'Enzymes', topics: ['What enzymes are and how they work', 'Mechanism of enzyme action', 'Factors affecting enzyme activity', 'Enzyme inhibition'], ex: ['Key Points'] },
    { t: 'Bioenergetics', nw: true, topics: ['ATP — the energy currency of the cell', 'Photosynthesis', 'Cellular respiration'], ex: ['Use of respiratory energy in the body', 'Key Points'] },
    { t: 'Plant Physiology', nw: true, topics: ['Nutrition in plants', 'Transport in plants: water, salts and food', 'Transpiration', 'Gaseous exchange in plants', 'Osmotic adjustment in plants'], ex: ['Roles of nitrogen and magnesium', 'Key Points'] },
    { t: 'Reproduction in Plants', nw: true, topics: ['Asexual reproduction in plants', 'Artificial propagation', 'Sexual reproduction: flower and fertilisation'], ex: ['Key Points'] },
    { t: 'Biostatistics', nw: true, rm: true, topics: ['Mean, median and mode', 'Bar charts and presenting biological data'] },
  ],
  chemistry: [
    { t: 'States of Matter and Phase Changes', topics: ['Matter and its classification', 'Changes of state: melting, boiling and sublimation', 'Solubility of solids in liquids'], ex: ['1.2 States of matter', '1.4 Allotropic forms of substances', '1.8 Effect of temperature on the solubility of solutes'] },
    { t: 'Atomic Structure', topics: ['Atomic models: Dalton to Bohr', 'Sub-atomic particles', 'Electronic configuration'], ex: ['Isotopes and their masses (incl. radioactive isotopes and their applications)'] },
    { t: 'Chemical Bonding', topics: ['Ionic (electrovalent) bonding', 'Covalent bonding', 'Metallic bonding', 'Intermolecular forces'], ex: ['Comparing ionic and covalent compound properties', 'Nature of bonding and properties'] },
    { t: 'Stoichiometry', topics: ['Mole concept and Avogadro’s number', 'Molar mass and relative formula mass', 'Empirical and molecular formulas', 'Balancing chemical equations'] },
    { t: 'Energetics', topics: ['Exothermic and endothermic reactions', 'Enthalpy changes', 'Bond energies and energy profiles'], ex: ['Exothermic and endothermic reactions — last part (pp. 71–74)'] },
    { t: 'Equilibria', nw: true, topics: ['Reversible reactions', 'Chemical equilibrium and the equilibrium constant', 'Dynamic equilibrium in everyday systems'], ex: ['Changing the physical conditions of a chemical reaction'] },
    { t: 'Acid Base Chemistry', topics: ['Acids and bases: definitions', 'pH scale and indicators', 'Neutralisation and salts'], ex: ['Acid rain and its effects'] },
    { t: 'Periodic Table and Periodicity', topics: ['The periodic table and its development', 'Periodicity: atomic size and ionisation energy', 'Trends across periods and groups'], ex: ['Metallic character and reactivity'] },
    { t: 'Group Properties and Elements', topics: ['Group I and Group II elements', 'Group VII: the halogens', 'Transition elements'], ex: ['Physical properties of metals and non-metals'] },
    { t: 'Environmental Chemistry', nw: true, topics: ['Composition of the atmosphere', 'Pollution of air, water and soil', 'Effects of pollutants on health'], ex: ['Global warming (greenhouse effect)', 'Strategies to reduce environmental issues'] },
    { t: 'Hydrocarbons', nw: true, topics: ['Alkanes: structure and naming', 'Alkenes and alkynes', 'Isomerism in hydrocarbons', 'Petroleum and fuels'], ex: ['Important reactions of hydrocarbons'] },
    { t: 'Empirical Data Collection and Analysis', nw: true, rm: true, topics: ['Collecting experimental data', 'Analysing and presenting results', 'Graphs and data tables'] },
    { t: 'Laboratory and Practical Skills', nw: true, rm: true, topics: ['Laboratory safety and apparatus', 'Measurement and experimental technique', 'Recording observations and conclusions'] },
  ],
  physics: [
    { t: 'Physical Quantities and Measurements', topics: ['SI units: base and derived quantities', 'Length measuring instruments', 'Significant figures', 'Prefixes and unit conversion'], ex: ['Mass measuring instruments', 'Time measuring instruments', 'Errors in measurements', 'Uncertainty in measurement', 'Precision and accuracy'] },
    { t: 'Kinematics', topics: ['Displacement, speed and velocity', 'Acceleration', 'Equations of motion', 'Distance–time and speed–time graphs'], ex: ['Types of motion', 'Gradient of a distance–time graph', 'Gradient of a speed–time graph'] },
    { t: 'Dynamics', topics: ['Newton’s laws of motion', 'Momentum and impulse', 'Friction and its effects'], ex: ['Fundamental forces', 'Forces in a free-body diagram', 'Limitations of Newton’s laws of motion', 'Mechanical and electronic balances'] },
    { t: 'Turning Effects of Force', topics: ['Torque (moment of force)', 'Conditions for equilibrium', 'Stability and balance'], ex: ['Centre of gravity and centre of mass', 'Improvement of stability', 'Applications of stability in real life', 'Rotational vs translational motion'] },
    { t: 'Work, Energy and Power', topics: ['Work and its units', 'Kinetic and potential energy', 'Conservation of energy', 'Power'], ex: ['Sources of energy', 'Advantages and disadvantages of energy production methods'] },
    { t: 'Mechanical Properties of Matter', topics: ['Density and relative density', 'Pressure in liquids and gases', 'Stress, strain and Hooke’s law', 'Elasticity'], ex: ['Applications of Hooke’s law', 'Measurement of atmospheric pressure', 'Measurement of pressure by manometer'] },
    { t: 'Thermal Properties of Matter', topics: ['Temperature and thermometers', 'Thermal expansion of solids, liquids and gases', 'Specific heat capacity'], ex: ['Kinetic molecular theory of matter', 'Sensitivity, range and linearity of thermometers', 'Structure of a liquid-in-glass thermometer'] },
    { t: 'Magnetism', nw: true, topics: ['Magnetic poles: attraction and repulsion', 'Magnetic field patterns', 'Magnetic and non-magnetic materials', 'Earth’s magnetism'], ex: ['Applications of permanent magnets', 'Magnetic relay', 'Telephone receiver', 'Domain theory of magnetism', 'Alignment of domains', 'Magnets in recording technology', 'Soft iron as a magnetic shield'] },
    { t: 'Nature of Science', nw: true, topics: ['Nature and aims of science', 'Scientific inquiry and the scientific method', 'Science, technology and society'], ex: ['Interdisciplinary research', 'Scientific base of technology and engineering'] },
  ],
  mathematics: [
    { t: 'Real Numbers', topics: ['Number systems and sets of numbers', 'Rational and irrational numbers', 'Surds and radicals', 'Number line and ordering'], ex: ['Introduction to real numbers', 'Applications of real numbers: temperature conversion', 'Applications: profit and loss'] },
    { t: 'Logarithms', topics: ['Definition of logarithm', 'Common logarithms and log tables', 'Laws of logarithms'], ex: ['Laws of logarithms (Examples 12–15, Exercise 2.4)'] },
    { t: 'Sets and Functions', topics: ['Sets and set operations', 'Relations and ordered pairs', 'Functions, domain and range', 'Types of functions and their graphs'], ex: ['Binary relations (Examples 7–8)', 'Relation as table, ordered pair and graphs', 'Notation of function', 'Linear and quadratic functions (Examples 10–11)', 'Exercise 3.3'] },
    { t: 'Factorization and Algebraic Manipulation', topics: ['Factorization methods', 'Algebraic manipulation and identities', 'HCF and LCM of algebraic expressions', 'Square root of algebraic expressions'], ex: ['Square root of an algebraic expression (Examples 26–27)', 'Real-world problems of factorization (Examples 28–30)'] },
    { t: 'Linear Equations and Inequalities', topics: ['Linear equations in one and two variables', 'Linear inequalities', 'Solution sets and graphs'], ex: ['Feasible solutions (maximum/minimum values)'] },
    { t: 'Trigonometry', topics: ['Trigonometric ratios', 'Ratios of standard angles', 'Trigonometric identities and problem solving', 'Heights and distances'], ex: ['Angle of elevation and depression (Examples 19–20)'] },
    { t: 'Coordinate Geometry', topics: ['Coordinate plane and plotting points', 'Distance and midpoint formulas', 'Gradient and equations of lines'], ex: ['Applications of coordinate geometry in real life (Examples 14–20)'] },
    { t: 'Logic', nw: true, rm: true, topics: ['Statements and truth values', 'Connectives and truth tables', 'Logical equivalence'] },
    { t: 'Similar Figures', topics: ['Ratio and proportion in geometry', 'Similar figures and triangles', 'Area and volume ratios'], ex: ['Geometrical properties of polygons and their applications'] },
    { t: 'Graphs of Functions', nw: true, topics: ['Plotting graphs of functions', 'Linear and quadratic graphs', 'Cubic and reciprocal graphs', 'Interpreting graphs'], ex: ['Exponential growth/decay graphs (Example 12)', 'Gradients of curves by drawing tangents', 'Applications of graphs in real life'] },
    { t: 'Loci and Construction', nw: true, topics: ['Loci and locus theorems', 'Construction of perpendicular and angle bisectors', 'Construction of triangles'], ex: ['Intersection of loci (Examples 10–12)', 'Real-life applications of loci'] },
    { t: 'Information Handling', nw: true, topics: ['Data collection and presentation', 'Frequency distributions and tables', 'Mean, median and mode', 'Graphs: bar, pie and histograms'], ex: ['Weighted mean (Examples 19–20)'] },
    { t: 'Probability', nw: true, topics: ['Trial, outcome and event', 'Probability of an event', 'Addition and multiplication rules'], ex: ['Expected frequency', 'Real-life applications of expected frequency'] },
  ],
  'computer-science': [
    { t: 'Introduction to Computational Systems', topics: ['Computer systems and their components', 'Data and information', 'How computers represent data'], ex: ['Number systems and conversions', 'Data representation in computer systems', 'Binary arithmetic operations'] },
    { t: 'System Design and Troubleshooting', rm: true, topics: ['Designing a computer system', 'Troubleshooting hardware and software', 'System maintenance'] },
    { t: 'Introduction to Computer Networks', topics: ['What networks are and why we use them', 'Network types and topologies', 'The internet and communication basics'] },
    { t: 'Computational Thinking', topics: ['What is computational thinking?', 'Decomposition, pattern recognition and abstraction', 'Algorithms: pseudocode and flowcharts'], ex: ['Introduction to LARP', 'Error identification and debugging'] },
    { t: 'Web Development with HTML, CSS and JavaScript', nw: true, topics: ['How the web works', 'Structuring pages with HTML', 'Forms, links and media in HTML', 'Publishing a web page'], ex: ['Styling with CSS', 'Introduction to JavaScript'] },
    { t: 'Data Science and Data Gathering', nw: true, topics: ['What is data science?', 'Gathering data responsibly', 'Organising and presenting data'] },
    { t: 'Emerging Technologies in Computer Science', nw: true, topics: ['Artificial intelligence basics', 'Cloud computing', 'IoT, robotics and emerging trends'] },
    { t: 'Ethical, Social and Legal Concerns in Computer Usage', topics: ['Digital ethics and citizenship', 'Safety, privacy and security online', 'Responsible computer usage'], ex: ['Intellectual property rights'] },
    { t: 'Entrepreneurship in the Digital Age', nw: true, topics: ['What is entrepreneurship?', 'Digital business ideas', 'Skills for the digital economy'] },
  ],
};

/* ---- Class 10 — real PCTB/PECTAA textbooks (Revised National Curriculum 2023) ----
   Chapter titles verified Dec 2026 against book listings (ilmkidunya, studyplusplus,
   MathCity, maryamnotes) and PrepSure's reproduction of PECTAA Notification
   PECTAA/C&C Unit/2026/1266 (20 Nov 2026) for BISE 2027 exclusions. Physics book
   chapters are numbered 10-21 and Chemistry 14-26 in print (continuation from
   Class 9); Zekâ numbers them 1..n within the book. Same session semantics as
   Class 9: structure in both sessions, flags only in 2026-27. See docs/CLASS10-PUNJAB-2026-27.md. */
const C10: Partial<Record<SubjectId, Raw27[]>> = {
  biology: [
    { t: 'Human Digestive System', nw: true, topics: ['Structure of the digestive system', 'Digestion and absorption', 'Enzymes of digestion'], ex: ['Nutrition and its importance', 'Disorders of the digestive system'] },
    { t: 'Human Respiratory System', nw: true, topics: ['Breathing mechanism', 'Gas exchange in the lungs', 'Transport of respiratory gases'], ex: ['Respiratory disorders and effects of smoking'] },
    { t: 'Human Blood Circulatory System', nw: true, topics: ['Heart structure and working', 'Blood vessels and circulation', 'Blood and its components'], ex: ['Cardiovascular disorders'] },
    { t: 'Human Urinary System', nw: true, topics: ['Kidney structure and the nephron', 'Urine formation', 'Role of the urinary system in homeostasis'], ex: ['Disorders of the kidney'] },
    { t: 'Coordination', topics: ['Organisation of the nervous system', 'Neurons and nerve impulses', 'Endocrine glands and hormones'], ex: ['Background information', 'Table 5'] },
    { t: 'Reproductive System', topics: ['Male reproductive system', 'Female reproductive system', 'Fertilisation and development'], ex: ['Role of hormones in sexual development'] },
    { t: 'Inheritance', topics: ['Mendel’s investigations', 'Punnett squares and probability', 'Sex-linked inheritance'], ex: ['Structure of chromosomes'] },
    { t: 'Biotechnology', topics: ['Recombinant DNA basics', 'PCR and genetic engineering', 'Biotechnology in medicine and agriculture'], ex: ['Introduction to biotechnology', 'Potential risks of biotechnology'] },
    { t: 'Diseases and Immunity', topics: ['Defences of the immune system', 'Antibodies and types of immunity', 'Vaccination'], ex: ['Pathogens (Table 9.1)'] },
    { t: 'Evolution', nw: true, topics: ['Evidence for evolution', 'Natural selection and adaptation', 'Human evolution'], ex: ['Darwin’s observations', 'Species and speciation'] },
  ],
  chemistry: [
    { t: 'States of Matter and Phase Changes', topics: ['Kinetic theory and states of matter', 'Phase changes and energy changes', 'Diffusion and solubility'], ex: ['Heating and cooling curves', 'Importance of rates of diffusion of medicine in the human body'] },
    { t: 'Stoichiometry', topics: ['Balancing and mole ratios', 'Percentage composition', 'Empirical formulas from reaction data'], ex: ['Limiting reactant', 'Yield'] },
    { t: 'Electrochemistry', topics: ['Oxidation numbers', 'Galvanic (voltaic) cells', 'Electrolysis basics'], ex: ['Oxidation–reduction reactions (16.5)', 'Electrolysis of aqueous metal-halide, dilute sulphuric acid and copper sulphate solutions, and molten lead(II) chloride', 'Corrosion', 'Order of reactivity of metals using voltage data'] },
    { t: 'Reaction Kinetics', nw: true, topics: ['Rate of a chemical reaction', 'Measuring reaction rates', 'Catalysts and energy profiles'], ex: ['Change in mass during a chemical reaction', 'Change in temperature during a chemical reaction', 'Factors affecting the rates of reaction', 'Importance of chemical kinetics in food industries'] },
    { t: 'Salts', topics: ['Types of salts', 'Preparation of salts', 'Tests for ions'], ex: ['Reactions of acids with insoluble bases'] },
    { t: 'Nitrogen and Sulphur', nw: true, topics: ['Nitrogen: occurrence and compounds', 'Ammonia and fertilisers', 'Sulphur compounds'], ex: ['Sulphuric acid', 'Reactivity series of metals', 'Role of oxides of nitrogen in spreading air pollutants'] },
    { t: 'Water', nw: true, topics: ['Composition and properties of water', 'Hard and soft water', 'Water quality and purification'], ex: ['Treatment of domestic water', 'Water scarcity in Pakistan', 'Elements essential in plant growth'] },
    { t: 'Organic Chemistry', topics: ['Classification of organic compounds', 'Bonding in organic compounds', 'Naming simple organic compounds'], ex: ['Isomerism', 'Functional groups', 'Alcohols, carboxylic acids and esters (21.6, parts 4–6)'] },
    { t: 'Hydrocarbons', nw: true, topics: ['Alkanes', 'Alkenes and alkynes', 'Uses of hydrocarbons'], ex: ['Sources of organic compounds', 'Refining of petroleum'] },
    { t: 'Monohydroxy Alkane and Alcohols', nw: true, topics: ['Methanol and ethanol', 'Properties of alcohols'], ex: ['Applications of alcohols as fuels', 'Role of ethanol in industries', 'Impact of alcohols on daily life'] },
    { t: 'Carboxylic Acid', nw: true, topics: ['Carboxylic acids: structure and properties', 'Reactions of ethanoic acid', 'Esters basics'], ex: ['Industrial applications of carboxylic acid and esters', 'Carboxylic acids and esters in daily life'] },
    { t: 'Biochemistry', nw: true, topics: ['Carbohydrates', 'Proteins and enzymes', 'Lipids and nucleic acids'], ex: ['Vitamins', 'Applications of biochemistry'] },
    { t: 'Polymers', nw: true, topics: ['Monomers and polymerisation', 'Natural and synthetic polymers', 'Properties of polymers'], ex: ['Plastics', 'Importance of polymers in the textile industry', 'Adverse effects of plastics'] },
  ],
  physics: [
    { t: 'Thermal Physics', nw: true, topics: ['Temperature and internal energy', 'Heat and change of state', 'Thermal expansion'], ex: ['Specific heat capacity', 'Evaporation', 'Superconductivity'] },
    { t: 'Transfer of Thermal Energy', nw: true, topics: ['Conduction', 'Convection', 'Applications of heat transfer'], ex: ['Heat transfer through radiation'] },
    { t: 'Waves', nw: true, topics: ['Wave types, amplitude, frequency and wavelength', 'Wave speed equation', 'Reflection and refraction of waves'], ex: ['Properties of waves', 'Seismic and tsunami waves'] },
    { t: 'Sound', nw: true, topics: ['Production and propagation of sound', 'Pitch, loudness and quality', 'Musical instruments'], ex: ['Reflection of sound (echo)', 'Refraction and diffraction of sound', 'Acoustic protection of buildings'] },
    { t: 'Light', nw: true, topics: ['Reflection of light', 'Refraction of light', 'Lenses and image formation'], ex: ['Refraction through a prism', 'Total internal reflection', 'Optical fibres', 'Optical devices', 'Gravitational lens and acoustic lens', 'Dispersion of light by a prism'] },
    { t: 'Electrostatics', topics: ['Charge and the electroscope', 'Electric field and field lines', 'Electric potential'], ex: ['Applications of electrostatics', 'Conduction of electric charges', 'Accumulation of charges'] },
    { t: 'Electricity', topics: ['Current, voltage and resistance', 'Ohm’s law', 'Series and parallel circuits', 'Electric power and energy'], ex: ['Combination of resistances (Example 16.2)', 'Resistor colour codes', 'Common uses of electricity', 'Household circuits and safety measures'] },
    { t: 'Electromagnetism', topics: ['Magnetic field of a current', 'Force on a current-carrying conductor', 'Electromagnetic induction basics'], ex: ['Electric motor', 'Uses of the magnetic effects of current'] },
    { t: 'Electromagnetic Induction and Electromagnetic Waves', topics: ['Faraday’s law of induction', 'Transformers', 'Electromagnetic waves and the spectrum'], ex: ['A.C. generator', 'Deflection of an electron beam in electric and magnetic fields', 'Waveform on an oscilloscope', 'Scattering of light in the atmosphere'] },
    { t: 'Electronics', nw: true, topics: ['Semiconductor diodes', 'Transistors', 'Introduction to logic gates'], ex: ['Analogue and digital electronics', 'Boolean logic', 'Applications of logic gates'] },
    { t: 'Atomic and Nuclear Physics', topics: ['Half-life', 'Nuclear fission and fusion', 'Nuclear energy and reactors'], ex: ['Atomic structure', 'Atomic nucleus', 'Isotopes', 'Radioactive decay', 'Effects and uses of nuclear radiation'] },
    { t: 'Space and Environment', nw: true, topics: ['The solar system and planets', 'Satellites and space exploration', 'Environment and space science'], ex: ['Sun and planetary data'] },
  ],
  mathematics: [
    { t: 'Complex Numbers', nw: true, topics: ['Imaginary unit and complex numbers', 'Algebra of complex numbers', 'Modulus and conjugate concepts', 'Quadratic equations with complex roots'], ex: ['Properties of the complex conjugate (proofs, Examples 11–14)', 'Properties of the modulus (proofs, Examples 15–16)', 'Simultaneous linear equations with complex coefficients (Example 21)'] },
    { t: 'Quadratic Equations and Inequalities', topics: ['Solving quadratic equations', 'Discriminant and nature of roots', 'Quadratic inequalities', 'Graphical solution basics'], ex: ['Solution of a quadratic equation by graphs (Example 5)', 'Intersection of a linear and a quadratic function graphically (Example 8)', 'Examples 12–13', 'Solution of quadratic inequalities in one unknown (Examples 16–17)', 'Applications of quadratic equations in the real world (Examples 19–21)'] },
    { t: 'Matrices and Determinants', topics: ['Matrix operations', 'Determinants and inverses', 'Solving linear systems with matrices'], ex: ['Associative and distributive laws of matrix multiplication', 'Challenge: (AB)⁻¹ = B⁻¹A⁻¹', 'Applications of matrices in real-world problems (Examples 12–13)', 'Role of mathematics in scientific theories and technological advancement'] },
    { t: 'Functions and Graphs', topics: ['Types of functions', 'Domain and range', 'Function graphs and transformations'], ex: ['Real-life problems involving functions (Examples 15–16)', 'Real-life problems involving absolute-valued functions (Examples 17–18)'] },
    { t: 'Algebraic Fractions', topics: ['Simplifying algebraic fractions', 'Fraction equations', 'Reducing equations to quadratic form'], ex: ['Exponential equations (Type ii), reciprocal equations (Type iii) and (x+a)(x+b)(x+c)(x+d)=k (Type iv) (Examples 11–13)', 'Real-world problems (Examples 14–15)'] },
    { t: 'Vectors in Plane', nw: true, topics: ['Vector concepts and notation', 'Addition and scalar multiplication', 'Position vectors and midpoint'], ex: ['Translation by a vector (Example 9)', 'Geometric problems involving vectors (Examples 10–13)'] },
    { t: 'Trigonometry', topics: ['Trigonometric ratios and identities', 'Heights and distances in two dimensions', 'Angles in standard position'], ex: ['Simple trigonometric problems in three dimensions (Examples 8–9)', 'Three-figure bearing (Examples 12–14)'] },
    { t: 'Chords and Arcs of a Circle', nw: true, topics: ['Chords and distance from the centre', 'Central angles and arcs', 'Inscribed angles'], ex: ['Theorems on congruent arcs, chords and central angles (Examples 8–11)'] },
    { t: 'Tangent and Angles of a Circle', nw: true, topics: ['Tangent properties', 'Angle between a tangent and a chord', 'Cyclic quadrilaterals'] },
    { t: 'Practical Geometry of Circles', nw: true, topics: ['Constructing tangents to a circle', 'Circumscribed and inscribed circles', 'Circle constructions'], ex: ['Completing a circle without finding its centre (10.1.4)'] },
    { t: 'Information Handling', nw: true, topics: ['Frequency distributions', 'Mean, median and mode for grouped data', 'Graphs of grouped data'], ex: ['Cumulative frequency polygon (ogive) and steps for its construction', 'Variance and standard deviation for grouped data (Example 11)'] },
    { t: 'Probability', nw: true, topics: ['Events and probability basics', 'Addition law for mutually exclusive events', 'Tree diagrams'], ex: ['Addition law for non-mutually exclusive events (Examples 8, 10)', 'Multiplication law of probability (Examples 11–13)'] },
  ],
  'computer-science': [
    { t: 'Operating Systems: Structure and Services', topics: ['Functions of an operating system', 'Types of operating systems', 'User interface and OS services'], ex: ['Process scheduling concepts'] },
    { t: 'System Recovery and Advanced Maintenance', rm: true, topics: ['System recovery basics', 'Advanced maintenance tools', 'Diagnosing advanced system issues'] },
    { t: 'Introduction to Python Programming', nw: true, topics: ['Python basics: syntax and output', 'Variables and data types', 'Input, operators and expressions'] },
    { t: 'Control Structures in Python', nw: true, topics: ['Conditional statements (if/else)', 'Loops: for and while', 'Nested control structures'] },
    { t: 'Data Science', topics: ['What is data science?', 'Data collection and cleaning', 'Presenting data basics'], ex: ['Tools for data visualization'] },
    { t: 'Introduction to Artificial Intelligence (AI) and Machine Learning (ML)', nw: true, topics: ['What are AI and machine learning?', 'Types of machine learning', 'Training data and models'], ex: ['Linear regression'] },
    { t: 'Applications of AI', nw: true, topics: ['AI in daily life', 'AI in medicine, education and transport', 'The future of AI'] },
    { t: 'Digital Entrepreneurship', nw: true, topics: ['Digital entrepreneurship basics', 'Starting an online business', 'Digital marketing basics'], ex: ['Ethical business practice & digital ethics', 'Legal framework & compliance'] },
  ],
};

/* ---- Class 11 — real PCTB/PECTAA textbooks (Revised National Curriculum 2023) ----
   Chapter titles verified Dec 2026 against book listings (ilmkidunya) and PrepSure's
   reproduction of PECTAA Notification PECTAA/C&C Unit/2026/1239 (6 Nov 2026) for BISE 2027
   exclusions. Statistics is a real Class 11 BISE subject (9 chapters; no deletions were
   notified for it). Same session semantics as Classes 9-10. See docs/CLASS11-PUNJAB-2026-27.md. */
const C11: Partial<Record<SubjectId, Raw27[]>> = {
  biology: [
    { t: 'Biodiversity and Classification', topics: ['Biodiversity and classification overview', 'Classification of plants and animals basics', 'Five-kingdom classification'], ex: ['Uniqueness of Archaea', 'Taxonomic hierarchy (1.2) and its table', 'Classification of vertebrates (1.5)', 'Classification of viruses (1.6)', 'Biodiversity (1.7)', 'Species and speciation (1.8)', 'Inquisitive questions (complete section)'] },
    { t: 'Bacteria and Viruses', nw: true, topics: ['Structure of bacteria', 'Viruses and their replication', 'Bacterial diseases and control'], ex: ['Motility in bacteria (2.3)', 'Bacteria: ecology and diversity (2.5)', 'Importance of bacteria (2.6)', 'Inquisitive questions (complete section)'] },
    { t: 'Cells and Subcellular Organelles', topics: ['Cell structure and organelles', 'Plasma membrane and transport', 'Cytoskeleton and cell junctions'], ex: ['Cells as the basic unit of life (3.1)', 'Cell theory (3.2)', 'Microscopy (3.3)', 'Techniques to study plasma membrane structure', 'Difference between eukaryotic and prokaryotic cells', 'Inquisitive questions (complete section)'] },
    { t: 'Molecular Biology', nw: true, topics: ['Nucleic acids: DNA and RNA structure', 'Protein structure and levels of organisation', 'NAD and energy carriers in cells'], ex: ['Biological molecules (4.1)', 'Types of bonds in biology (4.2)', 'Condensation and hydrolysis (4.3)', 'Inquisitive questions (complete section)'] },
    { t: 'Enzymes', topics: ['Enzyme structure and classification', 'Mechanism of enzyme action', 'Enzyme inhibition'], ex: ['Factors affecting the rate of enzyme action (5.4)', 'Inquisitive questions (complete section)'] },
    { t: 'Bioenergetics', topics: ['Photosynthesis: light and dark reactions', 'Cellular respiration: glycolysis and the Krebs cycle', 'Oxidative phosphorylation'], ex: ['ATP: the energy currency of the cell', 'Photosynthetic pigments: chlorophylls and accessory pigments', 'Other organic molecules as fuel for cellular respiration', 'Photorespiration (6.3)', 'Inquisitive questions (complete section)'] },
    { t: 'Structural and Computational Biology', rm: true, topics: ['Macromolecular structures', 'Computational biology basics', 'Structural databases'] },
    { t: 'Plant Physiology', topics: ['Transpiration and transport in plants', 'Photosynthesis and plant growth', 'Plant responses to stimuli'], ex: ['Nutrition in plants (8.1)', 'Support in plants (8.3)', 'Water potential (8.4)', 'Plant growth regulators', 'Inquisitive questions (complete section)'] },
    { t: 'Human Digestive System', topics: ['Digestive tract and accessory glands', 'Digestion and absorption', 'Overview of liver functions'], ex: ['Storage and metabolic role of the liver', 'Inquisitive questions (complete section)'] },
    { t: 'Human Respiratory System', topics: ['Breathing mechanism', 'Gaseous exchange at the alveoli', 'Regulation of breathing'], ex: ['Properties of the respiratory surface', 'Transport of gases (10.2)', 'Otitis media', 'Inquisitive questions (complete section)'] },
    { t: 'Human Circulatory System', topics: ['Heart structure and the cardiac cycle', 'Blood composition and clotting', 'Regulation of the heartbeat'], ex: ['Blood vessels (11.2)', 'Cardiovascular disorders (11.4)', 'Inquisitive questions (complete section)'] },
    { t: 'Human Skeletal and Muscular Systems', nw: true, topics: ['Axial and appendicular skeleton', 'Muscular system and movement', 'Joints and locomotion'], ex: ['Bone development', 'Disorders of the skeletal system (12.2)', 'Difference between tetany and tetanus (with boxes)', 'Inquisitive questions (complete section)'] },
  ],
  chemistry: [
    { t: 'Periodic Table and Periodic Properties', topics: ['Periodic trends: atomic radius and ionisation energy', 'Variation of electronegativity', 'Periodic properties within groups'], ex: ['Historical background (1.1)', 'Modern periodic table: main features (1.2)', 'Blocks in the periodic table (1.4)', 'Families in the periodic table (1.5)'] },
    { t: 'Atomic Structure', topics: ['Bohr model and the hydrogen spectrum basics', 'Quantum numbers', 'Shapes of s and p orbitals'], ex: ['Atomic spectra (2.3.1)', 'Electronic configuration and the periodic table (2.7)', 'Electronic configuration of ions and free radicals (2.8)', 'Electronic configuration and semiconductors (2.9)'] },
    { t: 'Chemical Bonding', topics: ['Ionic and covalent bonding basics', 'Hybridisation and molecular shapes', 'Metallic bonding'], ex: ['Types of bonding (3.1)', 'Electronegativity and type of bond (3.2)', 'Intermolecular forces (3.3)', 'Bond energy and bond length (3.4)', 'Comparison of ionic, covalent, metallic bonds and intermolecular forces (3.5)'] },
    { t: 'Stoichiometry', topics: ['Mole concept and molar calculations', 'Balancing chemical equations', 'Concentration units'], ex: ['Limiting and excess reactant (4.7)', 'Importance of stoichiometry in medicine dosage (4.9)'] },
    { t: 'States and Phases of Matter', nw: true, topics: ['Gases: kinetic theory and gas laws', 'Liquids and intermolecular forces', 'Phase diagrams'], ex: ['Energetics of phase changes (5.10)', 'Solids (5.11)'] },
    { t: 'Chemical Energetics', topics: ['Exothermic and endothermic reactions', 'Enthalpy changes and Hess’s law', 'Bond enthalpy calculations'], ex: ['Entropy (6.11)', 'Free energy change (6.12)'] },
    { t: 'Reaction Kinetics', topics: ['Rate of reaction and rate expressions', 'Order and molecularity', 'Energy profiles and catalysts'], ex: ['Determination of rate constant (7.5)', 'Reaction mechanism (7.6)'] },
    { t: 'Chemical Equilibrium', topics: ['Dynamic equilibrium and Kc', 'Le Chatelier’s principle', 'Solubility equilibria basics'], ex: ['Macroscopic vs microscopic events in equilibrium (8.3)', 'Dynamic equilibrium between physical states (8.4)', 'Conditions for equilibrium (8.5)', 'Relationships between equilibrium constants (8.9)', 'Industrial applications of chemical equilibrium (8.16)'] },
    { t: 'Acid-Base Chemistry', topics: ['Arrhenius concept and the pH scale', 'Acid–base titrations', 'Buffers basics'], ex: ['Brønsted–Lowry concept (9.1)', 'Lewis concept of acids and bases (9.2)', 'Salt hydrolysis (9.9)', 'Acid–base indicators (9.10)'] },
    { t: 'Electrochemistry', topics: ['Galvanic cells and cell notation', 'Electrolysis basics', 'Standard electrode potentials'], ex: ['Mass deposited during electrolysis (10.8)', 'Amount of substance produced during electrolysis (10.9)', 'Avogadro constant by the electrolytic method (10.10)', 'Applications of E° values (10.16)', 'Variation of E° with ion concentration (10.17)', 'Nernst equation (10.18)', 'Activity series of metals (10.19)', 'Feasibility of redox reactions (10.20)', 'Winkler method, BOD and DO (10.22)'] },
    { t: 'Hydrocarbons', topics: ['Alkanes: preparation and reactions', 'Alkenes and alkynes', 'Aromatic hydrocarbons basics'], ex: ['Conjugated dienes (11.9)', 'Isomerism (11.10)', 'Organic redox reactions (11.11)'] },
    { t: 'Nitrogen and Sulfur', topics: ['Occurrence and extraction of nitrogen', 'Ammonia and its compounds', 'Sulfur and its important compounds'], ex: ['Role of sulfur in organic synthesis (12.12)', 'Sulphuric acid (12.13)'] },
    { t: 'Halogens', topics: ['Trends in the halogen family', 'Chlorine and the hydrogen halides', 'Uses of halogens'], ex: ['Thermal stabilities of hydrogen halides (13.6)', 'Halide ions as reducing agents (13.7)', 'Halides with silver ion and aqueous ammonia (13.8)', 'Halides with concentrated sulphuric acid (13.9)', 'Chlorine with cold and hot aqueous sodium hydroxide (13.10)'] },
    { t: 'Atmosphere', nw: true, topics: ['Composition of the atmosphere', 'Greenhouse effect and climate', 'The ozone layer'], ex: ['Air quality, health and monitoring (14.8–14.13)', 'Strategies to reduce air pollution (14.14)', 'Laws and regulations related to the atmosphere (14.15)', 'Economic, social and political issues (14.16)'] },
    { t: 'Basic Separation Techniques', rm: true, topics: ['Filtration and crystallisation', 'Distillation techniques', 'Chromatography basics'] },
    { t: 'Lab Safety and Practical Skills', rm: true, topics: ['Laboratory safety rules', 'Basic laboratory techniques', 'Practical skills and measurements'] },
  ],
  physics: [
    { t: 'Measurements', topics: ['Precision and accuracy in measurement', 'Significant figures and uncertainties', 'Scalars and vectors in measurement'], ex: ['Physical quantities and their units (1.1)', 'International system of units (1.2)'] },
    { t: 'Force and Motion', topics: ['Newton’s laws of motion', 'Equations of motion in one dimension', 'Momentum and collisions in one dimension'], ex: ['Scalars (2.1)', 'Vectors (2.2)', 'Derivation of equations of motion by the graphical method', 'Elastic collision in two dimensions (2.10)', 'Inelastic collision in two dimensions (2.11)', 'Rocket propulsion (2.12)'] },
    { t: 'Circular and Rotational Motion', topics: ['Uniform circular motion', 'Angular displacement, velocity and acceleration', 'Torque and rotational equilibrium'], ex: ['Applications of centripetal force', 'Flywheel', 'The gyroscope'] },
    { t: 'Work, Energy and Power', topics: ['Power calculations', 'Conservation of mechanical energy', 'Work done by variable forces'], ex: ['Work done by a constant force (4.1)', 'Kinetic energy (4.5)'] },
    { t: 'Solids and Fluid Dynamics', nw: true, topics: ['Elasticity and Hooke’s law', 'Fluid flow and Bernoulli’s principle', 'Viscosity and surface tension'], ex: ['Classification of solids (5.1)', 'Determination of Young’s modulus of a wire (5.4)', 'Increase in flow velocity (5.10)', 'Real fluids are viscous fluids (5.15)', 'Superfluids (5.16)'] },
    { t: 'Heat and Thermodynamics', topics: ['First law of thermodynamics', 'Thermodynamic processes', 'Second law of thermodynamics basics'], ex: ['Assumptions of the kinetic theory of gases (6.1)', 'Heat engine (6.6)'] },
    { t: 'Waves and Vibrations', topics: ['Simple harmonic motion', 'Oscillations of springs and pendulums', 'Interference of waves'], ex: ['Waves (7.1)', 'Stationary waves and their formation (7.4)', 'Tuning musical instruments'] },
    { t: 'Physical Optics and Gravitational Waves', nw: true, topics: ['Polarization of light basics', 'Interference and diffraction', 'Gravitational waves'], ex: ['Types of polarization (8.2)', 'Optical activity', 'Space-time distortion and tidal forces'] },
    { t: 'Electrostatics and Current Electricity', topics: ['Electric field and electric potential', 'Capacitors and capacitance', 'Current electricity and Kirchhoff’s laws'], ex: ['Electric field lines', 'Applications of Gauss’s law', 'Motion of charged particles in a uniform electric field (9.7)', 'Path of a charged particle (9.8)', 'Shielding from an external electric field (9.9)', 'Use of a galvanometer (9.19)'] },
    { t: 'Electromagnetism', topics: ['Magnetic field due to a current', 'Force on moving charges and conductors', 'Electromagnetic induction'], ex: ['Magnetic flux linkage (10.3)', 'Velocity selector (10.5)', 'Lenz’s law (10.7)'] },
    { t: 'Special Theory of Relativity', topics: ['Postulates of special relativity', 'Length contraction and time dilation', 'Mass–energy equivalence'], ex: ['Space-time in relativity (11.5)'] },
    { t: 'Nuclear and Particle Physics', nw: true, topics: ['The atomic nucleus and nuclear forces', 'Radioactivity basics', 'Elementary particles'], ex: ['Conservation laws (12.8)', 'Most of the matter in the observable universe is plasma (12.10)', 'Theories about the forces between the masses of particles (12.11)', 'The Standard Model (12.12)'] },
  ],
  mathematics: [
    { t: 'Complex Numbers', topics: ['Algebra of complex numbers', 'Modulus and argument', 'Quadratic equations with complex roots'], ex: ['Polar form of a complex number (1.4.1) and operations in polar form', 'Complex numbers in the real world (1.5)', 'Exercise 1.5, Q2–22'] },
    { t: 'Functions and Graphs', topics: ['Types of functions', 'Graphical transformations', 'Inverse and composite functions'], ex: ['Real-life applications of functions (2.5)', 'Exercise 2.2, Q4–5'] },
    { t: 'Theory of Quadratic Functions', topics: ['Quadratic functions and parabolas', 'Vertex form and maximum/minimum values', 'Discriminant and nature of roots'], ex: ['Real-world problems of quadratic equations and inequalities (3.5)', 'Exercise 3.2, Q2–7'] },
    { t: 'Matrices and Determinants', topics: ['Matrix operations and types', 'Determinants and their properties', 'Inverse of a matrix'], ex: ['Elementary row operations on a matrix (4.6)', 'Echelon and reduced echelon forms (4.7)', 'Systems of non-homogeneous linear equations (4.8)', 'Systems of homogeneous linear equations (4.9)', 'Applications of matrices in the real world (4.10)', 'Exercise 4.3 (selected questions)'] },
    { t: 'Partial Fractions', topics: ['Proper and improper rational fractions', 'Partial fractions with distinct linear factors', 'Partial fractions with repeated factors'] },
    { t: 'Sequences and Series', topics: ['Arithmetic progressions', 'Geometric progressions', 'Sum formulas and infinite series'], ex: ['Arithmetico-geometric progression (6.8)', 'Real-life problems involving sequences and series (6.11)', 'Exercise 6.8 (complete) and Exercise 6.11 (complete)'] },
    { t: 'Permutations and Combinations', topics: ['Counting principles', 'Permutations and combinations', 'Selections and arrangements'], ex: ['Exercise 7.2: Q6, 9, 11', 'Exercise 7.3: Q9–11', 'Exercise 7.4: Q4–6, 17–18'] },
    { t: 'Mathematical Induction and Binomial Theorem', rm: true, topics: ['Principle of mathematical induction', 'Binomial theorem and coefficients', 'Applications of induction'] },
    { t: 'Division of Polynomials', topics: ['Polynomial division', 'Remainder and factor theorems', 'Synthetic division'] },
    { t: 'Trigonometric Identities', topics: ['Fundamental trigonometric identities', 'Sum and difference formulas', 'Double-angle identities'], ex: ['Triple-angle identities (10.6)', 'Exercise 10.3 (selected) and Exercise 10.4, Q6–10'] },
    { t: 'Trigonometric Functions and Their Graphs', topics: ['Trigonometric functions and quadrants', 'Periodicity and amplitude', 'Inverse trigonometric functions'], ex: ['Graphs of trigonometric functions: y = sin x, y = cos x, y = tan x (11.4.1–11.4.4)', 'Exercise 11.2 (complete)'] },
    { t: 'Limit and Continuity', nw: true, topics: ['Limits and continuity basics', 'One-sided limits', 'Limits of algebraic functions'], ex: ['Transcendental functions in real-world limit problems (12.4)', 'Exercise 12.3 (complete)'] },
    { t: 'Differentiation', nw: true, topics: ['Derivative as rate of change', 'Differentiation rules', 'The chain rule'], ex: ['Applications of differentiation (13.7)', 'Exercise 13.3 (complete)'] },
    { t: 'Vectors in Space', nw: true, topics: ['Vectors in three dimensions', 'Dot and cross products', 'Equations of lines and planes'], ex: ['Scalar triple product (14.4)', 'Exercise 14.4 (complete)'] },
  ],
  'computer-science': [
    { t: 'Introduction to Software Development', nw: true, topics: ['Software development life cycle', 'Programming paradigms basics', 'Software quality and testing overview'], ex: ['Graphical representation of software systems (1.5)'] },
    { t: 'Python Programming', topics: ['Python basics: variables and data types', 'Control structures and functions', 'Lists, strings and file handling'], ex: ['Object-oriented programming in Python (2.8)', 'Advanced Python concepts (2.9)', 'Testing and debugging in Python (2.10)'] },
    { t: 'Algorithms and Problem Solving', topics: ['Algorithm design steps', 'Flowcharts and pseudocode', 'Searching and sorting algorithms'], ex: ['Complexity classes: P, NP, NP-hard and NP-complete (3.3.3)'] },
    { t: 'Computational Structure', topics: ['Number systems and data representation', 'Logic gates and Boolean algebra', 'Computer organisation basics'] },
    { t: 'Data Analysis', topics: ['Data collection and cleaning', 'Descriptive statistics for data', 'Visualising data basics'], ex: ['Building statistical models (5.3)', 'Boxplots (5.4.1.5)'] },
    { t: 'Emerging Technologies', nw: true, topics: ['Cloud computing', 'Internet of Things basics', 'Artificial intelligence applications'], ex: ['Introduction to blockchain technology (6.4)', 'Applications and implications of blockchain (6.5)'] },
    { t: 'Legal and Ethical Aspects of Computing System', topics: ['Cyber laws and digital rights', 'Ethics in computing', 'Privacy and security awareness'], ex: ['The digital divide and its impacts (7.3)'] },
    { t: 'Online Research and Digital Literacy', topics: ['Online research strategies', 'Evaluating digital information', 'Digital communication skills'] },
    { t: 'Entrepreneurship in Digital Age', nw: true, topics: ['Digital business models', 'Online marketing basics', 'Starting a digital venture'], ex: ['Financial concepts for business (9.5)'] },
  ],
  statistics: [
    { t: 'Introduction to Statistics', topics: ['Data and variables', 'Population and sample', 'Branches of statistics'] },
    { t: 'Representation of Data', topics: ['Frequency tables', 'Graphical representation of data', 'Cumulative frequency curves'] },
    { t: 'Measures of Location', topics: ['Mean, median and mode', 'Quartiles and percentiles', 'Geometric and harmonic means'] },
    { t: 'Measures of Dispersion', topics: ['Range and mean deviation', 'Variance and standard deviation', 'Coefficient of variation'] },
    { t: 'Index Numbers', topics: ['Price index numbers', 'Quantity index numbers', 'Weighted index numbers'] },
    { t: 'Probability', topics: ['Sample spaces and events', 'Addition and multiplication laws', 'Conditional probability'] },
    { t: 'Random Variables', topics: ['Discrete and continuous variables', 'Expected value', 'Variance of a random variable'] },
    { t: 'Probability Distributions', topics: ['Probability distribution functions', 'Properties of distributions', 'Cumulative distribution functions'] },
    { t: 'Binomial and Hypergeometric Probability Distribution', topics: ['Binomial distribution', 'Hypergeometric distribution', 'Mean and variance of the binomial distribution'] },
  ],
};

/* ---- Class 12 — real PCTB/PECTAA textbooks (Revised National Curriculum 2023) ----
   Chapter titles verified Dec 2026 against book listings (ilmkidunya) and PrepSure's
   reproduction of PECTAA Notification PECTAA/C&C Unit/2026/1258 (14 Nov 2026) for BISE 2027
   exclusions. Printed chapter numbering continues from Class 11 (Biology 13-25, Chemistry
   17-33, Physics 13-21); Zekâ numbers them 1..n within the book. Statistics Class 12 has no
   notified deletions (full book examinable). Same session semantics as Classes 9-11.
   See docs/CLASS12-PUNJAB-2026-27.md. */
const C12: Partial<Record<SubjectId, Raw27[]>> = {
  biology: [
    { t: 'Thermoregulation and Osmoregulation', topics: ['Homeostasis and feedback mechanisms', 'Thermoregulation in mammals', 'Osmoregulation in aquatic animals'], ex: ['Basic mechanism of homeostasis (13.1.1)', 'Nature of excretory products in relation to habitat (13.2.3)', 'Inquisitive questions (complete section)'] },
    { t: 'Human Urinary System', topics: ['Kidney structure and the nephron', 'Urine formation: filtration, reabsorption and secretion', 'Regulation of kidney function'], ex: ['Disorders of the urinary tract (14.3)', 'Inquisitive questions (complete section)'] },
    { t: 'Human Nervous System', topics: ['Neurons and nerve impulse conduction', 'Brain and spinal cord structure', 'The autonomic nervous system'], ex: ['Table: twelve pairs of cranial nerves and their functions', 'Table: effects of the autonomic nervous system on body parts', 'Receptors in the human body (15.6)', 'Effects of drugs on nervous coordination (15.7)', 'Disorders of the nervous system (15.8)', 'Diagnostic tests for nervous disorders (15.9)', 'Inquisitive questions (complete section)'] },
    { t: 'Human Endocrine System', topics: ['Pituitary and thyroid hormones', 'Adrenal and pancreatic hormones', 'Hormonal coordination overview'], ex: ['Chemical nature of hormones (16.1.1)', 'Artificially synthesized steroids (box)', 'Other endocrine glands and tissues (16.2.8)', 'Feedback mechanism in the endocrine system (16.3)', 'Inquisitive questions (complete section)'] },
    { t: 'Human Reproductive System', topics: ['Male and female reproductive systems', 'Gametogenesis', 'Fertilisation and early development'], ex: ['Inquisitive questions (complete section)'] },
    { t: 'Inheritance', topics: ['Mendel’s laws and crosses', 'Linkage and recombination', 'Sex-linked inheritance'], ex: ['Limitations to the law of independent assortment (18.2.1)', 'Inheritance and mathematical probabilities (18.2.2)', 'Polygenic inheritance and epistasis (18.5)', 'Sex-limited and sex-influenced traits (18.8.3)', 'Inquisitive questions (complete section)'] },
    { t: 'Chromosomes and DNA', topics: ['DNA replication', 'Transcription and translation', 'Mutations and gene regulation basics'], ex: ['Difference between DNA replication in prokaryotes and eukaryotes', 'Stability and variability in DNA', 'Regulating gene expression (19.7)', 'Minor mutations in humans (box)', 'Possible ways to treat genetic diseases (box)', 'Inquisitive questions (complete section)'] },
    { t: 'Biotechnology', topics: ['Recombinant DNA technology', 'PCR and cloning basics', 'Applications in medicine and agriculture'], ex: ['Genetically modified organisms (20.4)', 'Inquisitive questions (complete section)'] },
    { t: 'Immunity', topics: ['Innate and adaptive immunity', 'Antibodies and antigens', 'Vaccination and immune memory'], ex: ['Cell-mediated and antibody-mediated immunity (21.3.2)', 'Inquisitive questions (complete section)'] },
    { t: 'Biostatistics', rm: true, topics: ['Data handling in biology', 'Graphs and frequency distributions', 'Basic statistical tests'] },
    { t: 'Pharmacology', nw: true, topics: ['How drugs act on the body', 'Drug development basics', 'Antibiotics and vaccines overview'], ex: ['Monoclonal antibodies (23.4)', 'Inquisitive questions (complete section)'] },
    { t: 'Evolution', topics: ['Mechanisms of evolution', 'Speciation', 'Human evolution'], ex: ['Evidences of evolution (24.3)', 'Inquisitive questions (complete section)'] },
    { t: 'Ecology', topics: ['Ecosystem structure and energy flow', 'Population ecology basics', 'Biogeochemical cycles'], ex: ['Levels of ecological organization (25.1)', 'Characteristics of population (25.4)', 'Important ecosystems of Pakistan (25.6)', 'Inquisitive questions (complete section)'] },
  ],
  chemistry: [
    { t: 'Group 2 Elements', topics: ['Reactivity trends in Group 2', 'Oxides and hydroxides of Group 2 elements', 'Diagonal relationships basics'], ex: ['Solubility of Group 2 sulphates and hydroxides (17.5)', 'Complex ion formation (17.6)', 'Uses of Group 2 compounds (17.8)'] },
    { t: 'Transition Metals', topics: ['Properties of transition metals', 'Transition metal compounds and colours', 'Catalytic properties of transition metals'], ex: ['Stereoisomerism in transition metal complexes (18.9)', 'Redox reactions of transition metals (18.10)'] },
    { t: 'Basics of Organic Chemistry', topics: ['Organic bonding and functional groups', 'Types of reactions in organic chemistry', 'Inductive and resonance effects basics'], ex: ['Mechanisms of chemical reactions (19.8)', 'Isomerism (19.9)', 'Stereochemistry in drug development (19.10)'] },
    { t: 'Aromatic Hydrocarbons', topics: ['Benzene structure and aromaticity', 'Electrophilic substitution basics', 'Uses of aromatic hydrocarbons'], ex: ['Comparison of the reactivity of benzene with alkanes and alkenes (20.3)', 'Other reactions of benzene (20.6)'] },
    { t: 'Halogenoalkanes', topics: ['Nucleophilic substitution reactions', 'Elimination reactions basics', 'Halogenoalkanes overview'], ex: ['Examples of reactions of halogenoalkanes (21.4)', 'Halogenoarenes (21.5)'] },
    { t: 'Hydroxy Compounds', topics: ['Alcohols: preparation and reactions', 'Phenols: preparation and properties', 'Ethers basics'], ex: ['Acidity of alcohols and phenols (22.2)', 'Reactions of the aromatic ring in phenols (22.6.2)'] },
    { t: 'Carbonyl Compounds and Carboxylic Acids', topics: ['Aldehydes and ketones: reactions', 'Carboxylic acids: properties and reactions', 'Acid derivatives basics'], ex: ['Oxidation of aldehydes and ketones (23.3)', 'Acyl chlorides (23.8)', 'Hydrolysis of acyl, alkyl and aryl chlorides (23.9)'] },
    { t: 'Organic Nitrogen Compounds', topics: ['Amines: classification and preparation basics', 'Diazonium salts and coupling', 'Nitro compounds basics'], ex: ['Distinction between primary and secondary amines (24.3.2)', 'Reactions of phenyl amines (24.3.3)', 'Alkanenitriles (24.4)', 'Amides (24.5)'] },
    { t: 'Organic Synthesis', topics: ['Multi-step synthesis planning', 'Synthesis of everyday organic compounds', 'Green chemistry in synthesis basics'], ex: ['Retrosynthesis and synthesis of some compounds (25.2)', 'Synthesis of pharmaceutical products (25.3)', 'Use of artificial intelligence in drug design (25.4)'] },
    { t: 'Polymers', topics: ['Addition and condensation polymerization', 'Thermoplastics and thermosets', 'Polymers in daily life'], ex: ['Nylon (26.2)', 'Identifying polymer type, repeat unit and monomers (26.3)', 'Challenge of non-degradable polymers (26.5)', 'Polymers in artificial organs (26.6)'] },
    { t: 'Biochemistry', topics: ['Carbohydrates: structure and tests', 'Proteins and amino acids', 'Lipids basics'], ex: ['Nutritional importance of carbohydrates (27.1.1)', 'Biological functions of proteins (27.2.2)', 'Enzymes as biocatalysts (27.3)', 'Nutritional and biological importance of lipids (27.4.4)', 'Nucleic acids (27.5)', 'Minerals (27.6)'] },
    { t: 'Chromatography', topics: ['Principles of separation techniques', 'Paper and column chromatography', 'Thin-layer chromatography'], ex: ['Gas chromatography (28.4)'] },
    { t: 'Spectroscopy-1', nw: true, topics: ['The electromagnetic spectrum and spectroscopy', 'Infrared spectroscopy basics', 'Interpreting simple spectra'], ex: ['Index of hydrogen deficiency (29.1)', 'Atomic spectrum (29.2)', 'Mass spectrometry (29.6)'] },
    { t: 'Spectroscopy-2 NMR', nw: true, topics: ['1H NMR spectroscopy', 'Chemical shift and splitting basics', 'Interpreting NMR data'], ex: ['13C NMR spectroscopy (30.7)'] },
    { t: 'Materials and Energy', nw: true, topics: ['Classification of materials', 'Nanomaterials basics', 'Energy from chemical resources'], ex: ['Toxicity and recycling in material science (31.2)', 'Energy density and specific energy (31.7)', 'Solar energy and photovoltaic cells (31.8)'] },
    { t: 'Medicine, Agriculture and Industry', nw: true, topics: ['Chemistry of medicines basics', 'Fertilizers and crop protection', 'Industrial chemistry basics'], ex: ['Therapeutic index and therapeutic windows (32.1)', 'Opiates and opioid receptors (32.3.2)', 'Challenges in treating viral infections (32.4)', 'Effect of climate change on crops (32.8)', 'Genetic engineering (32.9)', 'Applications of industrial chemistry (32.13)', 'Safety measures and precautions (32.14)'] },
    { t: 'Water', topics: ['Hardness of water and softening', 'Water purification methods', 'Water quality testing basics'], ex: ['Water pollution due to human activities (33.4)', 'Effect of water pollution on the environment (33.5)', 'Protection and conservation of water resources (33.7)', 'Rules and regulations regarding water pollution and conservation (33.8)'] },
  ],
  physics: [
    { t: 'Thermal Physics', topics: ['Temperature scales and thermal expansion', 'Heat transfer and specific heat basics', 'Calorimetry basics'], ex: ['Stellar evolution (13.6)'] },
    { t: 'Simple Harmonic Motion', topics: ['SHM equations and characteristics', 'Energy in simple harmonic motion', 'Forced oscillations and resonance basics'], ex: ['SHM and uniform circular motion (14.4)', 'Graphical representation of SHM (14.6)', 'Sharpness of resonance (14.11)'] },
    { t: 'Physical Optics', topics: ['Interference: Young’s double-slit experiment', 'Diffraction and polarization basics', 'Optical instruments overview'], ex: ['Interference of microwaves (15.4)', 'Newton’s rings (15.7)', 'Diffraction grating (15.8)'] },
    { t: 'Electrostatics', topics: ['Electric field and Gauss’s law basics', 'Capacitors and capacitance', 'Dielectrics basics'], ex: ['Combined capacitance of capacitors (16.6)', 'Exponential decay of a discharging capacitor through a resistor (16.9)'] },
    { t: 'Alternating Current', topics: ['AC fundamentals and phasors', 'Series RLC circuits and resonance', 'Power in AC circuits'], ex: ['AC through an RC-series circuit (17.10)', 'AC through an RL-series circuit (17.11)', 'Rectification (17.12)'] },
    { t: 'Quantum Physics', nw: true, topics: ['The photoelectric effect', 'The Bohr model of the atom', 'Matter waves basics'], ex: ['Wave–particle duality (18.5)', 'Electron microscope (18.6)', 'Atomic spectra (18.7)'] },
    { t: 'Nuclear and Particle Physics', topics: ['Nuclear structure and binding energy', 'Radioactive decay and half-life', 'Particle physics basics'], ex: ['Nuclear reactor (19.3)', 'Radioactive tracers (19.6)', 'Annihilation reactions (19.7)'] },
    { t: 'Medical Physics', nw: true, topics: ['X-rays in medicine', 'Ultrasound and imaging basics', 'Radiation safety in medicine'], ex: ['Computed tomography (CT) scanning (20.4)', 'Positron emission tomography (PET) scanning (20.5)'] },
    { t: 'Space and Environment', topics: ['Stars and the stellar life cycle overview', 'The solar system and satellites', 'Environment and space exploration'], ex: ['Emission and absorption spectra from different stars (21.6)', 'Cosmic redshift: evidence for an expanding universe (21.7)', 'Ocean currents and wind patterns (21.10)', 'Satellite remote sensing (21.15)'] },
  ],
  mathematics: [
    { t: 'Graphical Representation of Functions', nw: true, topics: ['Exponential functions', 'Logarithmic functions and their graphs', 'Inverse functions basics'], ex: ['Strictly increasing/decreasing exponential functions (1.4)', 'Horizontal asymptote of the exponential function', 'Graphs of hyperbolic functions (1.5.2)', 'Graphical behaviour of logarithmic functions (1.6.1)', 'Solving exponential and logarithmic equations — Example 20', 'Real-life applications of exponential and logarithmic functions (1.11)'] },
    { t: 'Further Differentiation', topics: ['Implicit differentiation', 'Parametric differentiation', 'Higher-order derivatives'], ex: ['Exercise 2.3: Q2, Q6', 'Exercise 2.4 (selected parts)', 'Exercise 2.5 (selected parts)', 'Exercise 2.6 (selected parts)', 'Exercise 2.7: Q1, 4, 5, 7'] },
    { t: 'Integration', topics: ['Indefinite integration methods', 'Integration by substitution', 'Area under curves basics'], ex: ['Examples 11–12', 'Integration by parts — Examples 35, 38, 39', 'Definite integral and its properties — Examples 49–56', 'Selected exercise questions (Ex 3.1–3.7)'] },
    { t: 'Differential Equations', topics: ['First-order differential equations', 'Separation of variables', 'Solving simple differential equations'], ex: ['Real-life applications of first-order differential equations (4.5)', 'Exercise 4.1 (selected questions) and Exercise 4.3, Q5–10'] },
    { t: 'Analytical Geometry', topics: ['Coordinate geometry revision', 'Equations of straight lines', 'Distance and midpoint formulas'], ex: ['Exercise 5.1 (selected questions)', 'Exercise 5.2: Q6, 7, 9', 'Exercise 5.3: Q11, 12'] },
    { t: 'Conics', topics: ['The circle: equation and properties', 'Parabola, ellipse and hyperbola basics', 'Tangent and normal to a conic overview'], ex: ['Examples 8–9 (the circle)', 'Example 14 (tangent and normal to a conic)', 'Selected exercise questions (Ex 6.1–6.6)'] },
    { t: 'Kinematics', topics: ['Displacement, velocity and acceleration', 'Equations of motion using calculus', 'Motion under gravity basics'], ex: ['Exercise 7, Q1–5'] },
    { t: 'Numerical Solutions of Nonlinear Equations', nw: true, topics: ['The bisection method', 'The Newton–Raphson method', 'Fixed-point iteration basics'], ex: ['Exercise 8.2 (selected parts)', 'Exercise 8.3: Q1, 2, 7, 8', 'Exercise 8.4 (complete)'] },
    { t: 'Inverse Trigonometric Functions and Their Graphs', topics: ['Inverse trig functions and their domains', 'Properties of inverse trigonometric functions', 'Solving inverse trig equations'], ex: ['Graphs of inverse trigonometric functions (9.1, Figures 9.1–9.15)', 'Exercise 9.2 (selected questions)'] },
    { t: 'Solution of Trigonometric Equations', topics: ['Solving basic trigonometric equations', 'General solutions', 'Trig equations using identities'], ex: ['Exercise 10.1: Q14, 19–24', 'Exercise 10.2, Q1–5'] },
    { t: 'Vector Valued Functions and Their Derivatives', nw: true, topics: ['Vector-valued functions', 'Derivatives of vector functions', 'Motion in space basics'], ex: ['Exercise 11.3 (complete)'] },
  ],
  'computer-science': [
    { t: 'Computer Networks', topics: ['Network types and topologies', 'OSI and TCP/IP models basics', 'Network devices and protocols'], ex: ['Home network setup, Wi-Fi security and router configuration', 'Network diagnostic tools and commands', 'Network load balancing', 'Usability and security trade-offs'] },
    { t: 'Computational Thinking and Algorithms', topics: ['Computational thinking skills', 'Algorithm analysis basics', 'Logic and reasoning in algorithms'], ex: ['Applying predicate logic to real-world problems', 'Logic-based reasoning and inference'] },
    { t: 'Object-Oriented Programming using Python', topics: ['Classes and objects', 'Inheritance', 'Encapsulation basics'], ex: ['Polymorphism'] },
    { t: 'Development of Graphical User Interface (GUI)', topics: ['GUI design principles', 'Event-driven programming basics', 'Widgets and layouts overview'], ex: ['Graphical user interface development with Tkinter', 'Exercise MCQs 1–9, short questions 1–8 and long questions 1–7'] },
    { t: 'Code Testing and Debugging', rm: true, topics: ['Software testing basics', 'Debugging strategies', 'Code review practices'] },
    { t: 'Data and Analytics', nw: true, topics: ['Data preprocessing for analytics', 'Exploratory data analysis', 'Machine learning basics'], ex: ['Validation and model improvement', 'Predictive modeling and causality', 'Machine learning tools and platforms'] },
    { t: 'Hypothesis Testing', nw: true, topics: ['Hypotheses and significance', 'Tests for means and proportions', 'Interpreting test results'], ex: ['Data visualization for hypothesis testing'] },
    { t: 'Applications of Computer Science', topics: ['Computing in medicine and education', 'AI applications in daily life', 'Computing in industry'], ex: ['Ethical and cultural implications of AI systems'] },
    { t: 'Cybersecurity and Safe Digital Collaboration', nw: true, topics: ['Cyber threats and protection', 'Safe online collaboration', 'Data privacy basics'], ex: ['Digital collaboration and equity in computing', 'Ethical, legal and environmental impacts of computing'] },
  ],
  statistics: [
    { t: 'Normal Distribution', topics: ['The normal curve and its properties', 'The standard normal distribution', 'Areas under the normal curve'] },
    { t: 'Sampling Techniques', topics: ['Sampling methods', 'Simple random sampling', 'Sampling distributions basics'] },
    { t: 'Estimation', topics: ['Point estimation', 'Interval estimation', 'Confidence intervals basics'] },
    { t: 'Hypothesis Testing', topics: ['Null and alternative hypotheses', 'Level of significance', 'The test procedure basics'] },
    { t: 'Simple Linear Regression', topics: ['The regression line equation', 'The least-squares method', 'Prediction using regression'] },
    { t: 'Association', topics: ['Association of attributes', '2×2 contingency tables', 'Measures of association'] },
    { t: 'Analysis of Time Series', topics: ['Components of a time series', 'Trend analysis basics', 'Seasonal variation basics'] },
    { t: 'Orientation of Computers', topics: ['Computer fundamentals for statistics', 'Statistical software basics', 'Data handling with computers'] },
  ],
};

const REAL: Partial<Record<number, Partial<Record<SubjectId, Raw27[]>>>> = { 9: C9, 10: C10, 11: C11, 12: C12 };

export const SESSIONS = ['2026-27', '2025-26'] as const;
export type SyllabusSession = (typeof SESSIONS)[number];

export function buildTextbooks(boardId = 'punjab', session: SyllabusSession = '2026-27'): Textbook[] {
  const out: Textbook[] = [];
  for (const cls of CLASSES)
    for (const s of SUBJECTS)
      out.push({
        id: `${boardId}-${session}-${cls}-${s.id}`,
        boardId,
        session,
        classLevel: cls,
        subjectId: s.id,
        title: `${s.name} — Class ${cls}`,
        edition: session === '2026-27'
          ? cls === 9
            ? '2026–27 PECTAA New Syllabus — PCTB textbook · BISE 2027 smart syllabus (Notif. 1238)'
            : cls === 10
              ? '2026–27 PECTAA New Syllabus — PCTB textbook · BISE 2027 smart syllabus (Notif. 1266)'
              : cls === 11
                ? '2026–27 PECTAA New Syllabus — PCTB textbook · BISE 2027 smart syllabus (Notif. 1239)'
                : cls === 12
                  ? '2026–27 PECTAA New Syllabus — PCTB textbook · BISE 2027 smart syllabus (Notif. 1258)'
              : '2026–27 PECTAA New Syllabus — Punjab Textbook Board'
          : '2025–26 Punjab Textbook Board',
        publisher: 'Punjab Textbook Board',
      });
  return out;
}

const mkTopics = (tbId: string, chNum: number, title: string, topics: string[], i: number): Topic[] =>
  topics.map((t, j) => ({
    id: `${tbId}-ch${chNum}-t${j + 1}`,
    title: t,
    minutes: 25 + ((i * 3 + j * 7) % 20),
    outcomes: [
      `Define and explain “${t.toLowerCase()}” in the context of ${title.toLowerCase()}.`,
      `Apply the concept of ${t.toLowerCase()} to board-style questions.`,
      `Identify common misconceptions about ${t.toLowerCase()}.`,
    ],
  }));

export function buildChapters(textbooks: Textbook[]): Chapter[] {
  const out: Chapter[] = [];
  for (const tb of textbooks) {
    const is26 = tb.session === '2026-27';
    // Class 9: real PCTB book structure (both sessions — books effective 2025–26);
    // PECTAA 2026–27 smart-syllabus exclusions/removals flagged only for 2026–27.
    const real = REAL[tb.classLevel]?.[tb.subjectId];
    if (real) {
      const notif = tb.classLevel === 12 ? '1258, 14 Nov 2026' : tb.classLevel === 11 ? '1239, 6 Nov 2026' : tb.classLevel === 10 ? '1266, 20 Nov 2026' : '1238, 6 Nov 2026';
      real.forEach((r, i) => {
        out.push({
          id: `${tb.id}-ch${i + 1}`,
          textbookId: tb.id,
          number: i + 1,
          title: r.t,
          published: true,
          isNew: is26 && !!r.nw,
          removedFromExam: is26 && !!r.rm,
          excludedTopics: is26 && !r.rm && r.ex?.length ? [...r.ex] : undefined,
          revisedNote: is26
            ? r.rm
              ? `Removed entirely from the BISE 2027 scope by the PECTAA 2026–27 smart syllabus (Notification PECTAA/C&C Unit/2026/${notif}). The chapter remains in the PCTB textbook — read it for understanding; it will not be asked in the 2027 board paper.`
              : r.ex?.length
                ? `2026–27 smart syllabus (PECTAA Notification ${notif}): the excluded topics listed for this chapter — and specific exercise questions — will not be asked in BISE 2027. Everything else in the chapter remains examinable.`
                : `2026–27 (PECTAA smart syllabus, Notification ${notif}): no section of this chapter is excluded, though specific exercise questions are. Everything in this chapter remains examinable.`
            : undefined,
          topics: mkTopics(tb.id, i + 1, r.t, r.topics, i),
        });
      });
      continue;
    }
    const raw = C[`${tb.classLevel}-${tb.subjectId}`] ?? [];
    // Statistics in Class 9 is not a separate BISE paper in Punjab — label honestly as a foundation bridge.
    const statsBridge = (tb.classLevel === 9 || tb.classLevel === 10) && tb.subjectId === 'statistics' && is26;
    raw.forEach(([title, topics], i) => {
      const flag = (i + tb.classLevel) % 5 === 0;
      const revised = (i + tb.classLevel) % 3 === 0;
      out.push({
        id: `${tb.id}-ch${i + 1}`,
        textbookId: tb.id,
        number: i + 1,
        title,
        published: true,
        isNew: is26 && !statsBridge && flag,
        revisedNote: statsBridge
          ? `Foundation module: Statistics is not a separate Class ${tb.classLevel} BISE paper in Punjab (it begins in Class 11). This bridge content supports the Mathematics Information Handling chapter and data skills across Class ${tb.classLevel} science subjects.`
          : is26 && revised
            ? 'Revised for 2026–27 (PECTAA): SLOs rewritten toward conceptual understanding, application and competency-based assessment; rote-heavy content reduced. Seed alignment — administrators: replace with the official scheme of studies via Admin → Curriculum import.'
            : undefined,
        topics: mkTopics(tb.id, i + 1, title, topics, i),
      });
    });
  }
  return out;
}

/* Key definitions — the tutor's grounded knowledge base (RAG source, PRD §8). */
export const DEFINITIONS: Definition[] = [
  { term: 'Newton’s second law', urdu: 'نیوٹن کا دوسرا قانون', subjectId: 'physics', chapterTitle: 'Force and Motion', definition: 'The acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass. Formula: F = ma, where F is net force (newton), m is mass (kg) and a is acceleration (m/s²).', example: 'A 2 kg trolley pushed with 10 N accelerates at a = F/m = 5 m/s².' },
  { term: 'Momentum', urdu: 'مومنٹم', subjectId: 'physics', chapterTitle: 'Force and Motion', definition: 'Momentum is the product of mass and velocity of a body: p = mv. Its unit is kg·m/s. Total momentum is conserved in collisions when no external force acts.', example: 'A 1.5 kg ball moving at 4 m/s has momentum 6 kg·m/s.' },
  { term: 'Work', urdu: 'کام', subjectId: 'physics', chapterTitle: 'Work, Energy and Power', definition: 'Work is done when a force causes displacement along its direction: W = F × d × cosθ. Unit is the joule (J).', example: 'Lifting a 10 N load by 2 m does 20 J of work.' },
  { term: 'Ohm’s law', urdu: 'اوم کا قانون', subjectId: 'physics', chapterTitle: 'Electricity', definition: 'For a conductor at constant temperature, the current through it is directly proportional to the potential difference across it: V = IR. Resistance R is measured in ohms (Ω).' },
  { term: 'Acceleration', urdu: 'اسراع', subjectId: 'physics', chapterTitle: 'Force and Motion', definition: 'Acceleration is the rate of change of velocity: a = (v − u)/t. Unit is m/s².' },
  { term: 'Kinetic energy', urdu: 'حرکی توانائی', subjectId: 'physics', chapterTitle: 'Work, Energy and Power', definition: 'Energy possessed by a moving body: Ek = ½mv². Unit is the joule.', example: 'A 2 kg object at 3 m/s has Ek = ½×2×9 = 9 J.' },
  { term: 'Pressure', urdu: 'دباؤ', subjectId: 'physics', chapterTitle: 'Solids and Fluid Dynamics', definition: 'Pressure is force per unit area: P = F/A. Its SI unit is the pascal (Pa). Liquids exert pressure that increases with depth.' },
  { term: 'Mole', urdu: 'مول', subjectId: 'chemistry', chapterTitle: 'Stoichiometry', definition: 'One mole is the amount of substance containing 6.022×10²³ particles (Avogadro’s number). Molar mass in grams numerically equals relative formula mass.', example: '180 g of glucose (M = 180 g/mol) is exactly 1 mole.' },
  { term: 'Covalent bond', urdu: 'اشتراکی بندھن', subjectId: 'chemistry', chapterTitle: 'Chemical Bonding', definition: 'A bond formed by sharing a pair of electrons between two atoms. Examples: H₂, CH₄ and H₂O. Covalent compounds generally have low melting points and do not conduct electricity.' },
  { term: 'Ionic bond', urdu: 'آئنک بندھن', subjectId: 'chemistry', chapterTitle: 'Chemical Bonding', definition: 'A bond formed by complete transfer of electrons from a metal to a non-metal, producing oppositely charged ions. Ionic compounds have high melting points and conduct electricity when molten or dissolved.' },
  { term: 'Acid', urdu: 'تیزاب', subjectId: 'chemistry', chapterTitle: 'Salts', definition: 'An acid is a substance that produces H⁺ ions in aqueous solution (Arrhenius definition) or donates a proton (Brønsted–Lowry). Acids turn blue litmus red and have pH below 7.' },
  { term: 'Oxidation', urdu: 'آکسیڈیشن', subjectId: 'chemistry', chapterTitle: 'Electrochemistry', definition: 'Loss of electrons (increase in oxidation number). The reverse, gain of electrons, is reduction. Oxidation and reduction always occur together (redox).' },
  { term: 'Equilibrium constant (Kc)', urdu: 'توازنِ مستقل', subjectId: 'chemistry', chapterTitle: 'Chemical Equilibrium', definition: 'For aA + bB ⇌ cC + dD, Kc = [C]ᶜ[D]ᵈ / [A]ᵃ[B]ᵇ at a given temperature. Le Chatelier’s principle predicts how equilibrium shifts when conditions change.' },
  { term: 'Cell', urdu: 'خلیہ', subjectId: 'biology', chapterTitle: 'The Cell', definition: 'The cell is the smallest structural and functional unit of life. All living organisms are made of one or more cells; the cell controls its activities through organelles such as the nucleus, mitochondria and ribosomes.' },
  { term: 'Enzyme', urdu: 'انزائم', subjectId: 'biology', chapterTitle: 'Enzymes', definition: 'Enzymes are biological catalysts, mostly proteins, that speed up reactions by lowering activation energy. They are specific to their substrate and work best at an optimum temperature and pH.' },
  { term: 'Photosynthesis', urdu: 'ضوائی ترکیب', subjectId: 'biology', chapterTitle: 'Bioenergetics', definition: 'The process by which green plants convert light energy, water and carbon dioxide into glucose and oxygen: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. It takes place in chloroplasts.', example: 'The oxygen we breathe comes mainly from photosynthesis in plants and phytoplankton.' },
  { term: 'Mitosis', urdu: 'مائٹوسس', subjectId: 'biology', chapterTitle: 'Cell Cycle', definition: 'Cell division producing two genetically identical daughter cells, used for growth and repair. Main stages: prophase, metaphase, anaphase and telophase.' },
  { term: 'DNA', urdu: 'ڈی این اے', subjectId: 'biology', chapterTitle: 'Inheritance', definition: 'Deoxyribonucleic acid is the double-helix molecule carrying genetic instructions. Its sequence of bases (A, T, C, G) codes for proteins through transcription and translation.' },
  { term: 'Quadratic formula', urdu: 'دو درجے کا فارمولا', subjectId: 'mathematics', chapterTitle: 'Theory of Quadratic Functions', definition: 'For ax² + bx + c = 0 (a ≠ 0), the solutions are x = (−b ± √(b² − 4ac)) / 2a. The discriminant b² − 4ac tells us whether roots are real and distinct, equal, or complex.', example: 'x² − 5x + 6 = 0 → x = (5 ± √1)/2 → x = 3 or x = 2.' },
  { term: 'Differentiation', urdu: 'تفریق', subjectId: 'mathematics', chapterTitle: 'Differentiation', definition: 'Differentiation finds the instantaneous rate of change (derivative) of a function. Power rule: d/dx(xⁿ) = nxⁿ⁻¹. Geometrically the derivative at a point is the gradient of the tangent.', example: 'If y = x³, then dy/dx = 3x².' },
  { term: 'Integration', urdu: 'انtegration', subjectId: 'mathematics', chapterTitle: 'Integration', definition: 'Integration is the reverse of differentiation (antiderivative). ∫xⁿ dx = xⁿ⁺¹/(n+1) + C. Definite integrals give area under a curve.', example: '∫2x dx = x² + C.' },
  { term: 'Trigonometric identity', urdu: 'مثلثیاتی شناخت', subjectId: 'mathematics', chapterTitle: 'Trigonometric Identities', definition: 'An equation involving trigonometric functions that is true for all values of the angle, e.g. sin²θ + cos²θ = 1, derived from Pythagoras’ theorem.' },
  { term: 'Algorithm', urdu: 'الگورتھم', subjectId: 'computer-science', chapterTitle: 'Python Programming', definition: 'A finite, step-by-step sequence of unambiguous instructions for solving a problem. A good algorithm is correct, finite, efficient and independent of any one programming language.' },
  { term: 'Binary number system', urdu: 'بائنری نمبر سسٹم', subjectId: 'computer-science', chapterTitle: 'Data Representation', definition: 'A base-2 number system using only digits 0 and 1. Each binary digit is a bit. Computers use binary because electronic components reliably represent two states.', example: 'Decimal 13 = binary 1101 (8 + 4 + 0 + 1).' },
  { term: 'Variable (programming)', urdu: 'متغیر', subjectId: 'computer-science', chapterTitle: 'Python Programming', definition: 'A named storage location whose value can change while a program runs. Its data type (integer, float, string, Boolean) determines what values it can hold and which operations are allowed.' },
  { term: 'Mean', urdu: 'اوسط', subjectId: 'statistics', chapterTitle: 'Measures of Central Tendency', definition: 'The arithmetic mean is the sum of all observations divided by their count: x̄ = Σx/n. It is sensitive to extreme values, unlike the median.' },
  { term: 'Standard deviation', urdu: 'معیاری انحراف', subjectId: 'statistics', chapterTitle: 'Measures of Dispersion', definition: 'A measure of spread: the square root of variance. A small standard deviation means data cluster tightly around the mean; a large one means data are widely spread.' },
  { term: 'Probability', urdu: 'احتمال', subjectId: 'statistics', chapterTitle: 'Probability', definition: 'A number between 0 and 1 expressing how likely an event is: P(E) = number of favourable outcomes / total possible outcomes (for equally likely outcomes).' },
];
