import React, { useCallback, useEffect, useRef, useState } from 'react';

import type {
  MapDocument,
  MapMode,
  StampKind,
  TerrainKind,
} from '../types/wetpaint';
import { downloadDataUrl, downloadTextFile, makeId } from '../lib/storage';
import { drawMapCanvas, type MapPreviewRect } from './mapCanvasRenderer';
import { generateRandomDungeon as generateRandomDungeonMap } from './mapGenerator';
import { CELL_PX, type ToolKind } from './mapStudioConstants';
import { MapStudioToolbar } from './MapStudioToolbar';

interface MapStudioProps {
  maps: MapDocument[];
  activeMapId: string;
  onSelectMap: (id: string) => void;
  onUpdateMap: (next: MapDocument) => void;
  onAddMap: (doc: MapDocument) => void;
  onDeleteMap: (id: string) => void;
}



export const MapStudio: React.FC<MapStudioProps> = ({
  maps,
  activeMapId,
  onSelectMap,
  onUpdateMap,
  onAddMap,
  onDeleteMap,
}) => {
  const activeMap = maps.find((m) => m.id === activeMapId) || maps[0];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paperImgRef = useRef<HTMLImageElement | null>(null);

  const [tool, setTool] = useState<ToolKind>('brush');
  const [terrain, setTerrain] = useState<TerrainKind>('floor');
  const [stampKind, setStampKind] = useState<StampKind>('pillar');
  const [labelText, setLabelText] = useState('Gallery');
  const [tokenLabel, setTokenLabel] = useState('P1');
  const [tokenColor, setTokenColor] = useState('#1D4ED8');
  const [showLayers, setShowLayers] = useState(false);

  const [undoStack, setUndoStack] = useState<MapDocument[]>([]);
  const [redoStack, setRedoStack] = useState<MapDocument[]>([]);
  const [isPointerDown, setIsPointerDown] = useState(false);
  const [rectStart, setRectStart] = useState<{ x: number; y: number } | null>(null);
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = '/src/assets/images/paper_grain_texture_1798488601161.jpg';
    img.onload = () => {
      paperImgRef.current = img;
      drawCanvas(activeMap);
    };
  }, []);

  const pushUndo = (snapshot: MapDocument) => {
    setUndoStack((prev) => [...prev.slice(-24), structuredClone(snapshot)]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r.slice(-24), structuredClone(activeMap)]);
    setUndoStack((u) => u.slice(0, -1));
    onUpdateMap(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u.slice(-24), structuredClone(activeMap)]);
    setRedoStack((r) => r.slice(0, -1));
    onUpdateMap(next);
  };

  const drawCanvas = useCallback(
    (doc: MapDocument, previewRect?: MapPreviewRect | null) => drawMapCanvas(canvasRef.current, paperImgRef.current, doc, previewRect),
    []
  );

  useEffect(() => {
    const preview =
      isPointerDown && tool === 'rect' && rectStart && hoverCell
        ? { x0: rectStart.x, y0: rectStart.y, x1: hoverCell.x, y1: hoverCell.y }
        : null;
    drawCanvas(activeMap, preview);
  }, [activeMap, drawCanvas, isPointerDown, tool, rectStart, hoverCell]);

  const getCellFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top) * scaleY;
    return {
      x: Math.max(0, Math.min(activeMap.cols - 1, Math.floor(px / CELL_PX))),
      y: Math.max(0, Math.min(activeMap.rows - 1, Math.floor(py / CELL_PX))),
      fx: px / CELL_PX,
      fy: py / CELL_PX,
    };
  };

  const paintCell = (x: number, y: number, kind: TerrainKind) => {
    const idx = y * activeMap.cols + x;
    if (activeMap.cells[idx] === kind) return;
    const nextCells = [...activeMap.cells];
    nextCells[idx] = kind;
    onUpdateMap({ ...activeMap, cells: nextCells });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y, fx, fy } = getCellFromEvent(e);
    setIsPointerDown(true);

    if (tool === 'rect') {
      setRectStart({ x, y });
      setHoverCell({ x, y });
      return;
    }

    pushUndo(activeMap);

    if (tool === 'brush') {
      paintCell(x, y, terrain);
    } else if (tool === 'erase') {
      const nextCells = [...activeMap.cells];
      nextCells[y * activeMap.cols + x] = activeMap.mode === 'painterly' ? 'water' : 'void';
      onUpdateMap({
        ...activeMap,
        cells: nextCells,
        stamps: activeMap.stamps.filter((s) => s.x !== x || s.y !== y),
        tokens: activeMap.tokens.filter((t) => t.x !== x || t.y !== y),
        labels: activeMap.labels.filter((l) => Math.hypot(l.x - fx, l.y - fy) > 0.8),
      });
    } else if (tool === 'stamp') {
      const existing = activeMap.stamps.findIndex((s) => s.x === x && s.y === y);
      const next = [...activeMap.stamps];
      if (existing >= 0) next.splice(existing, 1);
      else next.push({ id: makeId('st'), x, y, kind: stampKind, rotation: 0 });
      onUpdateMap({ ...activeMap, stamps: next });
    } else if (tool === 'label') {
      if (!labelText.trim()) return;
      onUpdateMap({
        ...activeMap,
        labels: [
          ...activeMap.labels,
          { id: makeId('lb'), x: fx, y: fy, text: labelText.trim(), size: 'md' },
        ],
      });
    } else if (tool === 'token') {
      const existing = activeMap.tokens.findIndex((t) => t.x === x && t.y === y);
      const next = [...activeMap.tokens];
      if (existing >= 0) next.splice(existing, 1);
      else
        next.push({
          id: makeId('tk'),
          x,
          y,
          label: tokenLabel.trim() || 'P',
          color: tokenColor,
        });
      onUpdateMap({ ...activeMap, tokens: next });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getCellFromEvent(e);
    setHoverCell({ x, y });
    if (!isPointerDown) return;
    if (tool === 'brush') paintCell(x, y, terrain);
    else if (tool === 'erase') {
      const nextCells = [...activeMap.cells];
      nextCells[y * activeMap.cols + x] = activeMap.mode === 'painterly' ? 'water' : 'void';
      onUpdateMap({ ...activeMap, cells: nextCells });
    }
  };

  const handlePointerUp = () => {
    if (tool === 'rect' && rectStart && hoverCell) {
      pushUndo(activeMap);
      const minX = Math.min(rectStart.x, hoverCell.x);
      const maxX = Math.max(rectStart.x, hoverCell.x);
      const minY = Math.min(rectStart.y, hoverCell.y);
      const maxY = Math.max(rectStart.y, hoverCell.y);
      const nextCells = [...activeMap.cells];
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          nextCells[y * activeMap.cols + x] = terrain;
        }
      }
      onUpdateMap({ ...activeMap, cells: nextCells });
    }
    setIsPointerDown(false);
    setRectStart(null);
  };

  const generateRandomDungeon = () => {
    pushUndo(activeMap);
    onUpdateMap({ ...activeMap, ...generateRandomDungeonMap(activeMap, makeId) });
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawCanvas(activeMap, null);
    downloadDataUrl(
      `${activeMap.name.toLowerCase().replace(/\s+/g, '-')}.png`,
      canvas.toDataURL('image/png')
    );
  };

  const handleImportMap = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as MapDocument;
        if (parsed && Array.isArray(parsed.cells) && parsed.cols && parsed.rows) {
          onAddMap({ ...parsed, id: makeId('map') });
        }
      } catch {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const setMode = (mode: MapMode) => {
    pushUndo(activeMap);
    onUpdateMap({ ...activeMap, mode });
  };
  const handleAddBlankMap = () => onAddMap({
    id: makeId('map'), name: 'Untitled Map ' + (maps.length + 1), cols: 28, rows: 18,
    mode: activeMap.mode, gridScaleLabel: '1 sq = 5 ft',
    cells: Array(28 * 18).fill(activeMap.mode === 'painterly' ? 'water' : 'void'),
    stamps: [], labels: [], tokens: [],
    layers: { grid: true, hatch: true, wash: true, stamps: true, labels: true, tokens: true },
  });
  const handleExportJson = () => downloadTextFile(
    activeMap.name.toLowerCase().replace(/\s+/g, '-') + '.json', JSON.stringify(activeMap, null, 2)
  );


  return (
    <div className="flex flex-col h-full">
      <MapStudioToolbar
        maps={maps} activeMap={activeMap} onSelectMap={onSelectMap}
        onAddBlankMap={handleAddBlankMap} onDeleteMap={onDeleteMap} onUndo={handleUndo} onRedo={handleRedo}
        undoDisabled={undoStack.length === 0} redoDisabled={redoStack.length === 0}
        onGenerate={generateRandomDungeon} showLayers={showLayers} onToggleLayers={() => setShowLayers(v => !v)}
        onImportMap={handleImportMap} onExportJson={handleExportJson} onPrint={() => window.print()} onExportPng={handleExportPng}
        tool={tool} setTool={setTool} terrain={terrain} setTerrain={setTerrain} stampKind={stampKind} setStampKind={setStampKind}
        labelText={labelText} setLabelText={setLabelText} tokenLabel={tokenLabel} setTokenLabel={setTokenLabel}
        tokenColor={tokenColor} setTokenColor={setTokenColor} setMode={setMode}
      />
      {/* Main Canvas Stage */}
      <div className="flex-1 overflow-auto p-5 bg-well/70 relative flex items-start justify-center">
        {showLayers && (
          <div className="no-print absolute top-4 right-4 z-10 w-60 bg-surface border border-hairline rounded-lg p-4 space-y-3 shadow-sm">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-graphite">Map Name</span>
              <input
                value={activeMap.name}
                onChange={(e) => onUpdateMap({ ...activeMap, name: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-canvas border border-hairline rounded-md"
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-graphite">Grid Scale (VTT)</span>
              <input
                value={activeMap.gridScaleLabel}
                onChange={(e) => onUpdateMap({ ...activeMap, gridScaleLabel: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-canvas border border-hairline rounded-md"
              />
            </div>
            <div className="space-y-2 pt-2 border-t border-hairline">
              {(
                [
                  ['grid', 'VTT Grid'],
                  ['hatch', 'Crosshatch'],
                  ['wash', 'Pigment Washes'],
                  ['stamps', 'Stamps & Props'],
                  ['labels', 'Map Labels'],
                  ['tokens', 'Tokens'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between text-xs text-ink">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={activeMap.layers[key]}
                    onChange={(e) =>
                      onUpdateMap({
                        ...activeMap,
                        layers: { ...activeMap.layers, [key]: e.target.checked },
                      })
                    }
                    className="accent-cobalt"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="print-only-area bg-white border border-hairline rounded-md shadow-sm overflow-hidden max-w-full">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="block max-w-full h-auto cursor-crosshair touch-none"
          />
        </div>
      </div>

      {/* Subtle Coordinate Footer */}
      <div className="no-print border-t border-hairline bg-surface px-5 py-2 flex items-center justify-between text-xs text-graphite tabular-nums">
        <span>
          {activeMap.cols} × {activeMap.rows} cells · {activeMap.stamps.length} stamps ·{' '}
          {activeMap.tokens.length} tokens · Roll20 PNG ready
        </span>
        <span className="font-mono-tabular">
          {hoverCell ? `Cell ${hoverCell.x + 1}, ${hoverCell.y + 1}` : 'Click or drag to draw'}
        </span>
      </div>
    </div>
  );
};
