import { createAssetPackageMetadata } from './assetPackage';

export const WET_PAINT_MAP_SCHEMA = 'wet-paint.encounter-map/v1' as const;
export const GRID_SIZE = 8 as const;

export type WetPaintTerrain = 'floor' | 'stone' | 'water' | 'flood' | 'void';
export type WetPaintObstacle = 'none' | 'wall' | 'barrier' | 'pillar';
export type WetPaintObjectiveKind = 'escape' | 'rescue' | 'evidence' | 'hold';
export type WetPaintInteractableKind = 'cover' | 'switch' | 'gate' | 'evidence' | 'ladder' | 'plank';

export interface WetPaintCell {
  x: number;
  y: number;
  terrain: WetPaintTerrain;
  obstacle: WetPaintObstacle;
  label?: string;
}

export interface WetPaintUnit {
  id: string;
  name: string;
  team: 'player' | 'companion' | 'enemy' | 'resident';
  encounterRole?: string;
  vitalLabel?: string;
  notes?: string;
  companionId?: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  nerve: number;
  maxNerve: number;
  move: number;
  range: number;
  damageMin: number;
  damageMax: number;
  role?: 'commander' | 'protector' | 'flanker' | 'interceptor' | 'breaker';
}

export interface WetPaintMapObjective {
  id: string;
  kind: WetPaintObjectiveKind;
  label: string;
  x: number;
  y: number;
}

export interface WetPaintMapInteractable {
  id: string;
  kind: WetPaintInteractableKind;
  label: string;
  x: number;
  y: number;
  effect: string;
}

export interface WetPaintEncounterMap {
  schemaVersion: typeof WET_PAINT_MAP_SCHEMA;
  id: string;
  name: string;
  encounterId: string;
  targetSceneId: string | null;
  storyArtId: string | null;
  scenario?: SaltlineRescueReference;
  width: 8;
  height: 8;
  cells: WetPaintCell[];
  coverTiles: { x: number; y: number; label: string }[];
  exitTiles: { x: number; y: number }[];
  units: WetPaintUnit[];
  objectives: WetPaintMapObjective[];
  interactables: WetPaintMapInteractable[];
  provenance: {
    repository: 'spiralviral/WET-PAINT';
    sourceCommitSha: string;
    sourceManifestSha256: string;
    sourceManifestPath: string;
    generatedAt: string;
  };
}

export interface SaltlineRescueReference {
  encounterId: string; gridSize: number; miloStart: { x: number; y: number };
  residents: ReadonlyArray<{ id: string; x: number; y: number }>;
  pursuers: ReadonlyArray<{
    id: string; label: string; role: string; x: number; y: number; hp: number; maxHp: number;
    intent: string; intentText: string;
  }>;
  rescueGate: { x: number; y: number }; plankPoint: { x: number; y: number };
  mainExits: ReadonlyArray<{ x: number; y: number }>;
  backExits: ReadonlyArray<{ x: number; y: number }>;
  tide: { initialRow: number; roundsUntilSurge: number; intervalTurns: number; rowsPerSurge: number };
  movement: { miloMaxManhattanDistance: number; actionsPerTurn: number };
  costs: { witnessesPerResidentLost: number; composurePerFloodedSurge: number };
  pursuerTurnOrder: ReadonlyArray<string>;
}

export interface WetPaintMapReference {
  gridSize: number;
  moveRange: number;
  coverDefenseBonus: number;
  coverTiles: ReadonlyArray<{ x: number; y: number; label: string }>;
  exitTiles: ReadonlyArray<{ x: number; y: number }>;
  enemyUnits: ReadonlyArray<WetPaintUnit>;
  encounters: ReadonlyArray<{ id: string; title: string; mode: string; location: string }>;
  protagonist: { id: string; name: string; role: string; maxComposure: number };
  cast: ReadonlyArray<{ id: string; name: string; role: string }>;
  saltlineRescue?: SaltlineRescueReference;
}

export interface WetPaintSourceMeta {
  repo: 'spiralviral/WET-PAINT';
  sourceCommitSha: string;
  sourceManifestSha256: string;
  sourceManifestPath: string;
}

export function createStarterWetPaintMap(
  reference: WetPaintMapReference,
  source: WetPaintSourceMeta,
  now = new Date().toISOString(),
): WetPaintEncounterMap {
  if (reference.saltlineRescue) return createSaltlineRescueMap(reference, source, now);
  const units: WetPaintUnit[] = [
    { id: reference.protagonist.id, name: reference.protagonist.name, team: 'player',
      x: 3, y: 7, hp: reference.protagonist.maxComposure, maxHp: reference.protagonist.maxComposure,
      nerve: 10, maxNerve: 10, move: reference.moveRange, range: 2, damageMin: 2, damageMax: 4 },
    ...structuredClone(reference.enemyUnits),
  ];
  const cells: WetPaintCell[] = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
    x: i % GRID_SIZE, y: Math.floor(i / GRID_SIZE), terrain: 'floor', obstacle: 'none',
  }));
  for (const tile of reference.coverTiles) {
    cells[tile.y * GRID_SIZE + tile.x] = { ...cells[tile.y * GRID_SIZE + tile.x], obstacle: 'barrier', label: tile.label };
  }
  return {
    schemaVersion: WET_PAINT_MAP_SCHEMA, id: 'wet-paint-gallery-8x8', name: 'Koru Bellhouse Gallery',
    encounterId: reference.encounters.find((item) => item.mode === 'grid')?.id ?? 'test_grid_gallery',
    targetSceneId: null, storyArtId: null, width: GRID_SIZE, height: GRID_SIZE, cells,
    coverTiles: reference.coverTiles.map((tile) => ({ ...tile })), exitTiles: reference.exitTiles.map((tile) => ({ ...tile })), units,
    objectives: reference.exitTiles.map((tile, index) => ({
      id: 'objective-exit-' + index, kind: 'escape', label: 'North exit ' + (index + 1), x: tile.x, y: tile.y,
    })),
    interactables: reference.coverTiles.map((tile, index) => ({
      id: 'interactable-cover-' + index, kind: 'cover', label: tile.label || 'Display case',
      x: tile.x, y: tile.y, effect: 'Current gallery contract: +cover defence when adjacent.',
    })),
    provenance: { repository: source.repo, sourceCommitSha: source.sourceCommitSha,
      sourceManifestSha256: source.sourceManifestSha256, sourceManifestPath: source.sourceManifestPath, generatedAt: now },
  };
}

function createSaltlineRescueMap(reference: WetPaintMapReference, source: WetPaintSourceMeta, now: string): WetPaintEncounterMap {
  const scenario = reference.saltlineRescue!;
  if (scenario.gridSize !== GRID_SIZE) throw new Error('Saltline rescue layout must remain 8×8.');
  const exits = [...scenario.mainExits, ...scenario.backExits].map(({ x, y }) => ({ x, y }));
  const units: WetPaintUnit[] = [
    {
      id: reference.protagonist.id, name: reference.protagonist.name, team: 'player',
      x: scenario.miloStart.x, y: scenario.miloStart.y,
      hp: reference.protagonist.maxComposure, maxHp: reference.protagonist.maxComposure,
      nerve: 0, maxNerve: 0, move: scenario.movement.miloMaxManhattanDistance,
      range: 0, damageMin: 0, damageMax: 0, vitalLabel: 'Composure',
      notes: 'Composure is a read-only reference; this map introduces no HP or combat rule.',
    },
    ...scenario.residents.map((resident, index): WetPaintUnit => ({
      id: 'resident-' + resident.id, name: 'Resident ' + (index + 1) + ' · ' + resident.id,
      team: 'resident', x: resident.x, y: resident.y,
      hp: 0, maxHp: 0, nerve: 0, maxNerve: 0, move: 0, range: 0, damageMin: 0, damageMax: 0,
      notes: 'Rescue objective, not a combat unit. Status and witness outcomes remain in DrainRescueState.',
    })),
    ...scenario.pursuers.map((pursuer): WetPaintUnit => ({
      id: pursuer.id, name: pursuer.label, team: 'enemy', x: pursuer.x, y: pursuer.y,
      hp: pursuer.hp, maxHp: pursuer.maxHp, nerve: 0, maxNerve: 0, move: 1, range: 1,
      damageMin: 0, damageMax: 0, encounterRole: pursuer.role,
      notes: 'Dedicated DrainPursuerState; generic GridUnitDef fields are not used by this encounter.',
    })),
  ];
  const cells: WetPaintCell[] = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
    const x = index % GRID_SIZE; const y = Math.floor(index / GRID_SIZE);
    return { x, y, terrain: y >= scenario.tide.initialRow ? 'water' : 'floor', obstacle: 'none' };
  });
  return {
    schemaVersion: WET_PAINT_MAP_SCHEMA, id: 'saltline-underdrains-ch2-drain-rescue-v1',
    name: 'Saltline Underdrains · Chapter 2 Rescue', encounterId: scenario.encounterId,
    targetSceneId: 'saltline-underdrains', storyArtId: 'saltline_underdrains',
    width: GRID_SIZE, height: GRID_SIZE, cells, coverTiles: [], exitTiles: exits, units,
    objectives: [
      ...scenario.residents.map((resident, index) => ({
        id: 'rescue-resident-' + resident.id, kind: 'rescue' as const,
        label: 'Rescue resident ' + (index + 1) + ' · ' + resident.id, x: resident.x, y: resident.y,
      })),
      ...exits.map((exit, index) => ({
        id: 'escape-route-' + index, kind: 'escape' as const,
        label: index < scenario.mainExits.length ? 'North stairs' : 'Latch west back grate',
        x: exit.x, y: exit.y,
      })),
    ],
    interactables: [
      { id: 'sluice-release-bar', kind: 'gate', label: 'Rusted sluice release bar',
        x: scenario.rescueGate.x, y: scenario.rescueGate.y,
        effect: 'Adjacent action opens the sluice; each trapped resident is pulled through separately.' },
      { id: 'dry-mill-plank', kind: 'plank', label: 'Dry mill plank',
        x: scenario.plankPoint.x, y: scenario.plankPoint.y,
        effect: 'Adjacent action braces the plank and delays the next tide surge by one turn.' },
      { id: 'latch-west-back-grate', kind: 'gate', label: 'Latch back grate',
        x: scenario.backExits[1].x, y: scenario.backExits[1].y,
        effect: 'Requires Latch as an active party member; enables the west exits.' },
    ],
    scenario: structuredClone(scenario),
    provenance: { repository: source.repo, sourceCommitSha: source.sourceCommitSha,
      sourceManifestSha256: source.sourceManifestSha256, sourceManifestPath: source.sourceManifestPath, generatedAt: now },
  };
}



export function validateWetPaintMap(map: WetPaintEncounterMap): string[] {
  const issues: string[] = [];
  if (map.width !== GRID_SIZE || map.height !== GRID_SIZE) issues.push('WET-PAINT encounters must be exactly 8×8.');
  if (map.cells.length !== GRID_SIZE * GRID_SIZE) issues.push('Map requires exactly 64 cell records.');
  const cellKeys = new Set<string>();
  for (const cell of map.cells) {
    if (!Number.isInteger(cell.x) || !Number.isInteger(cell.y) || cell.x < 0 || cell.x >= GRID_SIZE || cell.y < 0 || cell.y >= GRID_SIZE) {
      issues.push('Cell coordinate is outside the 8×8 grid.');
      continue;
    }
    const key = cell.x + ',' + cell.y;
    if (cellKeys.has(key)) issues.push('Duplicate cell coordinate: ' + key);
    cellKeys.add(key);
    if (!['floor', 'stone', 'water', 'flood', 'void'].includes(cell.terrain)) issues.push('Invalid terrain at ' + key);
    if (!['none', 'wall', 'barrier', 'pillar'].includes(cell.obstacle)) issues.push('Invalid obstacle at ' + key);
  }
  if (cellKeys.size !== 64) issues.push('Map must define every coordinate from (0,0) to (7,7).');
  const unitIds = new Set<string>();
  for (const unit of map.units) {
    if (unit.x < 0 || unit.x >= GRID_SIZE || unit.y < 0 || unit.y >= GRID_SIZE) issues.push('Unit outside grid: ' + unit.id);
    if (!unit.id || !unit.name || !['player', 'companion', 'enemy', 'resident'].includes(unit.team)) issues.push('Invalid unit identity/team.');
    if (unitIds.has(unit.id)) issues.push('Duplicate unit id: ' + unit.id);
    unitIds.add(unit.id);
    for (const field of ['hp', 'maxHp', 'nerve', 'maxNerve', 'move', 'range', 'damageMin', 'damageMax'] as const) {
      if (!Number.isFinite(unit[field]) || unit[field] < 0) issues.push('Invalid unit field ' + field + ': ' + unit.id);
    }
  }
  for (const item of [...map.coverTiles, ...map.exitTiles, ...map.objectives, ...map.interactables]) {
    if (item.x < 0 || item.x >= GRID_SIZE || item.y < 0 || item.y >= GRID_SIZE) issues.push('Map marker outside grid: ' + item.x + ',' + item.y);
  }
  if (!/^[a-f0-9]{40}$/.test(map.provenance.sourceCommitSha)) issues.push('Missing or invalid source commit provenance.');
  if (!/^[a-f0-9]{64}$/.test(map.provenance.sourceManifestSha256)) issues.push('Missing or invalid source manifest provenance.');
  if (map.scenario && (map.scenario.gridSize !== GRID_SIZE || map.encounterId !== map.scenario.encounterId)) issues.push('Scenario identity or grid size does not match this map.');
  return [...new Set(issues)];
}

export function isWetPaintMapSourceCurrent(map: WetPaintEncounterMap, source: WetPaintSourceMeta): boolean {
  return map.provenance.repository === source.repo &&
    map.provenance.sourceCommitSha === source.sourceCommitSha &&
    map.provenance.sourceManifestSha256 === source.sourceManifestSha256 &&
    map.provenance.sourceManifestPath === source.sourceManifestPath;
}

export function updateWetPaintCell(
  map: WetPaintEncounterMap, x: number, y: number,
  patch: Partial<Pick<WetPaintCell, 'terrain' | 'obstacle' | 'label'>>,
): WetPaintEncounterMap {
  if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) throw new Error('Cell coordinate outside 8×8 grid.');
  return { ...map, cells: map.cells.map((cell) => cell.x === x && cell.y === y ? { ...cell, ...patch } : cell) };
}

export function toWETPaintGameContract(map: WetPaintEncounterMap) {
  const issues = validateWetPaintMap(map);
  if (issues.length) throw new Error('Cannot export invalid WET-PAINT map: ' + issues.join(' '));
  const saltlineRescue = map.encounterId === 'ch2_drain_rescue';
  return {
    schemaVersion: WET_PAINT_MAP_SCHEMA, encounterId: map.encounterId,
    targetSceneId: map.targetSceneId, storyArtId: map.storyArtId, gridSize: GRID_SIZE,
    coverTiles: map.coverTiles.map(({ x, y, label }) => ({ x, y, label })),
    exitTiles: map.exitTiles.map(({ x, y }) => ({ x, y })),
    enemyUnits: saltlineRescue ? [] : map.units.filter((unit) => unit.team === 'enemy').map((unit) => ({ ...unit })),
    studioExtensions: {
      note: saltlineRescue
        ? 'Chapter 2 Saltline rescue uses dedicated DrainRescueState in the game. This is a parity-checked authoring mirror, not importable runtime state.'
        : 'Generic grid export uses coverTiles, exitTiles and GridUnitDef enemyUnits. Terrain, obstacles and markers remain Studio extensions.',
      scenario: map.scenario ? structuredClone(map.scenario) : null,
      cells: map.cells.map((cell) => ({ ...cell })), units: map.units.map((unit) => ({ ...unit })),
      objectives: map.objectives.map((item) => ({ ...item })),
      interactables: map.interactables.map((item) => ({ ...item })),
    },
  };
}



export function wetPaintMapFileName(map: WetPaintEncounterMap): string {
  const slug = map.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  return (slug || 'wet-paint-encounter-map') + '-' + map.encounterId.replace(/[^a-z0-9_-]/gi, '-') + '.json';
}

export function createWetPaintMapMetadata(map: WetPaintEncounterMap, jsonFileName: string, exportedAt = map.provenance.generatedAt) {
  return createAssetPackageMetadata({
    kind: 'encounter-map-json',
    name: map.name,
    fileName: jsonFileName,
    format: 'json',
    width: GRID_SIZE,
    height: GRID_SIZE,
    sourceCommitSha: map.provenance.sourceCommitSha,
    sourceManifestSha256: map.provenance.sourceManifestSha256,
    targetSceneId: map.targetSceneId,
    storyArtId: map.storyArtId,
    extra: {
      exportedAt,
      encounterId: map.encounterId,
      schemaVersion: WET_PAINT_MAP_SCHEMA,
    },
  });
}
