/** Shared, source-authoritative geometry for the Chapter 2 Saltline rescue. No art export may redefine these mechanics. */
export const DRAIN_RESCUE_LAYOUT = {
  gridSize: 8,
  miloStart: { x: 3, y: 7 },
  residents: [
    { id: 'left', x: 2, y: 3 },
    { id: 'middle', x: 3, y: 3 },
    { id: 'right', x: 4, y: 3 },
  ],
  pursuers: [
    {
      id: 'lantern', label: 'Lantern bearer', role: 'lantern_bearer',
      x: 0, y: 1, hp: 4, maxHp: 4,
      intent: 'approach_milo', intentText: 'Sweeps the culvert and closes on Milo.',
    },
    {
      id: 'blocker', label: 'Stair blocker', role: 'stair_blocker',
      x: 6, y: 2, hp: 4, maxHp: 4,
      intent: 'take_stairs', intentText: 'Moves to block the north stairs.',
    },
    {
      id: 'cutter', label: 'Sluice cutter', role: 'resident_cutter',
      x: 7, y: 3, hp: 3, maxHp: 3,
      intent: 'approach_resident', intentText: 'Moves to cut off the nearest trapped resident.',
    },
  ],
  rescueGate: { x: 3, y: 4 },
  plankPoint: { x: 3, y: 5 },
  mainExits: [{ x: 6, y: 0 }, { x: 7, y: 0 }],
  backExits: [{ x: 0, y: 0 }, { x: 0, y: 1 }],
  tide: { initialRow: 7, roundsUntilSurge: 2, intervalTurns: 2, rowsPerSurge: 1 },
  movement: { miloMaxManhattanDistance: 3, actionsPerTurn: 1 },
  costs: { witnessesPerResidentLost: 2, composurePerFloodedSurge: 1 },
  pursuerTurnOrder: ['blocker', 'cutter', 'lantern'],
} as const;
