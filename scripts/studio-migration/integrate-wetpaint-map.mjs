import { rm, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const components = path.join(root, 'src/components');
const generic = path.join(components, 'GenericMapStudio.tsx');
const mapPath = path.join(components, 'MapStudio.tsx');

// The Studio source checkout refreshes MapStudio.tsx on every sync.
// Replace only this generated wrapper copy; generic maps remain available.
await rm(generic, { force: true });
await rename(mapPath, generic);

const wrapper = [
  "import React, { useState } from 'react';",
  "import type { MapDocument } from '../types/wetpaint';",
  "import { MapStudio as GenericMapStudio } from './GenericMapStudio';",
  "import { WetPaintEncounterMapStudio } from './WetPaintEncounterMapStudio';",
  '',
  'interface MapStudioProps {',
  '  maps: MapDocument[];',
  '  activeMapId: string;',
  '  onSelectMap: (id: string) => void;',
  '  onUpdateMap: (next: MapDocument) => void;',
  '  onAddMap: (doc: MapDocument) => void;',
  '  onDeleteMap: (id: string) => void;',
  '}',
  '',
  "/** WET-PAINT's fixed 8×8 rescue editor is first-class; generic VTT maps remain available. */",
  'export const MapStudio: React.FC<MapStudioProps> = (props) => {',
  "  const [format, setFormat] = useState<'wet-paint' | 'generic'>('wet-paint');",
  '  return (',
  '    <div className="flex h-full min-h-0 flex-col">',
  '      <div className="flex items-center gap-2 border-b border-hairline bg-surface px-5 py-2">',
  "        <button onClick={() => setFormat('wet-paint')} className={format === 'wet-paint' ? 'rounded px-3 py-1.5 text-xs font-semibold bg-ink text-white' : 'rounded px-3 py-1.5 text-xs font-semibold bg-canvas text-graphite'}>Saltline · 8×8 rescue</button>",
  "        <button onClick={() => setFormat('generic')} className={format === 'generic' ? 'rounded px-3 py-1.5 text-xs font-semibold bg-ink text-white' : 'rounded px-3 py-1.5 text-xs font-semibold bg-canvas text-graphite'}>Generic map editor</button>",
  '      </div>',
  "      <div className=\"min-h-0 flex-1\">{format === 'wet-paint' ? <WetPaintEncounterMapStudio /> : <GenericMapStudio {...props} />}</div>",
  '    </div>',
  '  );',
  '};',
  '',
].join('\n');

await writeFile(mapPath, wrapper);
console.log(JSON.stringify({ defaultEditor: 'Saltline Underdrains · Chapter 2 rescue', genericEditorPreserved: true }));
