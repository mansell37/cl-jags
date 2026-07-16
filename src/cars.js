// The garage collection. Add a new car by adding an entry here —
// keep them in the order they should appear along the timeline.
//
// bodyType: 'sedan' | 'hatch' | 'wagon' | 'crossover' | 'outback'
//   (used to pick a fallback shape for cars without their own blueprint
//   in carFactory.js — the six cars below each have a custom blueprint)
// story: personal anecdote, shown on the info card when not empty.
//
// Optional real 3D model (replaces the procedural car when present):
//   modelFile: 'file.glb' placed in public/models/
//   modelRotationY: radians to rotate so the car faces +Z (its nose forward)
//   modelScale / modelYOffset: fine-tuning multiplier / lift if needed

export const CARS = [
  {
    id: 'lancer-1993',
    owner: 'Matt Ansell',
    year: 1993,
    make: 'Mitsubishi',
    model: 'Lancer',
    trim: 'CC series',
    colorName: 'Green',
    colorHex: 0x3a7d44,
    bodyType: 'sedan',
    engine: '1.5L 4G15 four-cylinder',
    power: '~69 kW (92 hp)',
    drivetrain: 'Front-wheel drive',
    facts: [
      'The CC-series Lancer (1991–96) shared its bones with the Mitsubishi Mirage and was a huge seller in Australia and New Zealand.',
      'This generation gave birth to a legend: the very first Lancer Evolution launched in 1992 on the same platform.',
      'The Lancer nameplate dates back to 1973 and racked up rally wins almost immediately, taking the Safari Rally in 1974.',
    ],
    story: '',
  },
  {
    id: 'corolla-1996',
    owner: 'Matt Ansell',
    year: 1996,
    make: 'Toyota',
    model: 'Corolla Hatch',
    trim: 'E110 generation',
    colorName: 'Beige',
    colorHex: 0xcfc3a5,
    bodyType: 'hatch',
    engine: '1.6L 4A-FE four-cylinder',
    power: '~77 kW (103 hp)',
    drivetrain: 'Front-wheel drive',
    facts: [
      'In 1997, while this car was on the road, the Corolla overtook the VW Beetle to become the best-selling car nameplate in history.',
      'The 4A-FE engine family is famous for shrugging off 300,000+ km with basic maintenance — the definition of unkillable.',
      '"Corolla" is Latin for "small crown", following Toyota\'s crown-themed naming tradition (Crown, Corona, Camry).',
    ],
    story: '',
  },
  {
    id: 'legacy-2002',
    owner: 'Matt Ansell',
    year: 2002,
    make: 'Subaru',
    model: 'Legacy',
    trim: '3rd generation (BE/BH)',
    colorName: 'British Racing Green',
    colorHex: 0x0f4d35,
    bodyType: 'wagon',
    engine: '2.5L EJ25 flat-four (boxer)',
    power: '~115 kW (154 hp)',
    drivetrain: 'Symmetrical All-Wheel Drive',
    facts: [
      'Every Legacy ever built has a horizontally-opposed "boxer" engine sitting low in the nose — the secret to its planted, sure-footed handling.',
      'The original Legacy announced itself in 1989 by setting an FIA world speed-endurance record: 100,000 km at an average of 223 km/h.',
      'The third generation cemented the Legacy wagon as the unofficial car of New Zealand — AWD, gravel-ready, and ski-field proof.',
    ],
    story: '',
  },
  {
    id: 'legacy-30r-2005',
    owner: 'Matt Ansell',
    year: 2005,
    make: 'Subaru',
    model: 'Legacy 3.0R',
    trim: '4th generation (BL/BP)',
    colorName: 'Silver',
    colorHex: 0xc3c8cc,
    bodyType: 'wagon',
    twinExhaust: true,
    engine: '3.0L EZ30R flat-six (boxer)',
    power: '180 kW (245 hp) / 297 Nm',
    drivetrain: 'Symmetrical All-Wheel Drive',
    facts: [
      'The EZ30R flat-six revs to 7,300 rpm and breathes through a signature twin dual exhaust — Subaru\'s smoothest engine ever, often called a "poor man\'s Porsche flat-six".',
      'The fourth-generation Legacy won Japan Car of the Year 2003–04, the first time Subaru ever took the award.',
      'The 3.0R was the flagship: variable valve lift, five-speed auto, and available McIntosh premium audio straight from Japan.',
    ],
    story: '',
  },
  {
    id: 'xv-2016',
    owner: 'Matt Ansell',
    year: 2016,
    make: 'Subaru',
    model: 'XV',
    trim: '1st generation (GP)',
    colorName: 'Silver',
    colorHex: 0xc9cdd1,
    bodyType: 'crossover',
    roofRails: true,
    engine: '2.0L FB20 flat-four (boxer)',
    power: '110 kW (148 hp)',
    drivetrain: 'Symmetrical All-Wheel Drive',
    facts: [
      'Known as the Crosstrek in North America, the XV is essentially an Impreza hatch jacked up to 220 mm of ground clearance — more than many "real" SUVs.',
      'It arrived just as the world went crossover-mad, and became one of Subaru\'s best-selling models globally.',
      'The FB-series boxer brought chain-driven cams and much better fuel economy to Subaru\'s classic flat-four layout.',
    ],
    story: '',
  },
  {
    id: 'outback-2025',
    owner: 'Matt Ansell',
    year: 2025,
    make: 'Subaru',
    model: 'Outback',
    trim: '6th generation (BT)',
    colorName: 'White, with roof racks',
    colorHex: 0xf1f2ee,
    bodyType: 'outback',
    roofRacks: true,
    engine: '2.5L FB25 flat-four (boxer)',
    power: '138 kW (185 hp)',
    drivetrain: 'Symmetrical All-Wheel Drive + X-Mode',
    facts: [
      'The Outback invented the "lifted wagon" segment in 1994 — Subaru put Crocodile Dundee (Paul Hogan) in the ads and never looked back.',
      '213 mm of ground clearance and standard ladder-style roof rails: the roof racks aren\'t an accessory, they\'re the whole point.',
      'Thirty-two years after the Lancer that started this garage, it still follows the same recipe as every Subaru here: boxer engine, symmetrical AWD.',
    ],
    story: '',
  },
];
