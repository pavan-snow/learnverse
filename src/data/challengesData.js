export const CHALLENGE_CATEGORIES = [
  'All',
  'Science',
  'Mathematics',
  'Physics',
  'Computer Science',
];

export const CHALLENGE_BADGES = [
  {
    id: 'first-spark',
    title: 'First Spark',
    description: 'Complete your first Virtual Learning Challenge.',
    accent: 'cyan',
    icon: 'sparkles',
  },
  {
    id: 'sharp-mind',
    title: 'Sharp Mind',
    description: 'Achieve 75% or higher accuracy in any challenge.',
    accent: 'blue',
    icon: 'award',
  },
  {
    id: 'perfect-sweep',
    title: 'Perfect Sweep',
    description: 'Answer 100% of questions correctly in a challenge.',
    accent: 'purple',
    icon: 'trophy',
  },
  {
    id: 'polymath',
    title: 'Cross-Disciplinary Polymath',
    description: 'Complete challenges across at least 2 different subjects.',
    accent: 'violet',
    icon: 'cube',
  },
  {
    id: 'grand-master',
    title: 'Academy Trailblazer',
    description: 'Complete all 4 core subject challenges.',
    accent: 'blue',
    icon: 'shield',
  },
];

export const CHALLENGE_LEVELS = [
  { level: 1, title: 'Initiate', minPoints: 0 },
  { level: 2, title: 'Spatial Explorer', minPoints: 150 },
  { level: 3, title: 'Concept Pathfinder', minPoints: 350 },
  { level: 4, title: 'Neural Scholar', minPoints: 600 },
  { level: 5, title: 'Quantum Strategist', minPoints: 900 },
  { level: 6, title: 'Learnverse Luminary', minPoints: 1300 },
];

export const CHALLENGE_DECKS = [
  {
    id: 'science-bioenergetics',
    title: 'Cellular Bioenergetics & DNA Sprint',
    category: 'Science',
    difficulty: 'Foundations',
    duration: '5 min',
    accent: 'cyan',
    completionBonus: 50,
    passThreshold: 50,
    unlockLessonId: 'lesson-atp-3d',
    description:
      'Test your grasp of cellular respiration, ATP synthase mechanics, and molecular genetics.',
    questions: [
      {
        id: 'sci-q1',
        prompt:
          'What directly powers the mechanical rotation of the ATP synthase F0 rotor in mitochondria?',
        options: [
          'Direct glucose combustion inside the cytosol',
          'A transmembrane proton (H⁺) electrochemical gradient',
          'Oxygen binding to ribosomal RNA',
          'Sodium-potassium channel depolarization',
        ],
        correctIndex: 1,
        points: 30,
        explanation:
          'Protons flowing down their electrochemical gradient through the F0 channel drive rotation of the c-ring, catalyzing ATP synthesis.',
      },
      {
        id: 'sci-q2',
        prompt:
          'During DNA replication, which enzyme synthesizes the new complementary DNA strand by adding nucleotides?',
        options: [
          'DNA polymerase',
          'ATP synthase',
          'RNA helicase',
          'Catalase',
        ],
        correctIndex: 0,
        points: 30,
        explanation:
          'DNA polymerase reads the template strand and catalyzes phosphodiester bond formation in the 5′ to 3′ direction.',
      },
      {
        id: 'sci-q3',
        prompt:
          'Why is carbon able to form stable tetrahedral molecules such as methane (CH₄) and complex biomolecules?',
        options: [
          'It has zero valence electrons in its outer shell',
          'It forms four strong covalent bonds via sp³ hybridization',
          'It only forms ionic lattices at room temperature',
          'It loses all protons during covalent bonding',
        ],
        correctIndex: 1,
        points: 30,
        explanation:
          'Carbon possesses four valence electrons, allowing it to form four stable covalent bonds in diverse 3D geometries.',
      },
      {
        id: 'sci-q4',
        prompt:
          'Which organelle serves as the primary site of aerobic ATP production in eukaryotic cells?',
        options: [
          'Golgi apparatus',
          'Lysosome',
          'Mitochondrion',
          'Smooth endoplasmic reticulum',
        ],
        correctIndex: 2,
        points: 30,
        explanation:
          'Mitochondria host the citric acid cycle and oxidative phosphorylation across their folded inner cristae.',
      },
    ],
  },
  {
    id: 'math-linear-probability',
    title: 'Linear Algebra & Probability Arena',
    category: 'Mathematics',
    difficulty: 'Intermediate',
    duration: '6 min',
    accent: 'purple',
    completionBonus: 60,
    passThreshold: 50,
    unlockLessonId: 'lesson-eigen-3d',
    description:
      'Challenge your intuition on vectors, eigenvectors, matrix scaling, and conditional probability.',
    questions: [
      {
        id: 'math-q1',
        prompt:
          'If v is an eigenvector of matrix A with eigenvalue λ, what does multiplying A · v produce?',
        options: [
          'A vector orthogonal to v',
          'The zero vector for every nonzero λ',
          'A scaled copy λ · v pointing along the same line',
          'The transpose of matrix A',
        ],
        correctIndex: 2,
        points: 35,
        explanation:
          'Eigenvectors preserve their span under linear transformation A, changing only in magnitude (or sign) by factor λ.',
      },
      {
        id: 'math-q2',
        prompt:
          'What is the dot product of two perpendicular nonzero vectors in 3D space?',
        options: ['0', '1', '-1', 'Equal to the sum of their lengths'],
        correctIndex: 0,
        points: 35,
        explanation:
          'Because a · b = |a||b|cos(θ) and cos(90°) = 0, orthogonal vectors always have a dot product of zero.',
      },
      {
        id: 'math-q3',
        prompt:
          'When rolling two fair six-sided dice, what is the probability of rolling a sum of 7?',
        options: ['1/12', '1/6', '1/9', '5/36'],
        correctIndex: 1,
        points: 35,
        explanation:
          'There are 6 favorable outcomes out of 36 total pairs ((1,6), (2,5), (3,4), (4,3), (5,2), (6,1)), which simplifies to 6/36 = 1/6.',
      },
      {
        id: 'math-q4',
        prompt:
          'What does the determinant of a 3×3 transformation matrix represent geometrically?',
        options: [
          'The number of rows in the matrix',
          'The signed volume scaling factor of the transformation',
          'The average value of the diagonal entries',
          'The angle between the x and y axes only',
        ],
        correctIndex: 1,
        points: 35,
        explanation:
          'The determinant measures how a linear transformation scales oriented volume (or area in 2D); zero determinant collapses space to a lower dimension.',
      },
    ],
  },
  {
    id: 'physics-fields-quantum',
    title: 'Electromagnetism & Orbital Physics',
    category: 'Physics',
    difficulty: 'Intermediate',
    duration: '6 min',
    accent: 'blue',
    completionBonus: 65,
    passThreshold: 50,
    unlockLessonId: 'lesson-lorentz-3d',
    description:
      'Master magnetic flux, solenoid fields, Lorentz deflection, and planetary orbital mechanics.',
    questions: [
      {
        id: 'phy-q1',
        prompt:
          'Inserting a soft ferromagnetic iron core inside a current-carrying copper solenoid primarily does what?',
        options: [
          'Eliminates the magnetic field completely',
          'Amplifies and concentrates the axial magnetic flux density',
          'Converts alternating current into gravitational waves',
          'Decreases turn density in the copper windings',
        ],
        correctIndex: 1,
        points: 35,
        explanation:
          'Ferromagnetic domains align with the coil’s field, dramatically boosting magnetic permeability and flux concentration.',
      },
      {
        id: 'phy-q2',
        prompt:
          'Which force equation governs the deflection of a moving electric charge q inside a magnetic field B?',
        options: [
          'F = m · g',
          'F = q(v × B)',
          'F = -k · x',
          'F = P · A',
        ],
        correctIndex: 1,
        points: 35,
        explanation:
          'The magnetic Lorentz force acts perpendicular to both velocity v and magnetic field B, curving the particle’s trajectory.',
      },
      {
        id: 'phy-q3',
        prompt:
          'Why do Saturn’s rings stay spread in thin concentric bands rather than coalescing into one moon?',
        options: [
          'Saturn has no gravitational pull on ice particles',
          'Tidal forces inside the Roche limit pull icy fragments apart',
          'Solar wind pushes all rocks into a single sphere',
          'Magnetic fields freeze every ring stationary',
        ],
        correctIndex: 1,
        points: 35,
        explanation:
          'Within a planet’s Roche limit, differential tidal gravity exceeds a loose body’s self-gravity, keeping debris dispersed in rings.',
      },
      {
        id: 'phy-q4',
        prompt:
          'What happens to the magnetic poles of a solenoid if you reverse the direction of electric current?',
        options: [
          'The North and South magnetic poles swap immediately',
          'Both ends become North poles',
          'The field vanishes permanently',
          'Only the core temperature changes',
        ],
        correctIndex: 0,
        points: 35,
        explanation:
          'By the right-hand grip rule, reversing current direction reverses the direction of magnetic flux and swaps the poles.',
      },
    ],
  },
  {
    id: 'cs-algorithms-ai',
    title: 'Algorithms & Neural Architectures',
    category: 'Computer Science',
    difficulty: 'Advanced',
    duration: '7 min',
    accent: 'violet',
    completionBonus: 75,
    passThreshold: 50,
    unlockLessonId: 'lesson-attention-ai',
    description:
      'Evaluate your mastery of time complexity, backpropagation, residual connections, and Transformers.',
    questions: [
      {
        id: 'cs-q1',
        prompt:
          'In Transformer scaled dot-product attention, why are Query-Key scores divided by √d_k before softmax?',
        options: [
          'To double the model parameter count',
          'To prevent large dot products from pushing softmax into tiny-gradient saturation',
          'To sort tokens alphabetically',
          'To remove positional encodings',
        ],
        correctIndex: 1,
        points: 40,
        explanation:
          'Scaling by 1/√d_k keeps score variance near 1 so softmax stays responsive with healthy gradients during training.',
      },
      {
        id: 'cs-q2',
        prompt:
          'What is the worst-case time complexity of binary search on a sorted array of n elements?',
        options: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'],
        correctIndex: 2,
        points: 40,
        explanation:
          'Each comparison halves the remaining search interval, completing in at most ⌈log₂(n)⌉ steps.',
      },
      {
        id: 'cs-q3',
        prompt:
          'How do residual skip connections (x + F(x)) improve deep neural network training?',
        options: [
          'They provide an unobstructed gradient highway backward through deep layers',
          'They delete all activation functions from the model',
          'They eliminate the need for training data',
          'They restrict networks to a single layer',
        ],
        correctIndex: 0,
        points: 40,
        explanation:
          'Identity skip paths allow gradients to flow directly across layers, mitigating vanishing gradients in very deep architectures.',
      },
      {
        id: 'cs-q4',
        prompt:
          'Why should AI provider API keys never be placed inside frontend React or Vite code?',
        options: [
          'Vite cannot bundle string literals',
          'Browser code is publicly inspectable, so keys must stay on a secure backend server',
          'React components reject HTTPS requests',
          'API keys slow down CSS animations',
        ],
        correctIndex: 1,
        points: 40,
        explanation:
          'Anything shipped to the client browser can be viewed by users; sensitive API keys belong strictly on the backend.',
      },
    ],
  },
];

export const UNLOCKABLE_LESSONS = [
  {
    id: 'lesson-atp-3d',
    title: 'ATP Synthase & Cellular Energy Lab',
    category: 'Science',
    requiredChallengeId: 'science-bioenergetics',
    requirementText: 'Score 50%+ in Cellular Bioenergetics & DNA Sprint',
    targetView: 'concept-explorer',
    actionLabel: 'Open in 3D Explorer',
    accent: 'cyan',
  },
  {
    id: 'lesson-eigen-3d',
    title: 'Spatial Matrix & Analytics Deep Dive',
    category: 'Mathematics',
    requiredChallengeId: 'math-linear-probability',
    requirementText: 'Score 50%+ in Linear Algebra & Probability Arena',
    targetView: 'intelligence',
    actionLabel: 'Open Intelligence View',
    accent: 'purple',
  },
  {
    id: 'lesson-lorentz-3d',
    title: 'Lorentz Force & Solenoid Flux Scene',
    category: 'Physics',
    requiredChallengeId: 'physics-fields-quantum',
    requirementText: 'Score 50%+ in Electromagnetism & Orbital Physics',
    targetView: 'concept-explorer',
    actionLabel: 'Inspect 3D Solenoid',
    accent: 'blue',
  },
  {
    id: 'lesson-attention-ai',
    title: 'Neural Attention Study Pack Studio',
    category: 'Computer Science',
    requiredChallengeId: 'cs-algorithms-ai',
    requirementText: 'Score 50%+ in Algorithms & Neural Architectures',
    targetView: 'upload-learning',
    actionLabel: 'Launch AI Study Studio',
    accent: 'violet',
  },
];
