import { access, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const components = path.join(root, 'src/components');
const generic = path.join(components, 'GenericMapStudio.tsx');
const mapPath = path.join(components, 'MapStudio.tsx');
try {
  await access(generic);
  throw new Error('GenericMapStudio.tsx already exists; refusing to overwrite it.');
} catch (error) {
  if (error?.code !== 'ENOENT') throw error;
}
await rename(mapPath, generic);
const wrapper = `import React, { useState } from 'react';
import type { MapDocument } from '../types/wetpaint';
import { MapStudio as GenericMapStudio } from './GenericMapStudio';
import { WetPaintEncounterMapStudio } from './WetPaintEncounterMapStudio';

interface MapStudioProps {
  maps: MapDocument[];
  activeMapId: string;
  onSelectMap: (id: string) => void;
  onUpdateMap: (next: MapDocument) => void;
  onAddMap: (doc: MapDocument) => void;
  onDeleteMap: (id: string) => void;
}

/** WET-PAINT's fixed 8×8 tactical encounter format is first-class; generic VTT maps remain available. */
export const MapStudio: React.FC<MapStudioProps> = (props) => {
  const [format, setFormat] = useState<'wet-paint' | 'generic'>('wet-paint');
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-hairline bg-surface px-5 py-2">
        <button onClick={() => setFormat('wet-paint')} className={`rounded px-3 py-1.5 text-xs font-semibold ${format === 'wet-paint' ? 'bg-ink text-white' : 'bg-canvas text-graphite'}`}>WET-PAINT · 8×8 encounter</button>
        <button onClick={() => setFormat('generic')} className={`rounded px-3 py-1.5 text-xs font-semibold ${format === 'generic' ? 'bg-ink text-white' : 'bg-canvas text-graphite'}`}>Generic map editor</button>
      </div>
      <div className="min-h-0 flex-1">{format === 'wet-paint' ? <WetPaintEncounterMapStudio /> : <GenericMapStudio {...props} />}</div>
    </div>
  );
};
`;
await writeFile(mapPath, wrapper);

const wetMapPath = path.join(components, 'WetPaintEncounterMapStudio.tsx');
let wetMap = await readFile(wetMapPath, 'utf8');
wetMap = wetMap.replace("const [selectedUnitId, setSelectedUnitId] = useState<string>('milo');",
  "const [selectedUnitId, setSelectedUnitId] = useState<string>('milo');\\n  const [placementTeam, setPlacementTeam] = useState<'player' | 'companion' | 'enemy'>('companion');");
wetMap = wetMap.replace("obstacle: obstacle === 'none' ? 'wall' : obstacle", "obstacle");
wetMap = wetMap.replace("team: entry.id === 'milo' ? 'player' : 'companion',",
  "team: entry.id === 'milo' ? 'player' : placementTeam,");
const unitSelector = `        {tool === 'unit' && <select aria-label="Selected unit" value={selectedUnitId}`;
if (!wetMap.includes(unitSelector)) throw new Error('Selected-unit control insertion point missing.');
wetMap = wetMap.replace(unitSelector,
  `        {tool === 'unit' && <select aria-label="New character team" value={placementTeam} onChange={(event) => setPlacementTeam(event.target.value as typeof placementTeam)} className="bg-[#21272a] border border-[#596164] rounded px-2 py-1 text-xs"><option value="companion">Companion</option><option value="enemy">Enemy</option><option value="player">Player</option></select>}
        {tool === 'unit' && <select aria-label="Selected unit" value={selectedUnitId}`);
await writeFile(wetMapPath, wetMap);
console.log(JSON.stringify({ defaultFormat: 'WET-PAINT 8×8', genericMapPreserved: true, teamPlacement: true }));
