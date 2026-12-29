import React from 'react';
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


      {/* Minimal Top-Left Label (zero backdrop-blur over WebGL) */}
      <div className="absolute top-5 left-5 z-10 flex items-center gap-3 pointer-events-auto">
        <div className="bg-white/95 border border-hairline rounded-md px-3.5 py-2 shadow-sm">
          <div className="font-display text-lg font-semibold text-ink leading-tight">
            {mini.name}
          </div>
          <div className="text-[11px] text-graphite">
            {FINISH_PARAMS[mini.finish].label} · WET-PAINT concept preview · PNG snapshot only · Drag to orbit
          </div>
        </div>
      </div>

      {/* Top-Right Actions */}
      <div className="absolute top-5 right-5 z-10 flex items-center gap-2 pointer-events-auto">
        <button
          onClick={onRandomize}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white/95 border border-hairline rounded-md hover:bg-well shadow-sm whitespace-nowrap"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Randomize
        </button>
        <button
          onClick={onToggleSpin}
          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-md shadow-sm whitespace-nowrap ${
            spin ? 'bg-cobalt text-white border-cobalt' : 'bg-white/95 border-hairline hover:bg-well'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          {spin ? 'Stop Spin' : 'Turntable'}
        </button>
        <button
          onClick={onSnapshot}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-cobalt text-white rounded-md hover:bg-cobalt-deep shadow-sm whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Export PNG Snapshot Snapshot
        </button>
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero Side-Panel Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(920px,95vw)] flex flex-col items-center">
        <button
          onClick={onToggleDock}
          className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium bg-white/95 border border-b-0 border-hairline rounded-t-md text-graphite hover:text-ink"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          {dockOpen ? 'Hide Controls' : 'Show Controls'}
        </button>

        {dockOpen && (
          <div className="w-full bg-white/95 border border-hairline rounded-lg shadow-sm p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
              <div className="flex items-center gap-1 p-0.5 bg-well rounded-md">
                {(
                  [
                    ['sculpt', 'Sculpt & Gear'],
                    ['paint', 'Paint & Finish'],
                    ['camera', 'Camera Views'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    onClick={() => onSetDockTab(k)}
                    className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap ${
                      dockTab === k ? 'bg-white text-ink shadow-sm' : 'text-graphite hover:text-ink'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <input
                value={mini.name}
                onChange={(e) => onUpdateMini({ ...mini, name: e.target.value })}
                aria-label="Miniature name"
                className="px-2.5 py-1 text-xs bg-canvas border border-hairline rounded-md w-44"
              />
            </div>

            {dockTab === 'sculpt' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="text-[11px] text-graphite block">Archetype</span>
                  <select
                    value={mini.archetype}
                    onChange={(e) => onUpdateMini({ ...mini, archetype: e.target.value as MiniConfig['archetype'] })}
                    className="w-full px-2 py-1.5 bg-canvas border border-hairline rounded"
                  >
                    <option value="painter">Painter</option>
                    <option value="duelist">Duelist</option>
                    <option value="warden">Warden</option>
                    <option value="scholar">Scholar</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-graphite block">Headgear</span>
                  <select
                    value={mini.headgear}
                    onChange={(e) => onUpdateMini({ ...mini, headgear: e.target.value as MiniConfig['headgear'] })}
                    className="w-full px-2 py-1.5 bg-canvas border border-hairline rounded"
                  >
                    <option value="none">Bare</option>
                    <option value="beret">Beret</option>
                    <option value="hood">Hood</option>
                    <option value="brimhat">Wide Brim</option>
                    <option value="helm">Plumed Helm</option>
                    <option value="crown">Crown</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-graphite block">Weapon</span>
                  <select
                    value={mini.weapon}
                    onChange={(e) => onUpdateMini({ ...mini, weapon: e.target.value as MiniConfig['weapon'] })}
                    className="w-full px-2 py-1.5 bg-canvas border border-hairline rounded"
                  >
                    <option value="brushblade">Brushblade</option>
                    <option value="sword">Sword</option>
                    <option value="staff">Staff</option>
                    <option value="halberd">Halberd</option>
                    <option value="hammer">Hammer</option>
                    <option value="spear">Spear</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-graphite block">Offhand</span>
                  <select
                    value={mini.offhand}
                    onChange={(e) => onUpdateMini({ ...mini, offhand: e.target.value as MiniConfig['offhand'] })}
                    className="w-full px-2 py-1.5 bg-canvas border border-hairline rounded"
                  >
                    <option value="palette">Palette</option>
                    <option value="shield">Shield</option>
                    <option value="lantern">Lantern</option>
                    <option value="tome">Tome</option>
                    <option value="none">None</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-graphite block">Pose</span>
                  <select
                    value={mini.pose}
                    onChange={(e) => onUpdateMini({ ...mini, pose: e.target.value as MiniConfig['pose'] })}
                    className="w-full px-2 py-1.5 bg-canvas border border-hairline rounded"
                  >
                    <option value="ready">Ready</option>
                    <option value="heroic">Heroic</option>
                    <option value="guard">Guard</option>
                    <option value="cast">Cast</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-graphite block">Plinth Base</span>
                  <select
                    value={mini.base}
                    onChange={(e) => onUpdateMini({ ...mini, base: e.target.value as MiniConfig['base'] })}
                    className="w-full px-2 py-1.5 bg-canvas border border-hairline rounded"
                  >
                    <option value="round">Round Lip</option>
                    <option value="cobble">Cobble</option>
                    <option value="hex">Hex Base</option>
                    <option value="palette">Palette Base</option>
                  </select>
                </label>
                <div className="flex flex-col justify-end">
                  <button
                    onClick={() => onUpdateMini({ ...mini, hasCape: !mini.hasCape })}
                    className={`w-full px-2 py-1.5 border rounded font-medium ${
                      mini.hasCape
                        ? 'bg-cobalt-soft border-cobalt/40 text-cobalt-deep'
                        : 'bg-canvas border-hairline text-graphite'
                    }`}
                  >
                    {mini.hasCape ? 'Cape: On' : 'Cape: Off'}
                  </button>
                </div>
              </div>
            )}

            {dockTab === 'paint' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-graphite mr-1">Finish:</span>
                  {(Object.keys(FINISH_PARAMS) as MiniFinish[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => onUpdateMini({ ...mini, finish: f })}
                      className={`px-2.5 py-1 text-xs rounded border whitespace-nowrap ${
                        mini.finish === f
                          ? 'bg-cobalt text-white border-cobalt'
                          : 'bg-canvas border-hairline text-ink hover:bg-well'
                      }`}
                    >
                      {FINISH_PARAMS[f].label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                  {(
                    [
                      ['cloakColor', 'Cloak'],
                      ['armorColor', 'Armor'],
                      ['accentColor', 'Accent'],
                      ['skinColor', 'Skin'],
                      ['weaponColor', 'Metal'],
                      ['baseColor', 'Base'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="inline-flex items-center gap-1.5">
                      <input
                        type="color"
                        value={mini[key]}
                        onChange={(e) => onUpdateMini({ ...mini, [key]: e.target.value })}
                        className="w-6 h-6 p-0 border border-hairline rounded cursor-pointer bg-transparent"
                      />
                      <span className="text-graphite">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {dockTab === 'camera' && (
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: 'Front', pos: [0, 1.7, 4.9] as [number, number, number] },
                  { label: '3/4 Hero', pos: [2.8, 2.3, 4.4] as [number, number, number] },
                  { label: 'Back', pos: [-0.6, 1.9, -4.8] as [number, number, number] },
                  { label: 'Top Down', pos: [0, 5.8, 1.5] as [number, number, number] },
                  { label: 'Base Close-up', pos: [1.8, 0.9, 2.4] as [number, number, number] },
                ].map((v) => (
                  <button
                    key={v.label}
                    onClick={() => onCameraPreset(v.pos)}
                    className="px-3 py-1.5 text-xs font-medium bg-canvas border border-hairline rounded hover:border-cobalt/50 whitespace-nowrap"
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};
