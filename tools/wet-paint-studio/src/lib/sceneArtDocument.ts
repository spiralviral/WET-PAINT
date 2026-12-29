import type {
  SceneArtDocument, SceneArtElement, SceneArtLayer, SceneArtTarget,
} from '../types/sceneArt';

export const SCENE_ART_VERSION = 1;
export const DEFAULT_SCENE_PALETTE = ['#10191D', '#243940', '#526B6A', '#B6B7A5', '#D6C6A7', '#C14E3D', '#E7E0D0', '#547D91'];

export function makeSceneId(prefix = 'scene'): string {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

export function createSceneDocument(target: SceneArtTarget, now = new Date().toISOString()): SceneArtDocument {
  const id = makeSceneId();
  return {
    schemaVersion: SCENE_ART_VERSION,
    id,
    title: target.title || 'Untitled Scene',
    targetSceneId: target.id,
    width: target.aspectRatio === '9:16' ? 900 : target.aspectRatio === '1:1' ? 1200 : target.aspectRatio === '4:3' ? 1200 : 1600,
    height: target.aspectRatio === '9:16' ? 1600 : target.aspectRatio === '1:1' ? 1200 : 900,
    background: '#D6C6A7',
    palette: [...DEFAULT_SCENE_PALETTE],
    layers: [
      { id: 'layer-atmosphere', name: 'Atmosphere', visible: true, locked: false, opacity: 1 },
      { id: 'layer-architecture', name: 'Architecture', visible: true, locked: false, opacity: 1 },
      { id: 'layer-water', name: 'Water and ground', visible: true, locked: false, opacity: 1 },
      { id: 'layer-foreground', name: 'Foreground', visible: true, locked: false, opacity: 1 },
    ],
    elements: [],
    createdAt: now,
    updatedAt: now,
    provenance: {
      sourceRepository: 'spiralviral/WET-PAINT',
      sourceManifestPath: 'public/assets/art/manifest.json',
      sourceManifestCommit: 'unknown',
      createdBy: 'Wet Paint Studio',
      editorVersion: 'scene-art-studio/1.0.0',
    },
  };
}

function canEditElement(doc: SceneArtDocument, item: SceneArtElement): boolean {
  return !item.locked && !doc.layers.find((layer) => layer.id === item.layerId)?.locked;
}

function element(
  id: string, layerId: string, name: string, kind: SceneArtElement['kind'],
  x: number, y: number, width: number, height: number, fill: string, stroke = 'none',
  strokeWidth = 0, pathData?: string, points?: string,
): SceneArtElement {
  return {
    id, layerId, name, kind, x, y, width, height, baseWidth: width, baseHeight: height, rotation: 0, fill, stroke,
    strokeWidth, opacity: 1, visible: true, locked: false, pathData, points,
  };
}

export function createStarterScene(target: SceneArtTarget, now = new Date().toISOString()): SceneArtDocument {
  const doc = createSceneDocument(target, now);
  doc.elements = [
    element('sky-wash', 'layer-atmosphere', 'Monsoon sky wash', 'rect', 0, 0, 1600, 900, '#C9C7B7'),
    element('storm-bank', 'layer-atmosphere', 'Storm bank', 'path', 0, 80, 1600, 330, '#7E9290', 'none', 0, 'M0 210 C180 110 300 130 450 190 C620 45 760 75 900 165 C1100 35 1290 100 1600 155 L1600 0 L0 0 Z'),
    element('far-shore', 'layer-atmosphere', 'Far shore', 'path', 0, 350, 1600, 210, '#667D78', 'none', 0, 'M0 190 L110 165 190 125 300 140 395 80 520 120 650 95 760 135 900 100 1010 148 1140 95 1270 145 1410 110 1600 145 L1600 210 L0 210 Z'),
    element('warehouse-left', 'layer-architecture', 'Old warehouse', 'path', 100, 260, 360, 365, '#B8A88C', '#25353A', 5, 'M0 160 L0 365 L360 365 L360 150 L285 95 L210 150 L145 80 L80 150 Z'),
    element('warehouse-door', 'layer-architecture', 'Warehouse arch', 'path', 230, 420, 110, 205, '#25353A', 'none', 0, 'M0 205 L0 80 C0 0 110 0 110 80 L110 205 Z'),
    element('tower', 'layer-architecture', 'Bell tower', 'path', 1110, 160, 220, 470, '#C6B99E', '#25353A', 6, 'M35 470 L35 140 L0 140 L110 0 L220 140 L185 140 L185 470 Z'),
    element('tower-opening', 'layer-architecture', 'Tower opening', 'path', 1178, 260, 82, 130, '#26383B', 'none', 0, 'M0 130 L0 46 C0 -16 82 -16 82 46 L82 130 Z'),
    element('tower-bell', 'layer-architecture', 'Bell', 'ellipse', 1202, 315, 34, 54, '#C14E3D', '#25353A', 3),
    element('dock-building', 'layer-architecture', 'Harbour office', 'path', 720, 340, 310, 290, '#D5C7AA', '#25353A', 5, 'M0 80 L150 0 L310 80 L310 290 L0 290 Z'),
    element('office-roof', 'layer-architecture', 'Harbour office roof', 'path', 700, 325, 350, 110, '#A34E3F', '#25353A', 5, 'M0 110 L175 0 L350 110 Z'),
    element('office-window-a', 'layer-architecture', 'Window left', 'rect', 770, 445, 70, 92, '#31464A', '#25353A', 4),
    element('office-window-b', 'layer-architecture', 'Window right', 'rect', 900, 445, 70, 92, '#31464A', '#25353A', 4),
    element('water', 'layer-water', 'Quay water', 'path', 0, 585, 1600, 315, '#547D91', 'none', 0, 'M0 30 C190 -5 300 65 460 35 C640 4 760 62 920 24 C1110 -4 1330 60 1600 18 L1600 315 L0 315 Z'),
    element('waterline', 'layer-water', 'Waterline', 'path', 0, 600, 1600, 25, 'none', '#D7D0BE', 5, 'M0 8 C180 0 290 30 460 16 S760 29 930 10 S1280 28 1600 8'),
    element('quay-wall', 'layer-foreground', 'Quay wall', 'path', 0, 700, 1600, 200, '#B7A487', '#24363B', 7, 'M0 12 L1600 0 L1600 200 L0 200 Z'),
    element('quay-shadow', 'layer-foreground', 'Quay shadow', 'path', 0, 695, 1600, 65, '#33474A', 'none', 0, 'M0 48 L1600 0 L1600 65 L0 65 Z'),
    element('foreground-post-a', 'layer-foreground', 'Mooring post left', 'rect', 180, 645, 28, 125, '#5E5547', '#24363B', 3),
    element('foreground-post-b', 'layer-foreground', 'Mooring post right', 'rect', 1360, 645, 28, 125, '#5E5547', '#24363B', 3),
    element('title-mark', 'layer-foreground', 'Scene title', 'text', 70, 70, 560, 55, '#26383B'),
  ];
  const title = doc.elements.find((item) => item.id === 'title-mark');
  if (title) { title.text = target.title.toUpperCase(); title.fontSize = 25; title.fill = '#26383B'; }
  return doc;
}

export function createSceneElement(kind: SceneArtElement['kind'], layerId: string, id = makeSceneId('object')): SceneArtElement {
  const common = { id, layerId, name: 'New ' + kind, kind, x: 520, y: 360, width: 180, height: 120,
    rotation: 0, baseWidth: 180, baseHeight: 120, fill: '#C14E3D', stroke: '#25353A', strokeWidth: 4, opacity: 1, visible: true, locked: false } as SceneArtElement;
  if (kind === 'text') return { ...common, text: 'New inscription', fontSize: 34, fill: '#26383B', stroke: 'none', strokeWidth: 0 };
  if (kind === 'path') return { ...common, pathData: 'M0 100 C40 0 130 0 180 100' };
  if (kind === 'polygon') return { ...common, points: '0,120 90,0 180,120' };
  return common;
}

export function addElement(doc: SceneArtDocument, item: SceneArtElement): SceneArtDocument {
  return touch({ ...doc, elements: [...doc.elements, item] });
}

export function updateElement(doc: SceneArtDocument, id: string, patch: Partial<SceneArtElement>): SceneArtDocument {
  return touch({ ...doc, elements: doc.elements.map((item) => item.id === id && canEditElement(doc, item)
    ? { ...item, ...patch, id: item.id, layerId: item.layerId } : item) });
}

export function moveElements(doc: SceneArtDocument, ids: string[], dx: number, dy: number): SceneArtDocument {
  const selected = new Set(ids);
  return touch({ ...doc, elements: doc.elements.map((item) => selected.has(item.id) && canEditElement(doc, item)
    ? { ...item, x: item.x + dx, y: item.y + dy } : item) });
}

export function scaleElement(doc: SceneArtDocument, id: string, sx: number, sy: number): SceneArtDocument {
  return touch({ ...doc, elements: doc.elements.map((item) => item.id === id && canEditElement(doc, item)
    ? { ...item, width: Math.max(4, item.width * sx), height: Math.max(4, item.height * sy) } : item) });
}

export function orderElement(doc: SceneArtDocument, id: string, direction: 'forward' | 'backward' | 'front' | 'back'): SceneArtDocument {
  const from = doc.elements.findIndex((item) => item.id === id);
  if (from < 0 || !canEditElement(doc, doc.elements[from])) return doc;
  const elements = [...doc.elements];
  const [item] = elements.splice(from, 1);
  const to = direction === 'front' ? elements.length : direction === 'back' ? 0
    : Math.max(0, Math.min(elements.length, from + (direction === 'forward' ? 1 : -1)));
  elements.splice(to, 0, item);
  return touch({ ...doc, elements });
}

export function groupElements(doc: SceneArtDocument, ids: string[], groupId = makeSceneId('group')): SceneArtDocument {
  const selected = new Set(ids);
  if (selected.size < 2) return doc;
  return touch({ ...doc, elements: doc.elements.map((item) => selected.has(item.id) ? { ...item, groupId } : item) });
}

export function ungroupElements(doc: SceneArtDocument, ids: string[]): SceneArtDocument {
  const selected = new Set(ids);
  return touch({ ...doc, elements: doc.elements.map((item) => selected.has(item.id) ? { ...item, groupId: undefined } : item) });
}

export function deleteElements(doc: SceneArtDocument, ids: string[]): SceneArtDocument {
  const selected = new Set(ids);
  return touch({ ...doc, elements: doc.elements.filter((item) => !selected.has(item.id) || !canEditElement(doc, item)) });
}

export function addLayer(doc: SceneArtDocument, name: string): SceneArtDocument {
  const id = makeSceneId('layer');
  return touch({ ...doc, layers: [...doc.layers, { id, name, visible: true, locked: false, opacity: 1 }] });
}

export function reorderLayer(doc: SceneArtDocument, id: string, direction: 'up' | 'down' | 'front' | 'back'): SceneArtDocument {
  const from = doc.layers.findIndex((layer) => layer.id === id);
  if (from < 0) return doc;
  const layers = [...doc.layers];
  const [layer] = layers.splice(from, 1);
  const to = direction === 'front' ? layers.length : direction === 'back' ? 0
    : Math.max(0, Math.min(layers.length, from + (direction === 'up' ? 1 : -1)));
  layers.splice(to, 0, layer);
  return touch({ ...doc, layers });
}

export function updateLayer(doc: SceneArtDocument, id: string, patch: Partial<SceneArtLayer>): SceneArtDocument {
  return touch({ ...doc, layers: doc.layers.map((layer) => layer.id === id ? { ...layer, ...patch, id } : layer) });
}

export function addReusableElement(doc: SceneArtDocument, kind: 'archway' | 'warehouse' | 'lamp' | 'tree' | 'crane'): SceneArtDocument {
  const groupId = makeSceneId('group');
  const layerId = doc.layers.find((layer) => layer.name === 'Architecture')?.id || doc.layers[0]?.id || 'layer-architecture';
  const items: SceneArtElement[] = [];
  const push = (name: string, shape: SceneArtElement) => items.push({ ...shape, id: makeSceneId('object'), layerId, groupId, name });
  if (kind === 'archway') {
    push('Arch masonry', element('', layerId, '', 'path', 0, 0, 220, 180, '#B6A487', '#27393B', 5, 'M0 180 L0 70 Q0 0 110 0 Q220 0 220 70 L220 180 Z'));
    push('Arch void', element('', layerId, '', 'path', 35, 180, 150, 145, '#26383B', 'none', 0, 'M0 145 L0 70 Q0 0 75 0 Q150 0 150 70 L150 145 Z'));
  } else if (kind === 'warehouse') {
    push('Warehouse body', element('', layerId, '', 'path', 0, 0, 270, 170, '#BBAA8D', '#27393B', 5, 'M0 45 L135 0 L270 45 L270 170 L0 170 Z'));
    push('Warehouse door', element('', layerId, '', 'rect', 105, 90, 60, 80, '#26383B'));
  } else if (kind === 'lamp') {
    push('Lamp post', element('', layerId, '', 'rect', 10, 0, 12, 190, '#4D514A'));
    push('Lamp head', element('', layerId, '', 'path', -18, -8, 70, 48, '#B74D3A', '#26383B', 3, 'M0 48 L0 12 Q35 -10 70 12 L70 48 Z'));
    push('Lamp glow', element('', layerId, '', 'ellipse', -6, 36, 46, 55, '#D6C6A7', 'none'));
  } else if (kind === 'tree') {
    push('Trunk', element('', layerId, '', 'path', 70, 90, 36, 145, '#66513F', '#26383B', 3, 'M0 145 L7 40 L17 0 L29 43 L36 145 Z'));
    push('Canopy', element('', layerId, '', 'path', 0, 0, 180, 120, '#667A69', '#26383B', 3, 'M90 0 C35 4 15 38 28 65 C-8 92 38 128 75 108 C105 142 160 111 150 80 C195 52 155 4 90 0 Z'));
  } else {
    push('Crane upright', element('', layerId, '', 'rect', 15, 0, 18, 250, '#8C806B', '#26383B', 3));
    push('Crane boom', element('', layerId, '', 'rect', 0, 0, 220, 16, '#A94D3E', '#26383B', 3));
    push('Crane cable', element('', layerId, '', 'line', 180, 16, 0, 115, 'none', '#26383B', 3));
    push('Crane hook', element('', layerId, '', 'path', 170, 115, 30, 32, 'none', '#26383B', 4, 'M0 0 L0 18 Q15 35 30 18'));
  }
  return touch({ ...doc, elements: [...doc.elements, ...items] });
}

export function normalizeSceneDocument(value: unknown): SceneArtDocument {
  if (!value || typeof value !== 'object') throw new Error('Invalid Scene Art document.');
  const source = value as SceneArtDocument;
  if (source.schemaVersion !== SCENE_ART_VERSION || !Array.isArray(source.layers) || !Array.isArray(source.elements)) {
    throw new Error('Unsupported Scene Art document schema.');
  }
  if (!Number.isFinite(source.width) || !Number.isFinite(source.height) || source.width < 1 || source.height < 1) {
    throw new Error('Scene Art canvas dimensions are invalid.');
  }
  return {
    ...source,
    width: Math.round(source.width),
    height: Math.round(source.height),
    layers: source.layers.map((layer) => ({ ...layer })),
    elements: source.elements.map((item) => ({ ...item })),
    palette: Array.isArray(source.palette) ? [...source.palette] : [...DEFAULT_SCENE_PALETTE],
  };
}

function touch(doc: SceneArtDocument): SceneArtDocument {
  return { ...doc, updatedAt: new Date().toISOString() };
}
