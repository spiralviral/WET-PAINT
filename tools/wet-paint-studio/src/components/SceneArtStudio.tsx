import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileImage, FileJson, FolderOpen, Plus, Save, Trash2 } from 'lucide-react';
import type { SceneArtDocument, SceneArtElement, SceneArtManifest } from '../types/sceneArt';
import { SceneArtCanvas } from './SceneArtCanvas';
import {
  addElement, addLayer, addReusableElement, createSceneElement, createStarterScene,
  deleteElements, groupElements, orderElement, reorderLayer, ungroupElements, updateElement, updateLayer,
} from '../lib/sceneArtDocument';
import { listSceneDocuments, loadSceneDocument, parseSceneDocument, saveSceneDocument, serializeSceneDocument } from '../lib/sceneArtPersistence';
import {
  computeExportDimensions, createAssetPackageMetadata, safeSceneFilename, sceneDocumentToSvg, sceneSvgToPng,
} from '../lib/sceneArtExport';

const ASPECTS = [{ label: '16:9 Cinematic', value: '16:9', width: 1600, height: 900 },
  { label: '4:3 Editorial', value: '4:3', width: 1200, height: 900 },
  { label: '1:1 Square', value: '1:1', width: 1200, height: 1200 },
  { label: '9:16 Vertical', value: '9:16', width: 900, height: 1600 },
  { label: 'Custom', value: 'custom', width: 1600, height: 900 }];

function triggerDownload(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export const SceneArtStudio: React.FC = () => {
  const [manifest, setManifest] = useState<SceneArtManifest | null>(null);
  const [manifestCommit, setManifestCommit] = useState('unknown');
  const [manifestError, setManifestError] = useState('');
  const [doc, setDoc] = useState<SceneArtDocument | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeLayerId, setActiveLayerId] = useState('layer-architecture');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [saveNotice, setSaveNotice] = useState('');
  const [aspect, setAspect] = useState('16:9');
  const [customWidth, setCustomWidth] = useState(1600);
  const [customHeight, setCustomHeight] = useState(900);
  const sourceInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/manifest/wet-paint-art-manifest.json').then((response) => { if (!response.ok) throw new Error('WET-PAINT art manifest is missing.'); return response.json(); }),
      fetch('/manifest/wet-paint-art-manifest.meta.json').then((response) => response.ok ? response.json() : { commit: 'unknown' }).catch(() => ({ commit: 'unknown' })),
    ]).then(([data, meta]) => {
      if (!active) return;
      const parsed = data as SceneArtManifest;
      setManifest(parsed);
      const sourceCommit = typeof meta.sourceCommitSha === 'string' ? meta.sourceCommitSha
        : typeof meta.commit === 'string' ? meta.commit : 'unknown';
      setManifestCommit(sourceCommit);
      if (!Array.isArray(parsed.sceneTargets) || parsed.sceneTargets.length === 0) setManifestError('The current WET-PAINT manifest contains no sceneTargets.');
      else {
        const target = parsed.sceneTargets[0];
        const initial = createStarterScene(target);
        initial.provenance.sourceManifestCommit = sourceCommit;
        setDoc(initial);
        setAspect(target.aspectRatio || '16:9');
        setCustomWidth(initial.width);
        setCustomHeight(initial.height);
        setActiveLayerId(initial.layers[1]?.id || initial.layers[0]?.id || '');
      }
    }).catch((error: Error) => { if (active) setManifestError(error.message); });
    setSavedIds(listSceneDocuments());
    return () => { active = false; };
  }, []);

  const selected = useMemo(() => doc?.elements.filter((item) => selectedIds.includes(item.id)) || [], [doc, selectedIds]);
  const targets = manifest?.sceneTargets || [];
  const activeTarget = targets.find((target) => target.id === doc?.targetSceneId) || null;
  const layers = doc?.layers || [];

  const updateDoc = (next: SceneArtDocument) => {
    setDoc(next);
    setSaveNotice('');
  };
  const addShape = (kind: SceneArtElement['kind']) => {
    if (!doc) return;
    const layerId = activeLayerId || doc.layers[0]?.id;
    if (!layerId) return;
    const next = addElement(doc, createSceneElement(kind, layerId));
    updateDoc(next);
    setSelectedIds([next.elements[next.elements.length - 1].id]);
  };
  const changeTarget = (targetId: string) => {
    const target = targets.find((item) => item.id === targetId);
    if (!doc || !target) return;
    updateDoc({ ...doc, targetSceneId: target.id, title: target.title, provenance: { ...doc.provenance, sourceManifestCommit: manifestCommit } });
    setAspect(target.aspectRatio || '16:9');
  };
  const save = () => {
    if (!doc) return;
    try {
      saveSceneDocument(doc);
      setSavedIds(listSceneDocuments());
      setSaveNotice('Saved locally · editable vector structure preserved');
    } catch (error) { setSaveNotice(error instanceof Error ? error.message : 'Could not save document.'); }
  };
  const reopen = (id: string) => {
    const loaded = loadSceneDocument(id);
    if (loaded) {
      setDoc(loaded);
      setSelectedIds([]);
      setActiveLayerId(loaded.layers[0]?.id || '');
      setCustomWidth(loaded.width);
      setCustomHeight(loaded.height);
      setAspect(ASPECTS.find((item) => item.width === loaded.width && item.height === loaded.height)?.value || 'custom');
    }
  };
  const createNew = () => {
    if (!activeTarget) return;
    const fresh = createStarterScene(activeTarget);
    fresh.provenance.sourceManifestCommit = manifestCommit;
    setDoc(fresh);
    setSelectedIds([]);
    setActiveLayerId(fresh.layers[1]?.id || fresh.layers[0]?.id || '');
    saveSceneDocument(fresh);
    setSavedIds(listSceneDocuments());
  };
  const importSource = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseSceneDocument(String(reader.result));
        setDoc(imported);
        setSelectedIds([]);
        setActiveLayerId(imported.layers[0]?.id || '');
        setSaveNotice('Editable source reopened from file');
      } catch (error) { setSaveNotice(error instanceof Error ? error.message : 'Invalid source document.'); }
    };
    reader.readAsText(file);
  };
  const exportSource = () => {
    if (!doc) return;
    triggerDownload(safeSceneFilename(doc.title, doc.targetSceneId, 'sceneart.json'),
      new Blob([serializeSceneDocument(doc)], { type: 'application/json' }));
  };
  const exportSvg = () => {
    if (!doc || !activeTarget) return;
    triggerDownload(safeSceneFilename(doc.title, doc.targetSceneId, 'svg'),
      new Blob([sceneDocumentToSvg(doc)], { type: 'image/svg+xml;charset=utf-8' }));
  };
  const exportPng = async () => {
    if (!doc || !activeTarget) return;
    const dimensions = computeExportDimensions(doc, 2);
    const blob = await sceneSvgToPng(sceneDocumentToSvg(doc), dimensions.width, dimensions.height);
    triggerDownload(safeSceneFilename(doc.title, doc.targetSceneId, 'png'), blob);
  };
  const exportPackage = () => {
    if (!doc || !activeTarget) return;
    const metadata = createAssetPackageMetadata(doc, activeTarget);
    triggerDownload(safeSceneFilename(doc.title, doc.targetSceneId, 'asset.json'),
      new Blob([JSON.stringify(metadata, null, 2)], { type: 'application/json' }));
  };
  const setDimensions = (value: string) => {
    setAspect(value);
    if (value === 'custom' || !doc) return;
    const preset = ASPECTS.find((item) => item.value === value);
    if (preset) { updateDoc({ ...doc, width: preset.width, height: preset.height }); setCustomWidth(preset.width); setCustomHeight(preset.height); }
  };
  const applyCustomDimensions = () => {
    if (!doc) return;
    const width = Math.max(320, Math.min(4096, Math.round(customWidth)));
    const height = Math.max(180, Math.min(4096, Math.round(customHeight)));
    updateDoc({ ...doc, width, height });
    setCustomWidth(width);
    setCustomHeight(height);
    setAspect('custom');
  };
  const updateSelected = (patch: Partial<SceneArtElement>) => {
    if (!doc || selectedIds.length !== 1) return;
    const item = doc.elements.find((entry) => entry.id === selectedIds[0]);
    if (!item || doc.layers.find((layer) => layer.id === item.layerId)?.locked) return;
    updateDoc(updateElement(doc, selectedIds[0], patch));
  };
  const addReusable = (kind: 'archway' | 'warehouse' | 'lamp' | 'tree' | 'crane') => {
    if (!doc) return;
    const next = addReusableElement(doc, kind);
    updateDoc(next);
    const lastGroup = next.elements[next.elements.length - 1]?.groupId;
    setSelectedIds(next.elements.filter((item) => item.groupId === lastGroup).map((item) => item.id));
  };
  const selectedOne = selected[0];
  const activeLayer = layers.find((layer) => layer.id === activeLayerId);

  if (!doc) return <div className="p-8 text-[#e5dac6]">Loading local Scene Art manifest… {manifestError}</div>;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#172125] text-[#e5dac6]" data-testid="scene-art-studio">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#405056] bg-[#202c30] px-4 py-3">
        <div><div className="text-[10px] uppercase tracking-[.24em] text-[#b8a98f]">WET-PAINT / Production Tools</div>
          <h1 className="font-display text-xl font-semibold">Scene Art Studio</h1>
          <p className="text-[11px] text-[#a9b3ad]">Layered vector scene documents · local-first · editable source is separate from runtime exports</p></div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Target scene" data-testid="scene-art-target" value={doc.targetSceneId} onChange={(event) => changeTarget(event.target.value)}
            className="max-w-64 rounded border border-[#59676a] bg-[#11191d] px-2 py-2 text-xs text-[#f0e7d8]">
            {targets.map((target) => <option key={target.id} value={target.id}>{target.title} · {target.id}</option>)}
          </select>
          <button onClick={createNew} className="rounded border border-[#6b7777] px-3 py-2 text-xs hover:bg-[#334348]"><Plus size={14} className="mr-1 inline" />New</button>
          <button onClick={save} data-testid="scene-art-save" className="rounded bg-[#bd5140] px-3 py-2 text-xs font-semibold text-white hover:bg-[#d35d4a]"><Save size={14} className="mr-1 inline" />Save source</button>
          <button onClick={exportSource} className="rounded border border-[#6b7777] px-3 py-2 text-xs hover:bg-[#334348]"><FileJson size={14} className="mr-1 inline" />Source JSON</button>
          <button onClick={exportSvg} data-testid="scene-art-export-svg" disabled={!activeTarget} className="rounded border border-[#6b7777] px-3 py-2 text-xs hover:bg-[#334348] disabled:opacity-40"><Download size={14} className="mr-1 inline" />SVG</button>
          <button onClick={exportPng} data-testid="scene-art-export-png" disabled={!activeTarget} className="rounded border border-[#6b7777] px-3 py-2 text-xs hover:bg-[#334348] disabled:opacity-40"><FileImage size={14} className="mr-1 inline" />PNG ×2</button>
        </div>
      </header>
      {manifestError && <div className="border-b border-[#9a594a] bg-[#462a27] px-4 py-2 text-xs text-[#f0d2c7]" role="alert">{manifestError}</div>}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#405056] bg-[#202c30] px-4 py-2 text-xs">
          <label className="text-[#b8b19f]">Canvas
            <select aria-label="Aspect ratio" value={aspect} onChange={(event) => setDimensions(event.target.value)} className="ml-2 rounded border border-[#59676a] bg-[#10191d] px-2 py-1.5 text-[#f0e7d8]">
              {ASPECTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <input aria-label="Canvas width" type="number" value={customWidth} onChange={(event) => setCustomWidth(Number(event.target.value))} className="w-20 rounded border border-[#59676a] bg-[#10191d] px-2 py-1.5" />
          <span>×</span>
          <input aria-label="Canvas height" type="number" value={customHeight} onChange={(event) => setCustomHeight(Number(event.target.value))} className="w-20 rounded border border-[#59676a] bg-[#10191d] px-2 py-1.5" />
          <button onClick={applyCustomDimensions} className="rounded border border-[#6b7777] px-2 py-1.5">Apply size</button>
          <span className="mx-2 text-[#607174]">|</span>
          <button onClick={() => addShape('rect')} className="rounded border border-[#6b7777] px-2 py-1.5">+ Rectangle</button>
          <button onClick={() => addShape('ellipse')} className="rounded border border-[#6b7777] px-2 py-1.5">+ Ellipse</button>
          <button onClick={() => addShape('path')} className="rounded border border-[#6b7777] px-2 py-1.5">+ Path</button>
          <button onClick={() => addShape('polygon')} className="rounded border border-[#6b7777] px-2 py-1.5">+ Polygon</button>
          <button onClick={() => addShape('text')} className="rounded border border-[#6b7777] px-2 py-1.5">+ Text</button>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[230px_minmax(0,1fr)_270px]">
          <aside className="max-h-[260px] overflow-auto border-b border-[#405056] bg-[#202c30] p-3 xl:max-h-none xl:border-b-0 xl:border-r">
            <div className="mb-2 flex items-center justify-between"><h2 className="text-xs font-semibold uppercase tracking-widest">Layers</h2>
              <button title="Add layer" onClick={() => { const next = addLayer(doc, 'New layer'); updateDoc(next); setActiveLayerId(next.layers[next.layers.length - 1].id); }}><Plus size={15} /></button></div>
            {layers.map((layer, index) => <div key={layer.id} className={'mb-1 flex items-center gap-1 rounded border px-1 py-1 ' + (layer.id === activeLayerId ? 'border-[#cf5a47] bg-[#344449]' : 'border-[#39484c]')}>
              <button onClick={() => setActiveLayerId(layer.id)} className="min-w-0 flex-1 truncate text-left text-xs">{layer.name}</button>
              <button title={layer.visible ? 'Hide layer' : 'Show layer'} onClick={() => updateDoc(updateLayer(doc, layer.id, { visible: !layer.visible }))} className="px-1 text-[10px]">{layer.visible ? '●' : '○'}</button>
              <button title={layer.locked ? 'Unlock layer' : 'Lock layer'} onClick={() => updateDoc(updateLayer(doc, layer.id, { locked: !layer.locked }))} className="px-1 text-[10px]">{layer.locked ? '🔒' : '◇'}</button>
              <span className="px-1 text-[10px] text-[#849394]">{index + 1}</span>
            </div>)}
            {activeLayer && <div className="mt-3 border-t border-[#405056] pt-3">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest">Active layer</h2>
              <input aria-label="Layer name" value={activeLayer.name}
                onChange={(event) => updateDoc(updateLayer(doc, activeLayer.id, { name: event.target.value }))}
                className="w-full rounded border border-[#59676a] bg-[#10191d] p-2 text-xs text-[#f0e7d8]" />
              <label className="mt-2 block text-[10px] text-[#adb8b1]">Layer opacity · {Math.round(activeLayer.opacity * 100)}%
                <input aria-label="Layer opacity" type="range" min="0.05" max="1" step="0.05" value={activeLayer.opacity}
                  onChange={(event) => updateDoc(updateLayer(doc, activeLayer.id, { opacity: Number(event.target.value) }))}
                  className="w-full" />
              </label>
              <div className="mt-2 grid grid-cols-2 gap-1">
                <button onClick={() => updateDoc(reorderLayer(doc, activeLayer.id, 'up'))}
                  className="rounded border border-[#59676a] px-2 py-1 text-[10px]">Layer up ↑</button>
                <button onClick={() => updateDoc(reorderLayer(doc, activeLayer.id, 'down'))}
                  className="rounded border border-[#59676a] px-2 py-1 text-[10px]">Layer down ↓</button>
              </div>
            </div>}
            <h2 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-widest">Reusable elements</h2>
            <div className="grid grid-cols-2 gap-1">{(['archway', 'warehouse', 'lamp', 'tree', 'crane'] as const).map((item) =>
              <button key={item} onClick={() => addReusable(item)} className="rounded border border-[#59676a] px-2 py-2 text-left text-[11px] capitalize hover:bg-[#344449]">+ {item}</button>)}</div>
            <h2 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-widest">Palette</h2>
            <label className="mb-3 block text-[10px] text-[#adb8b1]">Canvas background
              <input aria-label="Canvas background" type="color" value={doc.background}
                onChange={(event) => updateDoc({ ...doc, background: event.target.value })}
                className="mt-1 h-8 w-full" />
            </label>
            <div className="flex flex-wrap gap-2">{doc.palette.map((color, index) => <button key={color + index} title={color} onClick={() => updateSelected({ fill: color })}
              className="h-7 w-7 rounded-sm border border-white/30" style={{ backgroundColor: color }} />)}</div>
            <input aria-label="Palette colour" type="color" value={doc.palette[0] || '#c14e3d'} onChange={(event) => updateDoc({ ...doc, palette: [event.target.value, ...doc.palette.slice(1)] })} className="mt-2 h-8 w-full" />
          </aside>
          <main className="flex min-h-[420px] flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#405056] bg-[#182326] px-3 py-2 text-[11px]">
              <span className="truncate text-[#acb6ae]">Target: {activeTarget?.id || 'Unassigned'} · Manifest revision: {manifestCommit}</span>
              <div className="flex gap-1">
                <button disabled={selectedIds.length < 2} onClick={() => { const next = groupElements(doc, selectedIds); updateDoc(next); }} className="rounded border border-[#59676a] px-2 py-1 disabled:opacity-40">Group</button>
                <button disabled={selectedIds.length === 0} onClick={() => updateDoc(ungroupElements(doc, selectedIds))} className="rounded border border-[#59676a] px-2 py-1 disabled:opacity-40">Ungroup</button>
                <button disabled={!selectedIds.length} onClick={() => { updateDoc(deleteElements(doc, selectedIds)); setSelectedIds([]); }} className="rounded border border-[#8b5448] px-2 py-1 disabled:opacity-40"><Trash2 size={13} className="inline" /></button>
                <button disabled={!selectedIds[0]} onClick={() => updateDoc(orderElement(doc, selectedIds[0], 'back'))} className="rounded border border-[#59676a] px-2 py-1 disabled:opacity-40">Back</button>
                <button disabled={!selectedIds[0]} onClick={() => updateDoc(orderElement(doc, selectedIds[0], 'front'))} className="rounded border border-[#59676a] px-2 py-1 disabled:opacity-40">Front</button>
              </div>
            </div>
            <div className="min-h-0 flex-1"><SceneArtCanvas document={doc} selectedIds={selectedIds} onSelect={setSelectedIds} onChange={setDoc} /></div>
          </main>
          <aside className="max-h-[320px] overflow-auto border-t border-[#405056] bg-[#202c30] p-3 xl:max-h-none xl:border-l xl:border-t-0">
            <div className="mb-2 flex items-center justify-between"><h2 className="text-xs font-semibold uppercase tracking-widest">Objects</h2>
              <span className="text-[10px] text-[#899897]">{doc.elements.length} vectors</span></div>
            {doc.elements.map((item) => <button key={item.id} onClick={() => setSelectedIds([item.id])}
              className={'mb-1 block w-full truncate rounded border px-2 py-1.5 text-left text-[11px] ' + (selectedIds.includes(item.id) ? 'border-[#cf5a47] bg-[#344449]' : 'border-[#39484c]')}>
              {item.name}{item.groupId ? ' · group' : ''}</button>)}
            {selectedOne && <div className="mt-4 border-t border-[#405056] pt-3">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest">Selection / {selectedOne.name}</h3>
              <label className="mb-2 block text-[10px] text-[#adb8b1]">Name<input value={selectedOne.name} onChange={(event) => updateSelected({ name: event.target.value })} className="mt-1 w-full rounded border border-[#59676a] bg-[#10191d] p-2 text-xs text-[#f0e7d8]" /></label>
              {selectedOne.kind === 'text' && <><label className="mb-2 block text-[10px] text-[#adb8b1]">Text<input value={selectedOne.text || ''} onChange={(event) => updateSelected({ text: event.target.value })} className="mt-1 w-full rounded border border-[#59676a] bg-[#10191d] p-2 text-xs text-[#f0e7d8]" /></label><label className="mb-2 block text-[10px] text-[#adb8b1]">Font size<input type="number" min="8" max="200" value={selectedOne.fontSize || 32} onChange={(event) => updateSelected({ fontSize: Number(event.target.value) })} className="mt-1 w-full rounded border border-[#59676a] bg-[#10191d] p-2 text-xs text-[#f0e7d8]" /></label></>}
              {selectedOne.kind === 'path' && <label className="mb-2 block text-[10px] text-[#adb8b1]">Path geometry<textarea value={selectedOne.pathData || ''} onChange={(event) => updateSelected({ pathData: event.target.value })} rows={4} className="mt-1 w-full rounded border border-[#59676a] bg-[#10191d] p-2 text-[10px] text-[#f0e7d8]" /></label>}
              {selectedOne.kind === 'polygon' && <label className="mb-2 block text-[10px] text-[#adb8b1]">Polygon points<textarea value={selectedOne.points || ''} onChange={(event) => updateSelected({ points: event.target.value })} rows={3} className="mt-1 w-full rounded border border-[#59676a] bg-[#10191d] p-2 text-[10px] text-[#f0e7d8]" /></label>}
              <div className="grid grid-cols-2 gap-2">
                {(['x', 'y', 'width', 'height', 'rotation'] as const).map((field) => <label key={field} className="text-[10px] capitalize text-[#adb8b1]">{field}
                  <input type="number" value={selectedOne[field]} onChange={(event) => updateSelected({ [field]: Number(event.target.value) })} className="mt-1 w-full rounded border border-[#59676a] bg-[#10191d] p-2 text-xs text-[#f0e7d8]" /></label>)}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="text-[10px]">Fill<input type="color" value={/^#[0-9a-f]{6}$/i.test(selectedOne.fill) ? selectedOne.fill : '#000000'} onChange={(event) => updateSelected({ fill: event.target.value })} className="mt-1 h-8 w-full" /></label>
                <label className="text-[10px]">Stroke<input type="color" value={/^#[0-9a-f]{6}$/i.test(selectedOne.stroke) ? selectedOne.stroke : '#000000'} onChange={(event) => updateSelected({ stroke: event.target.value })} className="mt-1 h-8 w-full" /></label>
              </div>
              <label className="mt-2 block text-[10px]">Stroke width<input type="range" min="0" max="24" value={selectedOne.strokeWidth} onChange={(event) => updateSelected({ strokeWidth: Number(event.target.value) })} className="w-full" /></label>
            </div>}
            <div className="mt-4 border-t border-[#405056] pt-3">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest">Source documents</h2>
              <select aria-label="Open saved scene" value="" onChange={(event) => reopen(event.target.value)} className="w-full rounded border border-[#59676a] bg-[#10191d] p-2 text-xs">
                <option value="">Open saved editable source…</option>
                {savedIds.map((id) => <option key={id} value={id}>{id}</option>)}
              </select>
              <button onClick={() => sourceInput.current?.click()} className="mt-2 w-full rounded border border-[#59676a] px-2 py-2 text-xs"><FolderOpen size={13} className="mr-1 inline" />Open .sceneart.json</button>
              <input ref={sourceInput} type="file" accept=".json,.sceneart.json,application/json" className="hidden" onChange={(event) => importSource(event.target.files?.[0])} />
              <button onClick={exportPackage} className="mt-2 w-full rounded border border-[#59676a] px-2 py-2 text-xs">Export asset-package metadata</button>
              <p className="mt-2 text-[10px] leading-relaxed text-[#9ca9a3]">Editable source: layers, vector objects, groups, IDs and provenance. Runtime assets: flattened SVG/PNG exports. Export does not replace this document.</p>
              {saveNotice && <p role="status" className="mt-2 text-[10px] text-[#d8bd8c]">{saveNotice}</p>}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
