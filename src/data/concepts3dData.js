export const EXPLORER_CATEGORIES = [
  {
    id: 'anatomy',
    label: 'Human Anatomy',
    accent: 'blue',
    tagline: 'Cardiovascular chambers & circulation',
  },
  {
    id: 'solar-system',
    label: 'Solar System',
    accent: 'purple',
    tagline: 'Orbital mechanics & planetary scale',
  },
  {
    id: 'physics',
    label: 'Physics',
    accent: 'cyan',
    tagline: 'Electromagnetism & flux geometry',
  },
  {
    id: 'chemistry',
    label: 'Chemistry',
    accent: 'violet',
    tagline: 'Tetrahedral bonding & electron clouds',
  },
  {
    id: 'engineering',
    label: 'Engineering',
    accent: 'blue',
    tagline: 'Wind turbine aerodynamics & drivetrain',
  },
];

// Declarative 3D model registry: add new models or swap in GLTF scenes
// by appending an entry to CONCEPT_MODELS_3D without modifying viewer logic.
export const CONCEPT_MODELS_3D = [
  {
    id: 'human-heart',
    categoryId: 'anatomy',
    title: 'Human Heart Cross-Section',
    subtitle: 'Four-chamber cardiovascular pump',
    overview:
      'Explore how oxygenated and deoxygenated blood move through separated muscular chambers and major arteries.',
    accent: 'blue',
    defaultCamera: { position: [0, 1.4, 5.4], target: [0, 0.1, 0] },
    parts: [
      {
        id: 'left-ventricle',
        name: 'Left Ventricle',
        description:
          'Thick-walled lower left chamber forming the apex of the heart.',
        functionText:
          'Contracts forcefully to propel oxygen-rich blood through the aortic valve into systemic circulation.',
        facts: [
          'Its muscular wall (myocardium) is roughly 3x thicker than the right ventricle.',
          'Generates ~120 mmHg of pressure during normal systolic contraction.',
        ],
        color: '#ef4444',
        highlightColor: '#fca5a5',
        animate: 'pulse',
        meshes: [
          {
            type: 'sphere',
            args: [0.82, 28, 28],
            position: [0.48, -0.45, 0.08],
            scale: [0.9, 1.25, 0.9],
          },
        ],
      },
      {
        id: 'right-ventricle',
        name: 'Right Ventricle',
        description:
          'Crescent-shaped lower right chamber positioned anteriorly in the chest.',
        functionText:
          'Pumps oxygen-poor venous blood through the pulmonary trunk toward the lungs for gas exchange.',
        facts: [
          'Operates at lower pressure (~25 mmHg) because the lungs sit immediately nearby.',
          'Receives blood from the right atrium across the tricuspid valve.',
        ],
        color: '#3b82f6',
        highlightColor: '#93c5fd',
        animate: 'pulse',
        meshes: [
          {
            type: 'sphere',
            args: [0.74, 28, 28],
            position: [-0.54, -0.36, 0.12],
            scale: [0.88, 1.15, 0.85],
          },
        ],
      },
      {
        id: 'atria',
        name: 'Left & Right Atria',
        description:
          'Thin-walled upper receiving chambers sitting above the ventricles.',
        functionText:
          'Collect returning blood from the body and lungs and deliver a final priming boost into the ventricles.',
        facts: [
          'The sinoatrial (SA) node in the right atrium sets the natural heartbeat rhythm.',
          'Roughly 70–80% of ventricular filling happens passively before atrial contraction.',
        ],
        color: '#8b5cf6',
        highlightColor: '#d8b4fe',
        meshes: [
          {
            type: 'sphere',
            args: [0.54, 24, 24],
            position: [-0.55, 0.62, -0.05],
          },
          {
            type: 'sphere',
            args: [0.54, 24, 24],
            position: [0.55, 0.62, -0.05],
          },
        ],
      },
      {
        id: 'aorta',
        name: 'Aortic Arch',
        description:
          'Curved elastic main artery emerging from the top of the left ventricle.',
        functionText:
          'Distributes oxygenated blood upward to the head and arms and downward to the torso and legs.',
        facts: [
          'Measures about 2.5 cm in diameter—the widest artery in the human body.',
          'Elastic recoil keeps blood flowing smoothly even while the heart relaxes.',
        ],
        color: '#f43f5e',
        highlightColor: '#fda4af',
        meshes: [
          {
            type: 'torus',
            args: [0.68, 0.2, 18, 40, Math.PI * 1.15],
            position: [0.08, 1.05, 0],
            rotation: [0, 0, -0.2],
          },
          {
            type: 'cylinder',
            args: [0.18, 0.2, 0.85, 20],
            position: [-0.52, 0.72, 0],
            rotation: [0, 0, 0.15],
          },
        ],
      },
    ],
  },
  {
    id: 'solar-system-orrery',
    categoryId: 'solar-system',
    title: 'Solar System Orbital Model',
    subtitle: 'Heliocentric planetary system',
    overview:
      'Inspect the Sun and representative terrestrial and gas-giant worlds moving along concentric orbital paths.',
    accent: 'purple',
    defaultCamera: { position: [0, 3.2, 6.2], target: [0, 0, 0] },
    parts: [
      {
        id: 'sun',
        name: 'The Sun',
        description:
          'Luminous G-type main-sequence star anchoring the center of the Solar System.',
        functionText:
          'Provides the gravitational well keeping planets in orbit and radiates energy produced by nuclear fusion.',
        facts: [
          'Contains 99.86% of the entire mass of the Solar System.',
          'Core temperatures reach ~15 million °C, fusing hydrogen into helium.',
        ],
        color: '#f59e0b',
        highlightColor: '#fde68a',
        emissive: '#d97706',
        animate: 'spin',
        meshes: [
          {
            type: 'sphere',
            args: [0.88, 32, 32],
            position: [0, 0, 0],
          },
        ],
      },
      {
        id: 'earth',
        name: 'Earth',
        description:
          'Rocky third planet from the Sun with liquid oceans and a nitrogen-oxygen atmosphere.',
        functionText:
          'Demonstrates habitable-zone orbital energy balance, axial seasons, and magnetospheric shielding.',
        facts: [
          'Orbits at 1 Astronomical Unit (~149.6 million km) from the Sun.',
          'A 23.4° axial tilt produces seasonal variation across hemispheres.',
        ],
        color: '#38bdf8',
        highlightColor: '#bae6fd',
        animate: 'orbit',
        orbitRadius: 1.75,
        orbitSpeed: 0.55,
        initialAngle: 0.4,
        meshes: [
          {
            type: 'sphere',
            args: [0.28, 24, 24],
            position: [0, 0, 0],
          },
          {
            type: 'sphere',
            args: [0.08, 16, 16],
            position: [0.46, 0.08, 0],
          },
        ],
      },
      {
        id: 'mars',
        name: 'Mars',
        description:
          'Cold desert terrestrial planet coated in iron-oxide minerals with thin CO₂ air.',
        functionText:
          'Illustrates planetary climate evolution, low-gravity volcanism, and polar ice cycling.',
        facts: [
          'Home to Olympus Mons, a shield volcano nearly 3x taller than Mount Everest.',
          'A Martian day (sol) lasts 24 hours and 37 minutes—remarkably close to Earth.',
        ],
        color: '#ea580c',
        highlightColor: '#fdba74',
        animate: 'orbit',
        orbitRadius: 2.5,
        orbitSpeed: 0.36,
        initialAngle: 2.2,
        meshes: [
          {
            type: 'sphere',
            args: [0.22, 24, 24],
            position: [0, 0, 0],
          },
        ],
      },
      {
        id: 'saturn',
        name: 'Saturn & Ring System',
        description:
          'Second-largest gas giant encircled by vast icy concentric ring bands.',
        functionText:
          'Showcases tidal Roche-limit physics where icy fragments remain dispersed as rings instead of forming a moon.',
        facts: [
          'Saturn has an average density of 0.687 g/cm³—less dense than liquid water.',
          'Its main rings span ~282,000 km wide but are often less than 30 meters thick.',
        ],
        color: '#c084fc',
        highlightColor: '#f3e8ff',
        animate: 'orbit',
        orbitRadius: 3.45,
        orbitSpeed: 0.22,
        initialAngle: 4.1,
        meshes: [
          {
            type: 'sphere',
            args: [0.42, 28, 28],
            position: [0, 0, 0],
          },
          {
            type: 'torus',
            args: [0.68, 0.075, 12, 48],
            position: [0, 0, 0],
            rotation: [1.15, 0.25, 0],
            scale: [1, 1, 0.25],
          },
        ],
      },
    ],
  },
  {
    id: 'electromagnet-solenoid',
    categoryId: 'physics',
    title: 'Electromagnetic Solenoid & Flux',
    subtitle: 'Current-induced magnetic field assembly',
    overview:
      'Examine how electric current spiraling through copper windings generates a concentrated magnetic field.',
    accent: 'cyan',
    defaultCamera: { position: [3.2, 2.0, 4.8], target: [0, 0, 0] },
    parts: [
      {
        id: 'iron-core',
        name: 'Ferromagnetic Core',
        description:
          'High-permeability soft iron cylinder aligned along the central solenoid axis.',
        functionText:
          'Concentrates and amplifies magnetic flux density hundreds of times when the surrounding coil is energized.',
        facts: [
          'Soft iron magnetizes rapidly and demagnetizes quickly once current stops.',
          'Microscopic magnetic domains align parallel to the applied field.',
        ],
        color: '#64748b',
        highlightColor: '#cbd5e1',
        meshes: [
          {
            type: 'cylinder',
            args: [0.42, 0.42, 2.9, 28],
            position: [0, 0, 0],
            rotation: [0, 0, Math.PI / 2],
          },
        ],
      },
      {
        id: 'copper-coil',
        name: 'Helical Copper Windings',
        description:
          'Tightly wound insulated copper loops carrying direct electric current.',
        functionText:
          'Converts electrical current into an axial magnetic field proportional to turn density and current.',
        facts: [
          'Field strength inside an ideal solenoid follows B = μ₀ · n · I.',
          'Reversing current direction immediately swaps the North and South poles.',
        ],
        color: '#f97316',
        highlightColor: '#fdba74',
        meshes: [
          { type: 'torus', args: [0.62, 0.08, 16, 36], position: [-0.9, 0, 0], rotation: [0, Math.PI / 2, 0] },
          { type: 'torus', args: [0.62, 0.08, 16, 36], position: [-0.45, 0, 0], rotation: [0, Math.PI / 2, 0] },
          { type: 'torus', args: [0.62, 0.08, 16, 36], position: [0, 0, 0], rotation: [0, Math.PI / 2, 0] },
          { type: 'torus', args: [0.62, 0.08, 16, 36], position: [0.45, 0, 0], rotation: [0, Math.PI / 2, 0] },
          { type: 'torus', args: [0.62, 0.08, 16, 36], position: [0.9, 0, 0], rotation: [0, Math.PI / 2, 0] },
        ],
      },
      {
        id: 'flux-loops',
        name: 'Magnetic Flux Loops',
        description:
          'Closed continuous magnetic field trajectories looping from North to South poles outside the core.',
        functionText:
          'Visualizes vector field lines whose spacing indicates local magnetic field intensity.',
        facts: [
          'Magnetic field lines always form closed loops—there are no magnetic monopoles.',
          'The right-hand grip rule predicts flux direction from current flow.',
        ],
        color: '#38bdf8',
        highlightColor: '#bae6fd',
        transparent: true,
        opacity: 0.72,
        meshes: [
          { type: 'torus', args: [1.35, 0.04, 12, 56], position: [0, 0, 0], rotation: [0.25, 0, 0] },
          { type: 'torus', args: [1.35, 0.04, 12, 56], position: [0, 0, 0], rotation: [-0.85, 0, 0] },
        ],
      },
      {
        id: 'test-charge',
        name: 'Moving Electron Probe',
        description:
          'Charged particle traveling through the external magnetic field region.',
        functionText:
          'Demonstrates the Lorentz force deflecting moving charges perpendicular to velocity and magnetic field.',
        facts: [
          'Lorentz magnetic force F = q(v × B) changes direction without doing work on speed.',
          'This principle steers particle beams inside accelerators and mass spectrometers.',
        ],
        color: '#a855f7',
        highlightColor: '#e9d5ff',
        animate: 'orbit',
        orbitRadius: 1.55,
        orbitSpeed: 0.9,
        initialAngle: 0,
        meshes: [
          {
            type: 'sphere',
            args: [0.16, 20, 20],
            position: [0, 0, 0],
          },
        ],
      },
    ],
  },
  {
    id: 'methane-tetrahedron',
    categoryId: 'chemistry',
    title: 'Methane (CH₄) Tetrahedral Molecule',
    subtitle: 'sp³ hybridized covalent geometry',
    overview:
      'Rotate around a tetrahedral carbon molecule to inspect symmetric covalent bond angles and electron shielding.',
    accent: 'violet',
    defaultCamera: { position: [2.6, 2.1, 4.4], target: [0, 0, 0] },
    parts: [
      {
        id: 'carbon-atom',
        name: 'Central Carbon Atom (sp³)',
        description:
          'Tetravalent Group 14 atom hybridized into four equivalent sp³ orbitals.',
        functionText:
          'Forms the central structural hub sharing one electron with each of four hydrogen atoms.',
        facts: [
          'Symmetric electron-pair repulsion sets every H–C–H bond angle to 109.5°.',
          'Carbon’s four covalent bonds make it the backbone of organic chemistry.',
        ],
        color: '#3b82f6',
        highlightColor: '#93c5fd',
        meshes: [
          {
            type: 'sphere',
            args: [0.58, 30, 30],
            position: [0, 0, 0],
          },
        ],
      },
      {
        id: 'sigma-bonds',
        name: 'Sigma (σ) Covalent Bonds',
        description:
          'Head-on orbital overlap cylinders linking the carbon center to four vertices.',
        functionText:
          'Hold the molecule together through shared electron pairs between atomic nuclei.',
        facts: [
          'Each C–H sigma bond has a bond length of roughly 109 picometers.',
          'Single sigma bonds allow free rotation around the bond axis.',
        ],
        color: '#64748b',
        highlightColor: '#cbd5e1',
        meshes: [
          { type: 'cylinder', args: [0.09, 0.09, 1.35, 16], position: [0, 0.72, 0] },
          { type: 'cylinder', args: [0.09, 0.09, 1.35, 16], position: [0.64, -0.25, 0.36], rotation: [0.46, 0, -1.16] },
          { type: 'cylinder', args: [0.09, 0.09, 1.35, 16], position: [-0.64, -0.25, 0.36], rotation: [0.46, 0, 1.16] },
          { type: 'cylinder', args: [0.09, 0.09, 1.35, 16], position: [0, -0.25, -0.74], rotation: [-1.18, 0, 0] },
        ],
      },
      {
        id: 'hydrogen-atoms',
        name: 'Tetrahedral Hydrogen Atoms',
        description:
          'Four outer hydrogen nuclei positioned at the vertices of a regular tetrahedron.',
        functionText:
          'Complete their 2-electron valence duet by sharing one electron each with carbon.',
        facts: [
          'Each hydrogen atom consists of a single proton and single valence electron.',
          'Equal electronegativity pulling symmetrically in 3D makes CH₄ a nonpolar gas.',
        ],
        color: '#38bdf8',
        highlightColor: '#e0f2fe',
        meshes: [
          { type: 'sphere', args: [0.3, 24, 24], position: [0, 1.45, 0] },
          { type: 'sphere', args: [0.3, 24, 24], position: [1.26, -0.48, 0.72] },
          { type: 'sphere', args: [0.3, 24, 24], position: [-1.26, -0.48, 0.72] },
          { type: 'sphere', args: [0.3, 24, 24], position: [0, -0.48, -1.45] },
        ],
      },
      {
        id: 'valence-cloud',
        name: 'Valence Electron Shell',
        description:
          'Translucent outer probability envelope enclosing the shared molecular orbitals.',
        functionText:
          'Defines the molecule’s effective steric boundary and weak intermolecular dispersion surface.',
        facts: [
          'Because outer charge is evenly distributed, methane only exhibits weak London dispersion forces.',
          'This explains why methane boils at -161.5 °C despite similar mass to water.',
        ],
        color: '#a855f7',
        highlightColor: '#f3e8ff',
        transparent: true,
        opacity: 0.24,
        meshes: [
          {
            type: 'icosahedron',
            args: [1.95, 2],
            position: [0, 0.1, 0],
            wireframe: true,
          },
        ],
      },
    ],
  },
  {
    id: 'wind-turbine',
    categoryId: 'engineering',
    title: 'Wind Turbine Drivetrain Assembly',
    subtitle: 'Aerodynamic energy conversion system',
    overview:
      'Inspect how airfoil blades capture wind kinetic energy and transfer torque through the nacelle drivetrain.',
    accent: 'blue',
    defaultCamera: { position: [3.2, 2.0, 5.4], target: [0, 0.4, 0] },
    parts: [
      {
        id: 'rotor-blades',
        name: 'Composite Airfoil Blades',
        description:
          'Three lightweight fiberglass/carbon-composite blades arranged 120° apart.',
        functionText:
          'Generate aerodynamic lift from wind flow, turning the main rotor shaft smoothly.',
        facts: [
          'Blades are twisted along their span so tip and root maintain optimal angles of attack.',
          'Blade tips on utility turbines can travel faster than 250 km/h.',
        ],
        color: '#38bdf8',
        highlightColor: '#e0f2fe',
        animate: 'spinZ',
        groupPosition: [0, 1.15, 0.78],
        meshes: [
          { type: 'box', args: [0.22, 1.55, 0.08], position: [0, 0.82, 0], rotation: [0, 0.22, 0] },
          { type: 'box', args: [0.22, 1.55, 0.08], position: [0.71, -0.41, 0], rotation: [0.22, 0, -2.09] },
          { type: 'box', args: [0.22, 1.55, 0.08], position: [-0.71, -0.41, 0], rotation: [-0.22, 0, 2.09] },
        ],
      },
      {
        id: 'rotor-hub',
        name: 'Aerodynamic Rotor Hub',
        description:
          'Contoured spinner cone coupling all three blades to the main low-speed shaft.',
        functionText:
          'Houses hydraulic or electric pitch actuators that feather blades during high winds.',
        facts: [
          'Pitching blades into the wind limits rotational speed during storms.',
          'The streamlined nose cone reduces turbulent airflow around the blade roots.',
        ],
        color: '#3b82f6',
        highlightColor: '#93c5fd',
        meshes: [
          {
            type: 'cone',
            args: [0.34, 0.65, 24],
            position: [0, 1.15, 0.96],
            rotation: [Math.PI / 2, 0, 0],
          },
        ],
      },
      {
        id: 'nacelle',
        name: 'Nacelle & Gearbox Housing',
        description:
          'Weatherproof enclosure atop the tower containing the gearbox, brake, and generator.',
        functionText:
          'Steps up slow rotor RPM into high-speed rotation to drive the electromagnetic generator.',
        facts: [
          'A yaw drive rotates the entire nacelle so the rotor always faces incoming wind.',
          'Planetary gearboxes often use ratios near 1:90 to reach generator speed.',
        ],
        color: '#8b5cf6',
        highlightColor: '#d8b4fe',
        meshes: [
          {
            type: 'box',
            args: [0.72, 0.64, 1.45],
            position: [0, 1.15, -0.05],
          },
        ],
      },
      {
        id: 'tower',
        name: 'Tubular Steel Tower & Base',
        description:
          'Tapered structural column anchored to a reinforced concrete foundation.',
        functionText:
          'Elevates the rotor into faster, less turbulent winds while resisting bending and vibration loads.',
        facts: [
          'Wind speed increases significantly with height above ground friction.',
          'Internal ladders and power cables run safely inside the hollow steel column.',
        ],
        color: '#64748b',
        highlightColor: '#cbd5e1',
        meshes: [
          {
            type: 'cylinder',
            args: [0.22, 0.36, 2.55, 24],
            position: [0, -0.35, -0.1],
          },
          {
            type: 'cylinder',
            args: [0.95, 1.05, 0.22, 28],
            position: [0, -1.65, -0.1],
          },
        ],
      },
    ],
  },
];
