import React from 'react';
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
      {/* Toolbar */}
      <div className="no-print border-b border-hairline bg-surface px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeMap.id}
            onChange={(e) => onSelectMap(e.target.value)}
            aria-label="Select map"
            className="px-3 py-1.5 text-sm font-medium bg-canvas border border-hairline rounded-md focus:outline-none focus:border-cobalt"
          >
            {maps.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <button
            onClick={() =>
              onAddBlankMap()
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white border border-hairline rounded-md hover:bg-well whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </button>

          {maps.length > 1 && (
            <button
              onClick={() => onDeleteMap(activeMap.id)}
              title="Delete current map"
              className="p-1.5 text-graphite hover:text-red-700 border border-hairline rounded-md hover:bg-well"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Dual mode switch: Dungeon Scrawl vs Inkarnate */}
          <div className="flex items-center gap-0.5 p-0.5 bg-well rounded-md ml-1">
            <button
              onClick={() => setMode('blueprint')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                activeMap.mode === 'blueprint' ? 'bg-white text-ink shadow-sm' : 'text-graphite hover:text-ink'
              }`}
            >
              Blueprint
            </button>
            <button
              onClick={() => setMode('painterly')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                activeMap.mode === 'painterly' ? 'bg-white text-ink shadow-sm' : 'text-graphite hover:text-ink'
              }`}
            >
              Painterly
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onUndo}
            disabled={undoDisabled}
            title="Undo"
            className="p-1.5 border border-hairline rounded-md hover:bg-well disabled:opacity-40"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={onRedo}
            disabled={redoDisabled}
            title="Redo"
            className="p-1.5 border border-hairline rounded-md hover:bg-well disabled:opacity-40"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={onGenerate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-hairline rounded-md hover:bg-well whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Generate
          </button>
          <button
            onClick={onToggleLayers}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-md whitespace-nowrap ${
              showLayers ? 'bg-cobalt-soft border-cobalt/40 text-cobalt-deep' : 'bg-white border-hairline hover:bg-well'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Layers
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-hairline rounded-md hover:bg-well cursor-pointer whitespace-nowrap">
            <Upload className="w-3.5 h-3.5" />
            Import
            <input type="file" accept=".json" onChange={onImportMap} className="hidden" />
          </label>
          <button
            onClick={onExportJson} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-hairline rounded-md hover:bg-well whitespace-nowrap"
          >
            JSON
          </button>
          <button
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-hairline rounded-md hover:bg-well whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            PDF
          </button>
          <button
            onClick={onExportPng}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cobalt text-white rounded-md hover:bg-cobalt-deep whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export PNG
          </button>
        </div>
      </div>

      {/* Tool Strip */}
      <div className="no-print border-b border-hairline bg-canvas px-5 py-2.5 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1">
          {[
            { id: 'brush' as ToolKind, label: 'Paint', icon: Square },
            { id: 'rect' as ToolKind, label: 'Room', icon: Square },
            { id: 'erase' as ToolKind, label: 'Erase', icon: Eraser },
            { id: 'stamp' as ToolKind, label: 'Stamp', icon: Stamp },
            { id: 'label' as ToolKind, label: 'Label', icon: Type },
            { id: 'token' as ToolKind, label: 'Token', icon: MapPin },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTool(t.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  tool === t.id
                    ? 'bg-cobalt text-white'
                    : 'text-graphite hover:bg-well hover:text-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {(tool === 'brush' || tool === 'rect') && (
          <div className="flex flex-wrap items-center gap-1.5 border-l border-hairline pl-4">
            {TERRAIN_SWATCHES.map((s) => (
              <button
                key={s.kind}
                onClick={() => setTerrain(s.kind)}
                className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs rounded border transition-colors whitespace-nowrap ${
                  terrain === s.kind
                    ? 'border-cobalt bg-cobalt-soft text-cobalt-deep font-medium'
                    : 'border-hairline bg-white text-graphite hover:text-ink'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-sm border border-black/15"
                  style={{ backgroundColor: activeMap.mode === 'blueprint' ? s.bp : s.paint }}
                />
                {s.label}
              </button>
            ))}
          </div>
        )}

        {tool === 'stamp' && (
          <div className="flex flex-wrap items-center gap-1.5 border-l border-hairline pl-4">
            {STAMP_OPTIONS.map((st) => (
              <button
                key={st.kind}
                onClick={() => setStampKind(st.kind)}
                className={`px-2.5 py-1 text-xs rounded border whitespace-nowrap ${
                  stampKind === st.kind
                    ? 'border-cobalt bg-cobalt-soft text-cobalt-deep font-medium'
                    : 'border-hairline bg-white text-graphite hover:text-ink'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        )}

        {tool === 'label' && (
          <div className="flex items-center gap-2 border-l border-hairline pl-4">
            <span className="text-xs text-graphite">Text:</span>
            <input
              value={labelText}
              onChange={(e) => setLabelText(e.target.value)}
              placeholder="Room name"
              className="px-2.5 py-1 text-xs bg-white border border-hairline rounded-md w-40"
            />
          </div>
        )}

        {tool === 'token' && (
          <div className="flex items-center gap-2 border-l border-hairline pl-4">
            <input
              value={tokenLabel}
              onChange={(e) => setTokenLabel(e.target.value)}
              maxLength={2}
              className="px-2 py-1 text-xs font-mono-tabular bg-white border border-hairline rounded-md w-14 text-center"
            />
            {TOKEN_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setTokenColor(c)}
                className={`w-5 h-5 rounded-full border-2 ${
                  tokenColor === c ? 'border-ink scale-110' : 'border-white'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Token color ${c}`}
              />
            ))}
          </div>
        )}
      </div>


    </>
  );
};
