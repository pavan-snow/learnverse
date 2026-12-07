export const USER_PROFILE = {
  name: 'Aarav Mehta',
  initials: 'AM',
  role: 'AI & Spatial Computing Track',
  level: 'Level 14 · Neural Explorer',
  xp: 12480,
  dailyGoalMinutes: 60,
  completedTodayMinutes: 46,
  streakDays: 18,
};

export const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    badge: null,
    section: 'core',
  },
  {
    id: 'concept-explorer',
    label: '3D Concept Explorer',
    badge: '12 Models',
    section: 'core',
  },
  {
    id: 'upload-learning',
    label: 'Upload-to-Learning AI',
    badge: 'Studio',
    section: 'core',
  },
  {
    id: 'challenges',
    label: 'Virtual Learning Challenges',
    badge: '3 Live',
    section: 'core',
  },
  {
    id: 'intelligence',
    label: 'Learning Intelligence',
    badge: '94%',
    section: 'core',
  },
  {
    id: 'library',
    label: 'Study Library',
    badge: null,
    section: 'workspace',
  },
  {
    id: 'profile',
    label: 'Student Profile',
    badge: null,
    section: 'workspace',
  },
  {
    id: 'preferences',
    label: 'Preferences',
    badge: null,
    section: 'workspace',
  },
];

export const LEARNING_STATS = [
  {
    id: 'concepts-mastered',
    label: 'Concepts Mastered',
    value: '48',
    delta: '+6 this week',
    trend: 'up',
    accent: 'blue',
    icon: 'cube',
  },
  {
    id: 'weekly-focus',
    label: 'Weekly Focus Time',
    value: '14.5 hrs',
    delta: '+2.3 hrs vs last wk',
    trend: 'up',
    accent: 'purple',
    icon: 'clock',
  },
  {
    id: 'study-streak',
    label: 'AI Study Streak',
    value: '18 Days',
    delta: 'Personal best: 21',
    trend: 'steady',
    accent: 'cyan',
    icon: 'flame',
  },
  {
    id: 'mastery-score',
    label: 'Mastery Index',
    value: '92.4%',
    delta: '+4.1% retention',
    trend: 'up',
    accent: 'violet',
    icon: 'sparkles',
  },
];

export const CORE_MODULES = [
  {
    id: 'concept-explorer',
    title: '3D Concept Explorer',
    subtitle: 'Interactive Spatial Models',
    description:
      'Inspect layered 3D diagrams of neural networks, quantum orbitals, and molecular structures with real-time rotation.',
    accent: 'blue',
    tag: 'Spatial Lab',
    statLabel: '12 Interactive Scenes',
    progress: 78,
    cta: 'Launch Explorer',
    icon: 'cube',
  },
  {
    id: 'upload-learning',
    title: 'Upload-to-Learning AI',
    subtitle: 'Smart Document Synthesis',
    description:
      'Convert lecture PDFs, slide decks, and study notes into structured summaries, key terms, and flashcards.',
    accent: 'purple',
    tag: 'AI Studio',
    statLabel: '4 Decks Generated',
    progress: 64,
    cta: 'Open AI Studio',
    icon: 'upload',
  },
  {
    id: 'challenges',
    title: 'Virtual Learning Challenges',
    subtitle: 'Gamified Concept Missions',
    description:
      'Test spatial intuition and recall through timed interactive simulations, puzzle sprints, and XP milestones.',
    accent: 'cyan',
    tag: '3 Active Missions',
    statLabel: 'Rank #14 · Global',
    progress: 85,
    cta: 'Enter Challenges',
    icon: 'trophy',
  },
  {
    id: 'intelligence',
    title: 'Learning Intelligence Dashboard',
    subtitle: 'Cognitive Mastery Analytics',
    description:
      'Track retention curves, topic confidence, focus cadence, and personalized next-step study recommendations.',
    accent: 'violet',
    tag: 'Live Telemetry',
    statLabel: '94% Recall Forecast',
    progress: 92,
    cta: 'View Intelligence',
    icon: 'chart',
  },
];

export const PROGRESS_TRACKS = [
  {
    id: 'track-neural',
    title: 'Neural Architectures & Transformers',
    moduleId: 'concept-explorer',
    category: 'Artificial Intelligence',
    completedLessons: 14,
    totalLessons: 18,
    progress: 78,
    nextMilestone: 'Attention Head 3D Topology Lab',
    accent: 'blue',
    eta: '25 min left',
  },
  {
    id: 'track-quantum',
    title: 'Quantum Mechanics Visual Foundations',
    moduleId: 'challenges',
    category: 'Physics',
    completedLessons: 9,
    totalLessons: 14,
    progress: 64,
    nextMilestone: 'Wavefunction Interference Sprint',
    accent: 'purple',
    eta: '40 min left',
  },
  {
    id: 'track-biochem',
    title: 'Cellular Bioenergetics & ATP Synthase',
    moduleId: 'upload-learning',
    category: 'Molecular Biology',
    completedLessons: 11,
    totalLessons: 12,
    progress: 92,
    nextMilestone: 'Final Flashcard Mastery Check',
    accent: 'cyan',
    eta: '10 min left',
  },
];

export const RECENT_ACTIVITIES = [
  {
    id: 'act-1',
    title: 'Completed 3D Transformer Attention Walkthrough',
    module: '3D Concept Explorer',
    targetView: 'concept-explorer',
    time: '18 mins ago',
    xp: '+140 XP',
    accent: 'blue',
  },
  {
    id: 'act-2',
    title: 'Synthesized 16 flashcards from "Linear_Algebra_Eigen.pdf"',
    module: 'Upload-to-Learning AI',
    targetView: 'upload-learning',
    time: '2 hours ago',
    xp: '+95 XP',
    accent: 'purple',
  },
  {
    id: 'act-3',
    title: 'Cleared Orbital Geometry Timed Challenge (96% accuracy)',
    module: 'Virtual Learning Challenges',
    targetView: 'challenges',
    time: 'Yesterday · 7:40 PM',
    xp: '+220 XP',
    accent: 'cyan',
  },
  {
    id: 'act-4',
    title: 'Weekly Retention Forecast updated to 94% (+4.1%)',
    module: 'Learning Intelligence',
    targetView: 'intelligence',
    time: 'Yesterday · 4:15 PM',
    xp: 'Insight',
    accent: 'violet',
  },
];

export const NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Daily Challenge Ready',
    detail: 'Spatial Matrix Decomposition Sprint expires in 6 hours.',
    time: '12m ago',
    targetView: 'challenges',
    unread: true,
  },
  {
    id: 'n-2',
    title: 'Flashcard Review Due',
    detail: '8 cards in Neural Architectures have optimal recall window now.',
    time: '1h ago',
    targetView: 'upload-learning',
    unread: true,
  },
  {
    id: 'n-3',
    title: 'New 3D Scene Added',
    detail: 'CRISPR-Cas9 Molecular Complex is now unlocked in your track.',
    time: 'Yesterday',
    targetView: 'concept-explorer',
    unread: false,
  },
];

export const CONCEPTS_3D = [
  {
    id: 'transformer-core',
    title: 'Transformer Multi-Head Attention',
    subject: 'AI & Machine Learning',
    difficulty: 'Intermediate',
    layers: ['Input Embeddings', 'Query / Key / Value Projections', 'Scaled Dot-Product Weights', 'Residual Normalization'],
    summary:
      'Visualizes how tokens attend to multiple contextual subspaces in parallel before aggregating representations.',
    nodesCount: 64,
    mastery: 84,
    accent: 'blue',
  },
  {
    id: 'quantum-orbital',
    title: 'Hydrogen 3d₂ Orbital Probability Cloud',
    subject: 'Quantum Physics',
    difficulty: 'Advanced',
    layers: ['Principal Shell n=3', 'Angular Nodes', 'Phase Polarity Lobes', 'Radial Density Envelope'],
    summary:
      'Explore the spatial probability distribution of electrons across angular momentum states and nodal planes.',
    nodesCount: 48,
    mastery: 71,
    accent: 'purple',
  },
  {
    id: 'atp-synthase',
    title: 'ATP Synthase Rotary Motor',
    subject: 'Molecular Biology',
    difficulty: 'Intermediate',
    layers: ['F0 Proton Channel', 'c-Ring Rotor', 'Central Gamma Stalk', 'F1 Catalytic Crown'],
    summary:
      'Inspect how transmembrane proton gradients drive mechanical rotation to phosphorylate ADP into ATP.',
    nodesCount: 52,
    mastery: 92,
    accent: 'cyan',
  },
  {
    id: 'benzene-resonance',
    title: 'Benzene Pi-Orbital Delocalization',
    subject: 'Organic Chemistry',
    difficulty: 'Foundations',
    layers: ['sp² Carbon Ring', 'Sigma Bond Skeleton', 'Delocalized Pi Torus', 'Electron Density Map'],
    summary:
      'Understand aromatic stability by separating sigma bonding geometry from the continuous pi-electron ring.',
    nodesCount: 36,
    mastery: 89,
    accent: 'violet',
  },
];

export const SAMPLE_UPLOAD_PACKS = [
  {
    id: 'pack-neural',
    fileName: 'Neural_Networks_Ch4_Backprop.pdf',
    fileSize: '3.4 MB · 24 pages',
    subject: 'Deep Learning',
    summaryPoints: [
      'Backpropagation applies the chain rule layer-by-layer from output loss back to input weights.',
      'Vanishing gradients occur when activation derivatives are repeatedly less than 1 across deep layers.',
      'Residual skip connections preserve gradient magnitude and stabilize optimization in deep architectures.',
    ],
    keyTerms: ['Chain Rule', 'Jacobian Matrix', 'Residual Connection', 'Gradient Clipping', 'LayerNorm'],
    flashcards: [
      {
        q: 'Why do residual connections mitigate vanishing gradients?',
        a: 'They create an identity shortcut path so gradients can flow directly backward without repeated multiplicative decay.',
      },
      {
        q: 'What does Layer Normalization normalize across?',
        a: 'It normalizes across all feature dimensions within a single training example rather than across the batch.',
      },
      {
        q: 'When is gradient clipping typically applied?',
        a: 'Right before the optimizer step when gradient norms exceed a threshold, preventing exploding updates.',
      },
    ],
  },
  {
    id: 'pack-thermo',
    fileName: 'Quantum_Thermodynamics_Notes.pptx',
    fileSize: '5.1 MB · 32 slides',
    subject: 'Physics',
    summaryPoints: [
      'Entropy quantifies both thermodynamic dispersal of energy and statistical uncertainty over microstates.',
      'The partition function Z encodes equilibrium probabilities and derivatives yield free energy and heat capacity.',
      'Landauer’s principle links erasing one bit of information to a minimum kT ln(2) heat dissipation.',
    ],
    keyTerms: ['Partition Function', 'Boltzmann Factor', 'Free Energy', 'Microstates', 'Landauer Limit'],
    flashcards: [
      {
        q: 'What is the physical meaning of the Boltzmann factor exp(-E / kT)?',
        a: 'It gives the relative probability weight of a system occupying a microstate of energy E at temperature T.',
      },
      {
        q: 'How does Helmholtz free energy F relate to U, T, and S?',
        a: 'F = U - TS, representing usable work extractable at constant temperature and volume.',
      },
    ],
  },
];

export const VIRTUAL_CHALLENGES = [
  {
    id: 'ch-1',
    title: 'Attention Matrix Alignment Sprint',
    category: 'AI & CS',
    difficulty: 'Intermediate',
    duration: '8 min',
    xp: 250,
    participants: '1,420 learners',
    status: 'Live Now',
    accent: 'blue',
    prompt: 'Which component scales dot-product attention scores before softmax to prevent saturation?',
    options: ['1 / √d_k', 'd_model × 2', 'Learning rate η', 'Batch size B'],
    correctIndex: 0,
  },
  {
    id: 'ch-2',
    title: 'Orbital Symmetry Classifier',
    category: 'Quantum Physics',
    difficulty: 'Advanced',
    duration: '12 min',
    xp: 340,
    participants: '890 learners',
    status: 'Daily Bonus',
    accent: 'purple',
    prompt: 'How many angular nodes does a 3d orbital possess?',
    options: ['0 angular nodes', '1 angular node', '2 angular nodes', '3 angular nodes'],
    correctIndex: 2,
  },
  {
    id: 'ch-3',
    title: 'Bioenergetics Pathway Builder',
    category: 'Molecular Biology',
    difficulty: 'Foundations',
    duration: '6 min',
    xp: 180,
    participants: '2,110 learners',
    status: 'Recommended',
    accent: 'cyan',
    prompt: 'What directly powers the mechanical rotation of the ATP synthase F0 c-ring?',
    options: ['NADH hydrolysis', 'Transmembrane H⁺ gradient', 'Glucose phosphorylation', 'Oxygen binding'],
    correctIndex: 1,
  },
];

export const LEADERBOARD_ENTRIES = [
  { rank: 1, name: 'Elena Vance', track: 'Quantum Systems', xp: 15840 },
  { rank: 2, name: 'Marcus Chen', track: 'Neural Geometry', xp: 14920 },
  { rank: 3, name: 'Priya Nair', track: 'Computational Bio', xp: 14110 },
  { rank: 14, name: 'Aarav Mehta (You)', track: 'AI & Spatial Computing', xp: 12480, isUser: true },
];

export const INTELLIGENCE_METRICS = {
  weeklyHours: [
    { day: 'Mon', hours: 1.8 },
    { day: 'Tue', hours: 2.4 },
    { day: 'Wed', hours: 1.5 },
    { day: 'Thu', hours: 2.9 },
    { day: 'Fri', hours: 2.2 },
    { day: 'Sat', hours: 2.1 },
    { day: 'Sun', hours: 1.6 },
  ],
  retentionSeries: [74, 78, 81, 85, 84, 89, 92, 94],
  subjectMastery: [
    { subject: 'Neural Architectures', score: 91, accent: 'blue' },
    { subject: 'Molecular Biology', score: 88, accent: 'cyan' },
    { subject: 'Quantum Foundations', score: 76, accent: 'purple' },
    { subject: 'Linear Algebra 3D', score: 94, accent: 'violet' },
  ],
  recommendations: [
    {
      id: 'rec-1',
      title: 'Reinforce Angular Momentum Nodes',
      detail: 'Your 3d orbital recall dipped 6% after 4 days. A 5-minute 3D scene review restores 95% retention.',
      actionLabel: 'Open 3D Explorer',
      targetView: 'concept-explorer',
    },
    {
      id: 'rec-2',
      title: 'Complete Daily Orbital Challenge',
      detail: 'Earn +340 XP before midnight to lock in your 19-day AI Study Streak.',
      actionLabel: 'Launch Challenge',
      targetView: 'challenges',
    },
  ],
};
