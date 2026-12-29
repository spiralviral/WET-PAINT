from pathlib import Path
import re
import sys

root = Path(sys.argv[1])
components = root / 'src/components'

# Map Studio: renderer, procedural generator and toolbar presentation.
p = components / 'MapStudio.tsx'
s = p.read_text()
start = s.index('type ToolKind =')
end = s.index('\n\nexport const MapStudio', start)
constants = s[start:end].replace('type ToolKind', 'export type ToolKind')
for name in ['TERRAIN_SWATCHES', 'STAMP_OPTIONS', 'TOKEN_COLORS', 'CELL_PX']:
    constants = constants.replace('const ' + name, 'export const ' + name)
(components / 'mapStudioConstants.ts').write_text(
    "import type { StampKind, TerrainKind } from '../types/wetpaint';\n\n" + constants + '\n'
)
s = s[:start] + s[end:]

start = s.index('  const drawCanvas = useCallback(')
end = s.index('\n\n  useEffect(() => {\n    const preview =', start)
block = s[start:end]
body_start = block.index('=> {') + 4
body_end = block.rfind('\n    },\n    []\n  );')
body = block[body_start:body_end].replace('const canvas = canvasRef.current;', 'const canvas = canvasElement;').replace('paperImgRef.current', 'paperImage')
renderer = (
    "import type { MapDocument } from '../types/wetpaint';\n"
    "import { CELL_PX, TERRAIN_SWATCHES } from './mapStudioConstants';\n\n"
    "export interface MapPreviewRect { x0: number; y0: number; x1: number; y1: number }\n\n"
    "export function drawMapCanvas(canvasElement: HTMLCanvasElement | null, paperImage: HTMLImageElement | null, doc: MapDocument, previewRect?: MapPreviewRect | null): void {\n"
    + body + '\n}\n'
)
(components / 'mapCanvasRenderer.ts').write_text(renderer)
s = s[:start] + (
    "  const drawCanvas = useCallback(\n"
    "    (doc: MapDocument, previewRect?: MapPreviewRect | null) => drawMapCanvas(canvasRef.current, paperImgRef.current, doc, previewRect),\n"
    "    []\n"
    "  );"
) + s[end:]

start = s.index('  const generateRandomDungeon = () => {')
end = s.index('\n\n  const handleExportPng', start)
block = s[start:end]
body = block[block.index('    const { cols, rows, mode }'):block.rfind('\n  };')]
body = body.replace('    onUpdateMap({ ...activeMap, cells, stamps, labels, tokens: [] });', '  return { cells, stamps, labels, tokens: [] };')
(components / 'mapGenerator.ts').write_text(
    "import type { MapDocument, TerrainKind } from '../types/wetpaint';\n\n"
    "export function generateRandomDungeon(activeMap: MapDocument, makeId: (prefix: string) => string): Pick<MapDocument, 'cells' | 'stamps' | 'labels' | 'tokens'> {\n"
    + body + '\n}\n'
)
s = s[:start] + (
    "  const generateRandomDungeon = () => {\n"
    "    pushUndo(activeMap);\n"
    "    onUpdateMap({ ...activeMap, ...generateRandomDungeonMap(activeMap, makeId) });\n"
    "  };"
) + s[end:]

# Preserve every existing toolbar control and route its state changes back to the parent.
render_at = s.index('  return (', s.index('export const MapStudio'))
start = s.index('      {/* Toolbar */}', render_at)
end = s.index('      {/* Main Canvas Stage */}', start)
jsx = s[start:end]
for old, new in [
    ('disabled={undoStack.length === 0}', 'disabled={undoDisabled}'),
    ('disabled={redoStack.length === 0}', 'disabled={redoDisabled}'),
    ('onClick={() => setShowLayers((v) => !v)}', 'onClick={onToggleLayers}'),
    ('onClick={() => window.print()}', 'onClick={onPrint}'),
    ('onClick={handleExportPng}', 'onClick={onExportPng}'),
    ('onClick={generateRandomDungeon}', 'onClick={onGenerate}'),
    ('onChange={handleImportMap}', 'onChange={onImportMap}'),
    ('onClick={handleUndo}', 'onClick={onUndo}'),
    ('onClick={handleRedo}', 'onClick={onRedo}'),
]:
    jsx = jsx.replace(old, new)
jsx = re.sub(r"onAddMap\(\{[\s\S]*?\n\s*\}\)", "onAddBlankMap()", jsx, count=1)
json_call = jsx.find('downloadTextFile(')
if json_call < 0:
    raise SystemExit('Could not locate Map Studio JSON export handler')
json_attribute = jsx.rfind('onClick=', 0, json_call)
json_class = jsx.find('className=', json_call)
if json_attribute < 0 or json_class < 0 or json_class < json_call:
    raise SystemExit('Could not isolate the complete Map Studio JSON export attribute')
jsx = jsx[:json_attribute] + 'onClick={onExportJson}\\n            ' + jsx[json_class:]

toolbar_header = """import React from 'react';
import { Download, Eraser, Layers, MapPin, Plus, Printer, Redo2, Shuffle, Square, Stamp, Trash2, Type, Undo2, Upload } from 'lucide-react';
import type { MapDocument, MapMode, StampKind, TerrainKind } from '../types/wetpaint';
import { STAMP_OPTIONS, TERRAIN_SWATCHES, TOKEN_COLORS, type ToolKind } from './mapStudioConstants';

interface MapStudioToolbarProps {
  maps: MapDocument[]; activeMap: MapDocument; onSelectMap: (id: string) => void;
  onAddBlankMap: () => void; onDeleteMap: (id: string) => void;
  onUndo: () => void; onRedo: () => void; undoDisabled: boolean; redoDisabled: boolean;
  onGenerate: () => void; showLayers: boolean; onToggleLayers: () => void;
  onImportMap: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportJson: () => void; onPrint: () => void; onExportPng: () => void;
  tool: ToolKind; setTool: (tool: ToolKind) => void; terrain: TerrainKind; setTerrain: (kind: TerrainKind) => void;
  stampKind: StampKind; setStampKind: (kind: StampKind) => void; labelText: string; setLabelText: (v: string) => void;
  tokenLabel: string; setTokenLabel: (v: string) => void; tokenColor: string; setTokenColor: (v: string) => void;
  setMode: (mode: MapMode) => void;
}

export const MapStudioToolbar: React.FC<MapStudioToolbarProps> = (props) => {
  const { maps, activeMap, onSelectMap, onAddBlankMap, onDeleteMap, onUndo, onRedo, undoDisabled, redoDisabled,
    onGenerate, showLayers, onToggleLayers, onImportMap, onExportJson, onPrint, onExportPng,
    tool, setTool, terrain, setTerrain, stampKind, setStampKind, labelText, setLabelText,
    tokenLabel, setTokenLabel, tokenColor, setTokenColor, setMode } = props;
  return (
    <>
"""
(components / 'MapStudioToolbar.tsx').write_text(toolbar_header + jsx + '\n    </>\n  );\n};\n')
s = s[:start] + """      <MapStudioToolbar
        maps={maps} activeMap={activeMap} onSelectMap={onSelectMap}
        onAddBlankMap={handleAddBlankMap} onDeleteMap={onDeleteMap} onUndo={handleUndo} onRedo={handleRedo}
        undoDisabled={undoStack.length === 0} redoDisabled={redoStack.length === 0}
        onGenerate={generateRandomDungeon} showLayers={showLayers} onToggleLayers={() => setShowLayers(v => !v)}
        onImportMap={handleImportMap} onExportJson={handleExportJson} onPrint={() => window.print()} onExportPng={handleExportPng}
        tool={tool} setTool={setTool} terrain={terrain} setTerrain={setTerrain} stampKind={stampKind} setStampKind={setStampKind}
        labelText={labelText} setLabelText={setLabelText} tokenLabel={tokenLabel} setTokenLabel={setTokenLabel}
        tokenColor={tokenColor} setTokenColor={setTokenColor} setMode={setMode}
      />
""" + s[end:]
insert_at = s.index('\n\n  return (', s.index('const setMode'))
s = s[:insert_at] + """
  const handleAddBlankMap = () => onAddMap({
    id: makeId('map'), name: 'Untitled Map ' + (maps.length + 1), cols: 28, rows: 18,
    mode: activeMap.mode, gridScaleLabel: '1 sq = 5 ft',
    cells: Array(28 * 18).fill(activeMap.mode === 'painterly' ? 'water' : 'void'),
    stamps: [], labels: [], tokens: [],
    layers: { grid: true, hatch: true, wash: true, stamps: true, labels: true, tokens: true },
  });
  const handleExportJson = () => downloadTextFile(
    activeMap.name.toLowerCase().replace(/\\s+/g, '-') + '.json', JSON.stringify(activeMap, null, 2)
  );
""" + s[insert_at:]
a = s.index('import {\n  Download,')
b = s.index("} from 'lucide-react';", a) + len("} from 'lucide-react';")
s = s[:a] + s[b:]
s = s.replace(
    "import { downloadDataUrl, downloadTextFile, makeId } from '../lib/storage';",
    "import { downloadDataUrl, downloadTextFile, makeId } from '../lib/storage';\n"
    "import { drawMapCanvas, type MapPreviewRect } from './mapCanvasRenderer';\n"
    "import { generateRandomDungeon as generateRandomDungeonMap } from './mapGenerator';\n"
    "import { CELL_PX, type ToolKind } from './mapStudioConstants';\n"
    "import { MapStudioToolbar } from './MapStudioToolbar';"
)
s = s.replace("type ToolKind = 'rect' | 'brush' | 'erase' | 'stamp' | 'label' | 'token';\n\n", '')
p.write_text(s)

# Miniature Studio: keep the WebGL mount and state owner in the parent; move the model and controls.
p = components / 'MiniatureStudio.tsx'
s = p.read_text()
a = s.index('const FINISH_PARAMS:')
b = s.index('function disposeGroup', a)
c = s.index('function buildMiniature', b)
d = s.index('export const MiniatureStudio', c)
model = s[a:b]
for old, new in [
    ('const FINISH_PARAMS', 'export const FINISH_PARAMS'),
    ('const PAINT_SWATCHES', 'export const PAINT_SWATCHES'),
    ('function disposeGroup', 'export function disposeGroup'),
    ('function buildMiniature', 'export function buildMiniature'),
]:
    model = model.replace(old, new, 1)
(components / 'miniatureModel.ts').write_text(
    "import * as THREE from 'three';\nimport type { MiniConfig, MiniFinish } from '../types/wetpaint';\n\n"
    + model + '\n'
)

s = s[:a] + s[d:]
s = s.replace(
    "import { downloadDataUrl } from '../lib/storage';",
    "import { downloadDataUrl } from '../lib/storage';\n"
    "import { buildMiniature, disposeGroup, PAINT_SWATCHES } from './miniatureModel';\n"
    "import { MiniatureStudioControls } from './MiniatureStudioControls';"
)
ret = s.rfind('  return (')
jsx = s[ret:]
root_marker = '<div className="relative h-full w-full overflow-hidden bg-[#dfe4ea]">'
mount_marker = '<div ref={mountRef} className="absolute inset-0 w-full h-full" />'
root_start = jsx.find(root_marker)
mount_start = jsx.find(mount_marker, root_start)
root_close = jsx.rfind('\n    </div>\n  );\n};')
if root_start < 0 or mount_start < 0 or root_close < 0:
    raise SystemExit('Could not isolate MiniatureStudio controls from the WebGL mount')
inner_start = mount_start + len(mount_marker)
if inner_start > root_close:
    raise SystemExit('MiniatureStudio controls boundary is invalid')
inner = jsx[inner_start:root_close]
controls_header = """import React from 'react';
import { ChevronDown, ChevronUp, Download, RotateCw, Shuffle } from 'lucide-react';
import type { MiniConfig, MiniFinish } from '../types/wetpaint';
import { FINISH_PARAMS } from './miniatureModel';

interface MiniatureStudioControlsProps {
  mini: MiniConfig;
  onUpdateMini: (next: MiniConfig) => void;
  dockOpen: boolean;
  onToggleDock: () => void;
  dockTab: 'sculpt' | 'paint' | 'camera';
  onSetDockTab: (tab: 'sculpt' | 'paint' | 'camera') => void;
  spin: boolean;
  onToggleSpin: () => void;
  onSnapshot: () => void;
  onRandomize: () => void;
  onCameraPreset: (pos: [number, number, number]) => void;
}

export const MiniatureStudioControls: React.FC<MiniatureStudioControlsProps> = ({
  mini, onUpdateMini, dockOpen, onToggleDock, dockTab, onSetDockTab, spin,
  onToggleSpin, onSnapshot, onRandomize, onCameraPreset,
}) => {
  return (
    <>
"""
controls = controls_header + inner + '\n    </>\n  );\n};\n'
for old, new in [
    ('onClick={randomizeMini}', 'onClick={onRandomize}'),
    ('onClick={() => setSpin((v) => !v)}', 'onClick={onToggleSpin}'),
    ('onClick={handleSnapshot}', 'onClick={onSnapshot}'),
    ('onClick={() => setDockOpen((v) => !v)}', 'onClick={onToggleDock}'),
    ('onClick={() => setDockTab(k)}', 'onClick={() => onSetDockTab(k)}'),
    ('onClick={() => setCameraPreset(v.pos)}', 'onClick={() => onCameraPreset(v.pos)}'),
]:
    controls = controls.replace(old, new)
(components / 'MiniatureStudioControls.tsx').write_text(controls)
s = s[:ret] + """  return (
    <div className="relative h-full w-full overflow-hidden bg-[#dfe4ea]">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />
      <MiniatureStudioControls
        mini={mini} onUpdateMini={onUpdateMini} dockOpen={dockOpen} onToggleDock={() => setDockOpen(v => !v)}
        dockTab={dockTab} onSetDockTab={setDockTab} spin={spin} onToggleSpin={() => setSpin(v => !v)}
        onSnapshot={handleSnapshot} onRandomize={randomizeMini} onCameraPreset={setCameraPreset}
      />
    </div>
  );
};
"""
a = s.index('import { ChevronDown')
b = s.index("} from 'lucide-react';", a) + len("} from 'lucide-react';")
s = s[:a] + s[b:]
s = s.replace("import type { MiniConfig, MiniFinish } from '../types/wetpaint';", "import type { MiniConfig } from '../types/wetpaint';")
p.write_text(s)

print('Visual split complete')
