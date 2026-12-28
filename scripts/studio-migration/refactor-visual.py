from pathlib import Path
import re, sys
root=Path(sys.argv[1]); comp=root/'src/components'

# MapStudio renderer and constants.
p=comp/'MapStudio.tsx'; s=p.read_text()
a=s.index('type ToolKind ='); b=s.index('\n\nexport const MapStudio',a)
consts=s[a:b].replace('type ToolKind','export type ToolKind')
for n in ['TERRAIN_SWATCHES','STAMP_OPTIONS','TOKEN_COLORS','CELL_PX']: consts=consts.replace('const '+n,'export const '+n)
(comp/'mapStudioConstants.ts').write_text("import type { StampKind, TerrainKind } from '../types/wetpaint';\n\n"+consts+"\n")
s=s[:a]+s[b:]
a=s.index('  const drawCanvas = useCallback('); b=s.index('\n\n  useEffect(() => {\n    const preview =',a)
block=s[a:b]; pos=block.index('=> {')+4; end=block.rfind('\n    },\n    []\n  );')
body=block[pos:end].replace('canvasRef.current','canvas').replace('paperImgRef.current','paperImage')
renderer=("import type { MapDocument } from '../types/wetpaint';\n"
"import { CELL_PX, TERRAIN_SWATCHES } from './mapStudioConstants';\n\n"
"export interface MapPreviewRect { x0: number; y0: number; x1: number; y1: number }\n"
"export function drawMapCanvas(canvas: HTMLCanvasElement | null, paperImage: HTMLImageElement | null, doc: MapDocument, previewRect?: MapPreviewRect | null): void {\n"+body+"\n}\n")
(comp/'mapCanvasRenderer.ts').write_text(renderer)
s=s[:a]+("  const drawCanvas = useCallback(\n"
"    (doc: MapDocument, previewRect?: MapPreviewRect | null) => drawMapCanvas(canvasRef.current, paperImgRef.current, doc, previewRect),\n"
"    []\n  );")+s[b:]
a=s.index('  const generateRandomDungeon = () => {'); b=s.index('\n\n  const handleExportPng',a)
block=s[a:b]; body=block[block.index('    const { cols, rows, mode }'):block.rfind('\n  };')]
body=body.replace('    const { cols, rows, mode } = activeMap;','  const { cols, rows, mode }')
body=body.replace('    onUpdateMap({ ...activeMap, cells, stamps, labels, tokens: [] });','  return { cells, stamps, labels, tokens: [] };')
(comp/'mapGenerator.ts').write_text("import type { MapDocument, TerrainKind } from '../types/wetpaint';\nexport function generateRandomDungeon(activeMap: MapDocument, makeId: (prefix: string) => string): Pick<MapDocument, 'cells' | 'stamps' | 'labels' | 'tokens'> {\n"+body+"\n}\n")
s=s[:a]+("  const generateRandomDungeon = () => { pushUndo(activeMap); onUpdateMap({ ...activeMap, ...generateRandomDungeonMap(activeMap, makeId) }); };")+s[b:]

# Move the toolbar into a separate presentation component.
ret=s.index('  return (',s.index('export const MapStudio'))
a=s.index('      {/* Toolbar */}',ret); b=s.index('      {/* Main Canvas Stage */}',a); jsx=s[a:b]
header="""import React from 'react';
import { Download, Eraser, Layers, MapPin, Plus, Printer, Redo2, Shuffle, Square, Stamp, Trash2, Type, Undo2, Upload } from 'lucide-react';
import type { MapDocument, MapMode, StampKind, TerrainKind } from '../types/wetpaint';
import { STAMP_OPTIONS, TERRAIN_SWATCHES, TOKEN_COLORS, type ToolKind } from './mapStudioConstants';
interface MapStudioToolbarProps {
 maps: MapDocument[]; activeMap: MapDocument; onSelectMap: (id: string)=>void; onAddBlankMap: ()=>void; onDeleteMap: (id: string)=>void;
 onUndo: ()=>void; onRedo: ()=>void; undoDisabled: boolean; redoDisabled: boolean; onGenerate: ()=>void; showLayers: boolean; onToggleLayers: ()=>void;
 onImportMap: (e: React.ChangeEvent<HTMLInputElement>)=>void; onExportJson: ()=>void; onPrint: ()=>void; onExportPng: ()=>void;
 tool: ToolKind; setTool: (tool: ToolKind)=>void; terrain: TerrainKind; setTerrain: (kind: TerrainKind)=>void;
 stampKind: StampKind; setStampKind: (kind: StampKind)=>void; labelText: string; setLabelText: (v: string)=>void;
 tokenLabel: string; setTokenLabel: (v: string)=>void; tokenColor: string; setTokenColor: (v: string)=>void; setMode: (mode: MapMode)=>void;
}
export const MapStudioToolbar: React.FC<MapStudioToolbarProps> = (props) => {
 const {maps,activeMap,onSelectMap,onAddBlankMap,onDeleteMap,onUndo,onRedo,undoDisabled,redoDisabled,onGenerate,showLayers,onToggleLayers,onImportMap,onExportJson,onPrint,onExportPng,tool,setTool,terrain,setTerrain,stampKind,setStampKind,labelText,setLabelText,tokenLabel,setTokenLabel,tokenColor,setTokenColor,setMode}=props;
 return (
"""
for old,new in [
("disabled={undoStack.length === 0}","disabled={undoDisabled}"),
("disabled={redoStack.length === 0}","disabled={redoDisabled}"),
("onClick={() => setShowLayers((v) => !v)}","onClick={onToggleLayers}"),
("onClick={() => window.print()}","onClick={onPrint}"),
("onClick={handleExportPng}","onClick={onExportPng}"),
("onClick={generateRandomDungeon}","onClick={onGenerate}"),
("onChange={handleImportMap}","onChange={onImportMap}"),
("onClick={handleUndo}","onClick={onUndo}"),
("onClick={handleRedo}","onClick={onRedo}"),
]:
    jsx=jsx.replace(old,new)
# Keep the stateful map creation, import and export callbacks in the parent.
jsx = re.sub(r"onAddMap\(\{[\s\S]*?\n\s*\}\)", "onAddBlankMap()", jsx, count=1)
jsx = jsx.replace("onClick={generateRandomDungeon}", "onClick={onGenerate}")
jsx = jsx.replace("onChange={handleImportMap}", "onChange={onImportMap}")
jsx = re.sub(r"onClick=\{\(\)\s*=>\s*downloadTextFile\([\s\S]*?\)\s*\}", "onClick={onExportJson}", jsx, count=1)
(comp/'MapStudioToolbar.tsx').write_text(header+jsx+"\n    </>\n  );\n};\n")
s=s[:a]+"""      <MapStudioToolbar maps={maps} activeMap={activeMap} onSelectMap={onSelectMap}
        onAddBlankMap={handleAddBlankMap} onDeleteMap={onDeleteMap} onUndo={handleUndo} onRedo={handleRedo}
        undoDisabled={undoStack.length===0} redoDisabled={redoStack.length===0} onGenerate={generateRandomDungeon}
        showLayers={showLayers} onToggleLayers={()=>setShowLayers(v=>!v)} onImportMap={handleImportMap}
        onExportJson={handleExportJson} onPrint={()=>window.print()} onExportPng={handleExportPng}
        tool={tool} setTool={setTool} terrain={terrain} setTerrain={setTerrain} stampKind={stampKind} setStampKind={setStampKind}
        labelText={labelText} setLabelText={setLabelText} tokenLabel={tokenLabel} setTokenLabel={setTokenLabel}
        tokenColor={tokenColor} setTokenColor={setTokenColor} setMode={setMode}/>
""" + s[b:]
i=s.index('\n\n  return (',s.index('const setMode'))
s=s[:i]+"""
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
""" + s[i:]
a=s.index('import {\n  Download,'); b=s.index("} from 'lucide-react';",a)+len("} from 'lucide-react';"); s=s[:a]+s[b:]
s=s.replace("import { downloadDataUrl, downloadTextFile, makeId } from '../lib/storage';",
"import { downloadDataUrl, downloadTextFile, makeId } from '../lib/storage';\nimport { drawMapCanvas, type MapPreviewRect } from './mapCanvasRenderer';\nimport { generateRandomDungeon as generateRandomDungeonMap } from './mapGenerator';\nimport { CELL_PX, type ToolKind } from './mapStudioConstants';\nimport { MapStudioToolbar } from './MapStudioToolbar';")
s=s.replace("type ToolKind = 'rect' | 'brush' | 'erase' | 'stamp' | 'label' | 'token';\n\n","")
p.write_text(s)

# Miniature model generation and control surface are separated from their state owner.
p=comp/'MiniatureStudio.tsx'; s=p.read_text()
a=s.index('const FINISH_PARAMS:'); b=s.index('function disposeGroup',a); c=s.index('function buildMiniature',b); d=s.index('export const MiniatureStudio',c)
(comp/'miniatureModel.ts').write_text("import * as THREE from 'three';\nimport type { MiniConfig, MiniFinish } from '../types/wetpaint';\n\n"+s[a:b]+s[b:d])
s=s[:a]+s[d:]
s=s.replace("import { downloadDataUrl } from '../lib/storage';",
"import { downloadDataUrl } from '../lib/storage';\nimport { buildMiniature, disposeGroup, PAINT_SWATCHES } from './miniatureModel';\nimport { MiniatureStudioControls } from './MiniatureStudioControls';")
ret=s.rfind('  return ('); jsx=s[ret:]
controls="""import React from 'react';
import { ChevronDown, ChevronUp, Download, RotateCw, Shuffle } from 'lucide-react';
import type { MiniConfig, MiniFinish } from '../types/wetpaint';
import { FINISH_PARAMS } from './miniatureModel';
interface MiniatureStudioControlsProps {
 mini: MiniConfig; onUpdateMini: (next: MiniConfig)=>void; dockOpen: boolean; onToggleDock: ()=>void;
 dockTab: 'sculpt'|'paint'|'camera'; onSetDockTab: (tab:'sculpt'|'paint'|'camera')=>void;
 spin: boolean; onToggleSpin: ()=>void; onSnapshot: ()=>void; onRandomize: ()=>void;
 onCameraPreset: (pos:[number,number,number])=>void;
}
export const MiniatureStudioControls: React.FC<MiniatureStudioControlsProps> = ({
 mini,onUpdateMini,dockOpen,onToggleDock,dockTab,onSetDockTab,spin,onToggleSpin,onSnapshot,onRandomize,onCameraPreset,
}) => {
"""
controls += jsx
controls = re.sub(
    r'  return \\(\\s*<div className="relative h-full w-full overflow-hidden bg.?#dfe4ea.?"?[^>]*>\\s*<div ref=\\{mountRef\\} className="absolute inset-0 w-full h-full" \/>',
    '  return (\\n    <>',
    controls,
    count=1,
)
controls = re.sub(r'\\n    </div>\\n  \\);\\n};\\s*
for old,new in [
("onClick={randomizeMini}","onClick={onRandomize}"),
("onClick={() => setSpin((v) => !v)}","onClick={onToggleSpin}"),
("onClick={handleSnapshot}","onClick={onSnapshot}"),
("onClick={() => setDockOpen((v) => !v)}","onClick={onToggleDock}"),
("onClick={() => setDockTab(k)}","onClick={() => onSetDockTab(k)}"),
("onClick={() => setCameraPreset(v.pos)}","onClick={() => onCameraPreset(v.pos)}")]:
    controls=controls.replace(old,new)
(comp/'MiniatureStudioControls.tsx').write_text(controls)
s=s[:ret]+"""  return (
    <div className="relative h-full w-full overflow-hidden bg-[#dfe4ea]">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />
      <MiniatureStudioControls mini={mini} onUpdateMini={onUpdateMini} dockOpen={dockOpen}
        onToggleDock={()=>setDockOpen(v=>!v)} dockTab={dockTab} onSetDockTab={setDockTab} spin={spin}
        onToggleSpin={()=>setSpin(v=>!v)} onSnapshot={handleSnapshot} onRandomize={randomizeMini}
        onCameraPreset={setCameraPreset}/>
    </div>
  );
};
"""
a=s.index('import { ChevronDown'); b=s.index("} from 'lucide-react';",a)+len("} from 'lucide-react';"); s=s[:a]+s[b:]
s=s.replace("import type { MiniConfig, MiniFinish } from '../types/wetpaint';","import type { MiniConfig } from '../types/wetpaint';")
p.write_text(s)

print('Visual split complete')
, '\\n    </>\\n  );\\n};\\n', controls)
for old,new in [
("onClick={randomizeMini}","onClick={onRandomize}"),
("onClick={() => setSpin((v) => !v)}","onClick={onToggleSpin}"),
("onClick={handleSnapshot}","onClick={onSnapshot}"),
("onClick={() => setDockOpen((v) => !v)}","onClick={onToggleDock}"),
("onClick={() => setDockTab(k)}","onClick={() => onSetDockTab(k)}"),
("onClick={() => setCameraPreset(v.pos)}","onClick={() => onCameraPreset(v.pos)}")]:
    controls=controls.replace(old,new)
(comp/'MiniatureStudioControls.tsx').write_text(controls)
s=s[:ret]+"""  return (
    <div className="relative h-full w-full overflow-hidden bg-[#dfe4ea]">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />
      <MiniatureStudioControls mini={mini} onUpdateMini={onUpdateMini} dockOpen={dockOpen}
        onToggleDock={()=>setDockOpen(v=>!v)} dockTab={dockTab} onSetDockTab={setDockTab} spin={spin}
        onToggleSpin={()=>setSpin(v=>!v)} onSnapshot={handleSnapshot} onRandomize={randomizeMini}
        onCameraPreset={setCameraPreset}/>
    </div>
  );
};
"""
a=s.index('import { ChevronDown'); b=s.index("} from 'lucide-react';",a)+len("} from 'lucide-react';"); s=s[:a]+s[b:]
s=s.replace("import type { MiniConfig, MiniFinish } from '../types/wetpaint';","import type { MiniConfig } from '../types/wetpaint';")
p.write_text(s)

print('Visual split complete')
