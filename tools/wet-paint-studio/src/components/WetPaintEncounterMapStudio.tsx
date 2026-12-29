import React, { useMemo, useState } from 'react';
import {
  createStarterWetPaintMap,
  createWetPaintMapMetadata,
  toWETPaintGameContract,
  updateWetPaintCell,
  validateWetPaintMap,
  isWetPaintMapSourceCurrent,
  wetPaintMapFileName,
  type WetPaintEncounterMap,
  type WetPaintInteractableKind,
  type WetPaintMapObjective,
  type WetPaintObjectiveKind,
  type WetPaintTerrain,
  type WetPaintUnit,
} from '../lib/wetPaintEncounterMap';
import { downloadTextFile, makeId } from '../lib/storage';
import { CURRENT_SOURCE } from '../data/currentSource';
import { ENCOUNTER_MAP_REFERENCE } from '../data/encounterMapReference';
import { createAssetPackageMetadata } from '../lib/assetPackage';

const STORAGE_KEY = 'wet-paint-studio:encounter-map:saltline-v1';
const TERRAIN: { id: WetPaintTerrain; label: string; color: string }[] = [
  { id: 'floor', label: 'Floor', color: '#11191d' },
  { id: 'stone', label: 'Stone', color: '#526066' },
  { id: 'water', label: 'Water', color: '#263c46' },
  { id: 'flood', label: 'Flood', color: '#263c46' },
  { id: 'void', label: 'Void', color: '#181a1b' },
];

type Tool = 'terrain' | 'obstacle' | 'cover' | 'exit' | 'objective' | 'interactable' | 'unit';

const sourceMeta = {
  repo: 'spiralviral/WET-PAINT' as const,
  sourceCommitSha: CURRENT_SOURCE.sourceCommitSha,
  sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,
  sourceManifestPath: CURRENT_SOURCE.sourceManifestPath,
};

function loadSavedMap(): WetPaintEncounterMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as WetPaintEncounterMap;
      if (!validateWetPaintMap(saved).length && isWetPaintMapSourceCurrent(saved, sourceMeta) &&
          saved.encounterId === 'ch2_drain_rescue' && saved.targetSceneId === 'saltline-underdrains') return saved;
    }
  } catch { /* stale or malformed drafts fall back to current source-derived data */ }
  return createStarterWetPaintMap(ENCOUNTER_MAP_REFERENCE, sourceMeta, CURRENT_SOURCE.sourceCommitDate);
}

export const WetPaintEncounterMapStudio: React.FC = () => {
  const [doc, setDoc] = useState<WetPaintEncounterMap>(() => loadSavedMap());
  const [tool, setTool] = useState<Tool>('terrain');
  const [terrain, setTerrain] = useState<WetPaintTerrain>('stone');
  const [obstacle, setObstacle] = useState<'none' | 'wall' | 'barrier' | 'pillar'>('none');
  const [objectiveKind, setObjectiveKind] = useState<WetPaintObjectiveKind>('rescue');
  const [interactableKind, setInteractableKind] = useState<WetPaintInteractableKind>('gate');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('milo');
  const [placementTeam, setPlacementTeam] = useState<'player' | 'companion' | 'enemy' | 'resident'>('companion');
  const [status, setStatus] = useState('Saltline Underdrains · Chapter 2 rescue · source-derived layout');
  const [showExtensions, setShowExtensions] = useState(true);

  const issues = useMemo(() => validateWetPaintMap(doc), [doc]);
  const selectedUnit = doc.units.find((unit) => unit.id === selectedUnitId);

  const update = (next: WetPaintEncounterMap) => setDoc({
    ...next,
    provenance: { ...next.provenance, sourceCommitSha: CURRENT_SOURCE.sourceCommitSha,
      sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256, generatedAt: new Date().toISOString() },
  });

  const handleCell = (x: number, y: number) => {
    if (tool === 'terrain') {
      update(updateWetPaintCell(doc, x, y, { terrain }));
    } else if (tool === 'obstacle') {
      update(updateWetPaintCell(doc, x, y, { obstacle }));
    } else if (tool === 'cover') {
      const present = doc.coverTiles.some((tile) => tile.x === x && tile.y === y);
      const coverTiles = present ? doc.coverTiles.filter((tile) => !(tile.x === x && tile.y === y))
        : [...doc.coverTiles, { x, y, label: 'Display case' }];
      update({ ...doc, coverTiles, interactables: present
        ? doc.interactables.filter((item) => !(item.x === x && item.y === y && item.kind === 'cover'))
        : [...doc.interactables, { id: makeId('int'), kind: 'cover', label: 'Display case', x, y, effect: 'Studio-only cover annotation; the Chapter 2 rescue has no gallery cover bonus.' }] });
    } else if (tool === 'exit') {
      const present = doc.exitTiles.some((tile) => tile.x === x && tile.y === y);
      update({ ...doc, exitTiles: present ? doc.exitTiles.filter((tile) => !(tile.x === x && tile.y === y)) : [...doc.exitTiles, { x, y }] });
    } else if (tool === 'objective') {
      const exists = doc.objectives.some((item) => item.x === x && item.y === y && item.kind === objectiveKind);
      const objectives: WetPaintMapObjective[] = exists
        ? doc.objectives.filter((item) => !(item.x === x && item.y === y && item.kind === objectiveKind))
        : [...doc.objectives, { id: makeId('obj'), kind: objectiveKind, label: objectiveKind[0].toUpperCase() + objectiveKind.slice(1), x, y }];
      update({ ...doc, objectives });
    } else if (tool === 'interactable') {
      const exists = doc.interactables.some((item) => item.x === x && item.y === y && item.kind === interactableKind);
      update({ ...doc, interactables: exists
        ? doc.interactables.filter((item) => !(item.x === x && item.y === y && item.kind === interactableKind))
        : [...doc.interactables, { id: makeId('int'), kind: interactableKind, label: interactableKind[0].toUpperCase() + interactableKind.slice(1), x, y, effect: 'Editable WET-PAINT map interactable.' }] });
    } else if (tool === 'unit' && selectedUnit) {
      update({ ...doc, units: doc.units.map((unit) => unit.id === selectedUnit.id ? { ...unit, x, y } : unit) });
    }
  };

  const addCharacter = (entry: { id: string; name: string }) => {
    if (doc.units.some((unit) => unit.id === entry.id)) {
      setSelectedUnitId(entry.id);
      setStatus(entry.name + ' is already placed; selected for repositioning.');
      return;
    }
    const unit: WetPaintUnit = {
      id: entry.id, name: entry.name, team: entry.id === 'milo' ? 'player' : placementTeam,
      x: 0, y: 7, hp: 8, maxHp: 8, nerve: 8, maxNerve: 8,
      move: ENCOUNTER_MAP_REFERENCE.saltlineRescue?.movement.miloMaxManhattanDistance ?? ENCOUNTER_MAP_REFERENCE.moveRange, range: 2, damageMin: 1, damageMax: 3,
    };
    update({ ...doc, units: [...doc.units, unit] });
    setSelectedUnitId(unit.id);
    setTool('unit');
    setStatus(entry.name + ' added. Click a grid cell to position the character.');
  };

  const removeUnit = (id: string) => update({ ...doc, units: doc.units.filter((unit) => unit.id !== id) });
  const save = () => {
    if (issues.length || !isWetPaintMapSourceCurrent(doc, sourceMeta)) {
      setStatus('Cannot save: map validation or source provenance is invalid.');
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    setStatus('Editable Saltline map saved locally.');
  };
  const exportMap = () => {
    const contract = toWETPaintGameContract(doc);
    const fileName = wetPaintMapFileName(doc);
    downloadTextFile(fileName, JSON.stringify(contract, null, 2), 'application/json');
    const metadata = createWetPaintMapMetadata(doc, fileName);
    downloadTextFile(fileName.replace(/\.json$/i, '.asset.json'), JSON.stringify(metadata, null, 2), 'application/json');
    setStatus('Exported game-contract JSON and candidate asset metadata. No runtime asset was promoted.');
  };
  const exportSource = () => {
    const fileName = wetPaintMapFileName(doc).replace(/\.json$/i, '.wetmap.json');
    downloadTextFile(fileName, JSON.stringify(doc, null, 2), 'application/json');
    setStatus('Exported editable 8×8 source document.');
  };
  const importSource = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const next = JSON.parse(String(reader.result)) as WetPaintEncounterMap;
        const validation = validateWetPaintMap(next);
        if (validation.length) throw new Error(validation.join(' '));
        if (!isWetPaintMapSourceCurrent(next, sourceMeta)) throw new Error('Stale source manifest; this map cannot reopen as current work.');
        if (next.encounterId !== 'ch2_drain_rescue' || next.targetSceneId !== 'saltline-underdrains') throw new Error('This file is not the Chapter 2 Saltline rescue map.');
        update(next);
        setStatus('Editable source reopened and validated.');
      } catch (error) { setStatus(error instanceof Error ? error.message : 'Invalid map file.'); }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const tools: { id: Tool; label: string }[] = [
    { id: 'terrain', label: 'Terrain' }, { id: 'obstacle', label: 'Obstacle' },
    { id: 'cover', label: 'Cover marker' }, { id: 'exit', label: 'Exit' },
    { id: 'objective', label: 'Objective' }, { id: 'interactable', label: 'Interactable' },
    { id: 'unit', label: 'Unit placement' },
  ];

  const cellColor = (x: number, y: number) => {
    const cell = doc.cells.find((item) => item.x === x && item.y === y);
    if (!cell) return '#181a1b';
    return cell.obstacle === 'wall' ? '#17191a' : cell.terrain === 'void' ? '#17191a'
      : TERRAIN.find((item) => item.id === cell.terrain)?.color ?? '#d8d3c8';
  };
  const cellContents = (x: number, y: number) => {
    const unit = doc.units.find((item) => item.x === x && item.y === y);
    const objective = doc.objectives.find((item) => item.x === x && item.y === y);
    const exit = doc.exitTiles.some((item) => item.x === x && item.y === y);
    const cover = doc.coverTiles.some((item) => item.x === x && item.y === y);
    const interactable = doc.interactables.find((item) => item.x === x && item.y === y);
    return unit ? (unit.team === 'player' ? 'MILO' : unit.team === 'resident' ? 'RES' : unit.name.split(' ').slice(-1)[0].slice(0, 6).toUpperCase())
      : objective ? objective.kind.toUpperCase().slice(0, 5)
      : exit ? 'EXIT' : cover ? 'COVER' : interactable ? interactable.kind.toUpperCase().slice(0, 5) : '';
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#111416] text-[#ece8df]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#43484a] px-5 py-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[.2em] text-[#e01616]">WET-PAINT · Game-format editor</p>
          <h2 className="font-display text-xl font-semibold">Saltline Underdrains · Chapter 2 Rescue</h2>
          <p className="text-xs text-[#a9aaa6]">{doc.name} · {doc.encounterId} · source {doc.provenance.sourceCommitSha.slice(0, 8)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={save} className="rounded border border-[#767d80] px-3 py-2 text-xs">Save</button>
          <label className="rounded border border-[#767d80] px-3 py-2 text-xs cursor-pointer">Open source<input type="file" accept=".json" onChange={importSource} className="hidden" /></label>
          <button onClick={exportSource} className="rounded border border-[#767d80] px-3 py-2 text-xs">Editable JSON</button>
          <button onClick={exportMap} disabled={issues.length > 0} className="rounded bg-[#e01616] px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Export game map</button>
        </div>
      </header>
      <div className="flex flex-wrap items-center gap-2 border-b border-[#43484a] px-5 py-2">
        {tools.map((item) => <button key={item.id} onClick={() => setTool(item.id)}
          className={`rounded border px-3 py-1.5 text-xs ${tool === item.id ? 'border-[#e01616] bg-[#e01616] text-white' : 'border-[#596164] text-[#d4d2cc]'}`}>{item.label}</button>)}
        {tool === 'terrain' && <select aria-label="Terrain type" value={terrain} onChange={(event) => setTerrain(event.target.value as WetPaintTerrain)} className="bg-[#21272a] border border-[#596164] rounded px-2 py-1 text-xs">{TERRAIN.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>}
        {tool === 'obstacle' && <select aria-label="Obstacle type" value={obstacle} onChange={(event) => setObstacle(event.target.value as typeof obstacle)} className="bg-[#21272a] border border-[#596164] rounded px-2 py-1 text-xs">{['none', 'wall', 'barrier', 'pillar'].map((item) => <option key={item} value={item}>{item}</option>)}</select>}
        {tool === 'objective' && <select aria-label="Objective type" value={objectiveKind} onChange={(event) => setObjectiveKind(event.target.value as WetPaintObjectiveKind)} className="bg-[#21272a] border border-[#596164] rounded px-2 py-1 text-xs">{['escape', 'rescue', 'evidence', 'hold'].map((item) => <option key={item} value={item}>{item}</option>)}</select>}
        {tool === 'interactable' && <select aria-label="Interactable type" value={interactableKind} onChange={(event) => setInteractableKind(event.target.value as WetPaintInteractableKind)} className="bg-[#21272a] border border-[#596164] rounded px-2 py-1 text-xs">{['cover', 'switch', 'gate', 'evidence', 'ladder', 'plank'].map((item) => <option key={item} value={item}>{item}</option>)}</select>}
        {tool === 'unit' && <select aria-label="New unit team" value={placementTeam} onChange={(event) => setPlacementTeam(event.target.value as typeof placementTeam)} className="bg-[#21272a] border border-[#596164] rounded px-2 py-1 text-xs"><option value="companion">Companion</option><option value="enemy">Enemy</option><option value="resident">Resident</option><option value="player">Player</option></select>}
        {tool === 'unit' && <select aria-label="Selected unit" value={selectedUnitId} onChange={(event) => setSelectedUnitId(event.target.value)} className="bg-[#21272a] border border-[#596164] rounded px-2 py-1 text-xs">{doc.units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select>}
      </div>
      <div className="grid min-h-0 flex-1 gap-4 overflow-auto p-4 xl:grid-cols-[minmax(460px,1fr)_300px]">
        <section className="flex flex-col items-center gap-3">
          <div className="w-full max-w-[660px] rounded border border-[#5b6265] bg-[#22282b] p-2">
            <div className="grid grid-cols-8 gap-1" aria-label="8 by 8 encounter map">
              {Array.from({ length: 64 }, (_, index) => {
                const x = index % 8; const y = Math.floor(index / 8);
                const unit = doc.units.find((item) => item.x === x && item.y === y);
                const marker = cellContents(x, y);
                return <button key={index} type="button" onClick={() => handleCell(x, y)}
                  title={`Cell ${x + 1},${y + 1} · ${marker || 'empty'}`}
                  className="aspect-square min-h-[42px] rounded-sm border border-[#17191a] font-mono text-[9px] font-bold hover:outline hover:outline-2 hover:outline-[#e01616]"
                  style={{ backgroundColor: cellColor(x, y), color: unit?.team === 'enemy' ? '#fff' : unit?.team === 'resident' ? '#d7c7a8' : '#f1eee7' }}>
                  {marker || `${x + 1},${y + 1}`}
                </button>;
              })}
            </div>
          </div>
          <p className="max-w-[660px] text-xs leading-relaxed text-[#b8bbb9]">Source parity preview: this 8×8 board mirrors the real ch2_drain_rescue encounter. The game retains ownership of DrainRescueState, pursuer AI, tide progression and RNG; this map is not imported as runtime state.</p>
          <div className="flex flex-wrap gap-3 text-[10px] text-[#c7c5bd]">{TERRAIN.map((item) => <span key={item.id} className="flex items-center gap-1"><i className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }} />{item.label}</span>)}</div>
        </section>
        <aside className="space-y-4">
          <div className="rounded border border-[#43484a] p-3">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide">Encounter and characters</h3>
            <p className="mb-2 text-[11px] text-[#b8bbb9]">Encounter id · <strong className="text-[#eee]">{doc.encounterId}</strong></p>
            {doc.scenario && <div className="mb-3 space-y-1 text-[10px] text-[#c6c7c2]">
              <p>Milo start · {doc.scenario.miloStart.x + 1},{doc.scenario.miloStart.y + 1} · move {doc.scenario.movement.miloMaxManhattanDistance}</p>
              <p>Resident slots · {doc.scenario.residents.map((resident) => resident.id).join(', ')} · sluice {doc.scenario.rescueGate.x + 1},{doc.scenario.rescueGate.y + 1}</p>
              <p>Plank · {doc.scenario.plankPoint.x + 1},{doc.scenario.plankPoint.y + 1} · initial tide row {doc.scenario.tide.initialRow + 1} / every {doc.scenario.tide.intervalTurns} turns</p>
              <p>North exits · {doc.scenario.mainExits.map((exit) => (exit.x + 1) + ',' + (exit.y + 1)).join(' / ')} · west exits · {doc.scenario.backExits.map((exit) => (exit.x + 1) + ',' + (exit.y + 1)).join(' / ')}</p>
            </div>}
            <label className="block text-[11px] text-[#b8bbb9]">Add character<select value="" onChange={(event) => { const entry = ENCOUNTER_MAP_REFERENCE.cast.concat([{ id: ENCOUNTER_MAP_REFERENCE.protagonist.id, name: ENCOUNTER_MAP_REFERENCE.protagonist.name, role: ENCOUNTER_MAP_REFERENCE.protagonist.role }]).find((item) => item.id === event.target.value); if (entry) addCharacter(entry); }} className="mt-1 w-full bg-[#21272a] border border-[#596164] rounded p-2 text-xs"><option value="">Select from current WET-PAINT cast…</option>{[ENCOUNTER_MAP_REFERENCE.protagonist, ...ENCOUNTER_MAP_REFERENCE.cast].map((person) => <option key={person.id} value={person.id}>{person.name} — {person.role}</option>)}</select></label>
            <div className="mt-3 space-y-1">{doc.units.map((unit) => <div key={unit.id} className="flex items-center justify-between gap-2 text-[11px]"><button onClick={() => { setSelectedUnitId(unit.id); setTool('unit'); }} className="text-left">{unit.name} <span className="text-[#999]">({unit.team}, {unit.x + 1},{unit.y + 1})</span></button><button onClick={() => removeUnit(unit.id)} aria-label={`Remove ${unit.name}`} className="text-[#e77]">×</button></div>)}</div>
          </div>
          <div className="rounded border border-[#43484a] p-3">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide">Objectives and interactables</h3>
            <p className="text-[11px] text-[#b8bbb9]">Objectives: {doc.objectives.length} · Interactables: {doc.interactables.length} · Cover: {doc.coverTiles.length} · Exits: {doc.exitTiles.length}</p>
            <button onClick={() => setShowExtensions((value) => !value)} className="mt-2 text-[11px] text-[#ef7777]">{showExtensions ? 'Hide' : 'Show'} extension data</button>
            {showExtensions && <div className="mt-2 max-h-48 overflow-auto text-[10px] text-[#b8bbb9]">{[...doc.objectives, ...doc.interactables].map((item) => <p key={item.id}>{item.label} · {item.x + 1},{item.y + 1}</p>)}</div>}
          </div>
          <div className="rounded border border-[#43484a] p-3">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide">Validation</h3>
            {issues.length === 0 ? <p className="text-xs text-[#8ac49c]">64 cells and game-contract data are valid.</p> : <ul className="list-disc pl-4 text-[11px] text-[#f49a9a]">{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
            <p className="mt-2 text-[10px] text-[#a7aaa7]">{status}</p>
          </div>
        </aside>
      </div>
    </div>
  );
};
