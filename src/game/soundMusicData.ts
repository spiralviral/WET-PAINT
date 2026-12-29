export const JAZZ_BARS: Array<{
  bass: [number, number, number, number]; // 4 quarter-note MIDI pitches
  chord: number[]; // warm background pad tones (MIDI)
  horn?: Array<{ beat: number; midi: number; dur: number; vel: number }>;
}> = [
  // Dm9
  {
    bass: [38, 41, 45, 44],
    chord: [53, 57, 60, 64],
    horn: [
      { beat: 0.5, midi: 65, dur: 1.5, vel: 0.72 },
      { beat: 2.66, midi: 64, dur: 0.8, vel: 0.55 },
    ],
  },
  // Gm9
  {
    bass: [43, 46, 50, 49],
    chord: [53, 58, 62, 65],
    horn: [{ beat: 0.0, midi: 62, dur: 2.3, vel: 0.65 }],
  },
  // Em7b5
  {
    bass: [40, 43, 46, 44],
    chord: [55, 58, 62, 64],
    horn: [
      { beat: 1.5, midi: 67, dur: 1.1, vel: 0.7 },
      { beat: 3.0, midi: 65, dur: 0.85, vel: 0.6 },
    ],
  },
  // A7alt
  {
    bass: [45, 43, 41, 40],
    chord: [55, 61, 65, 68],
    horn: [{ beat: 0.0, midi: 61, dur: 2.8, vel: 0.68 }],
  },
  // Dm9
  {
    bass: [38, 45, 41, 42],
    chord: [53, 57, 60, 64],
    horn: [{ beat: 2.0, midi: 69, dur: 1.6, vel: 0.75 }],
  },
  // Bbmaj7
  {
    bass: [46, 45, 43, 41],
    chord: [53, 57, 62, 65],
    horn: [
      { beat: 0.33, midi: 67, dur: 1.2, vel: 0.62 },
      { beat: 2.5, midi: 65, dur: 1.1, vel: 0.58 },
    ],
  },
  // Gm6
  {
    bass: [43, 40, 41, 43],
    chord: [52, 55, 58, 62],
    horn: [{ beat: 1.0, midi: 64, dur: 2.1, vel: 0.6 }],
  },
  // A7b9 -> turn back to Dm9
  {
    bass: [45, 40, 43, 39],
    chord: [55, 58, 61, 64],
    horn: [{ beat: 0.66, midi: 62, dur: 1.0, vel: 0.5 }, { beat: 2.33, midi: 60, dur: 1.3, vel: 0.58 }],
  },
];

interface DroneProfile {
  freqs: [number, number, number];
  cutoff: number;
  q: number;
  lfoRate: number;
  gain: number;
  wave: OscillatorType;
  pulseGain: number;
}

export const DRONE_PROFILES: Record<'investigation' | 'magic' | 'dread', DroneProfile> = {
  // Hollow fifths & low water tank resonance
  investigation: {
    freqs: [55.0, 55.45, 82.41],
    cutoff: 290,
    q: 2.4,
    lfoRate: 0.08,
    gain: 0.24,
    wave: 'sawtooth',
    pulseGain: 0.0,
  },
  // Tritone shimmer & uncanny wet-paint overtone
  magic: {
    freqs: [73.42, 103.83, 155.56],
    cutoff: 620,
    q: 4.5,
    lfoRate: 0.19,
    gain: 0.22,
    wave: 'triangle',
    pulseGain: 0.02,
  },
  // Dark sub beat & dissonant minor-second tension
  dread: {
    freqs: [46.25, 49.0, 69.3],
    cutoff: 210,
    q: 3.2,
    lfoRate: 0.13,
    gain: 0.28,
    wave: 'sawtooth',
    pulseGain: 0.08,
  },
};

