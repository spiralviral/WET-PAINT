import type { MapDocument, TerrainKind } from '../types/wetpaint';

export function makeStarterDungeon(): MapDocument {
  const cols = 28;
  const rows = 18;
  const cells: TerrainKind[] = Array(cols * rows).fill('void');
  const setRect = (x0: number, y0: number, w: number, h: number, t: TerrainKind) => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (x >= 0 && x < cols && y >= 0 && y < rows) cells[y * cols + x] = t;
      }
    }
  };

  // Entry gallery
  setRect(2, 6, 6, 6, 'floor');
  // West hallway
  setRect(8, 8, 3, 2, 'floor');
  // Central Pigment Atrium
  setRect(11, 4, 8, 10, 'stone');
  setRect(13, 6, 4, 6, 'wash_blue');
  // North alcove
  setRect(13, 1, 4, 3, 'floor');
  // South kiln room
  setRect(12, 14, 6, 3, 'wash_ochre');
  // East studio wing
  setRect(19, 8, 2, 2, 'floor');
  setRect(21, 5, 5, 8, 'floor');
  setRect(22, 10, 3, 2, 'wash_red');

  return {
    id: 'map_atrium',
    name: 'The Cobalt Atrium',
    cols,
    rows,
    mode: 'blueprint',
    gridScaleLabel: '1 sq = 5 ft',
    cells,
    stamps: [
      { id: 'st_1', x: 8, y: 8, kind: 'door', rotation: 0 },
      { id: 'st_2', x: 19, y: 8, kind: 'door', rotation: 0 },
      { id: 'st_3', x: 12, y: 5, kind: 'pillar', rotation: 0 },
      { id: 'st_4', x: 17, y: 5, kind: 'pillar', rotation: 0 },
      { id: 'st_5', x: 12, y: 12, kind: 'pillar', rotation: 0 },
      { id: 'st_6', x: 17, y: 12, kind: 'pillar', rotation: 0 },
      { id: 'st_7', x: 14, y: 1, kind: 'stairs', rotation: 0 },
      { id: 'st_8', x: 14, y: 8, kind: 'well', rotation: 0 },
      { id: 'st_9', x: 24, y: 6, kind: 'chest', rotation: 0 },
      { id: 'st_10', x: 4, y: 8, kind: 'altar', rotation: 0 },
    ],
    labels: [
      { id: 'lb_1', x: 5, y: 6.7, text: 'Drafting Entry', size: 'sm' },
      { id: 'lb_2', x: 15, y: 4.7, text: 'Cobalt Atrium', size: 'md' },
      { id: 'lb_3', x: 15, y: 15.5, text: 'Ochre Kiln', size: 'sm' },
      { id: 'lb_4', x: 23.5, y: 5.7, text: 'Master Vault', size: 'sm' },
    ],
    tokens: [
      { id: 'tk_1', x: 5, y: 9, label: 'M', color: '#1D4ED8' },
      { id: 'tk_2', x: 6, y: 9, label: 'S', color: '#1F6E52' },
      { id: 'tk_3', x: 16, y: 9, label: '1', color: '#C83E2B' },
      { id: 'tk_4', x: 22, y: 8, label: '2', color: '#1E242B' },
    ],
    layers: {
      grid: true,
      hatch: true,
      wash: true,
      stamps: true,
      labels: true,
      tokens: true,
    },
  };
}

export function makePainterlyRegion(): MapDocument {
  const cols = 28;
  const rows = 18;
  const cells: TerrainKind[] = Array(cols * rows).fill('water');
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const dx = (x - 14) / 11;
      const dy = (y - 9) / 7;
      const wave = Math.sin(x * 0.55) * 0.14 + Math.cos(y * 0.7) * 0.12;
      const d = dx * dx + dy * dy + wave;
      if (d < 0.78) cells[y * cols + x] = 'grass';
      if (d < 0.36 && x > 10 && x < 19) cells[y * cols + x] = 'stone';
      if (y === 9 && x > 5 && x < 23) cells[y * cols + x] = 'road';
      if (x === 14 && y >= 5 && y <= 13) cells[y * cols + x] = 'road';
      if (d < 0.52 && x < 9) cells[y * cols + x] = 'wash_green';
      if (d < 0.62 && x > 18 && y < 9) cells[y * cols + x] = 'wash_ochre';
    }
  }
  return {
    id: 'map_basin',
    name: 'Cold-Press Archipelago',
    cols,
    rows,
    mode: 'painterly',
    gridScaleLabel: '1 hex = 2 mi',
    cells,
    stamps: [
      { id: 'ps_1', x: 9, y: 6, kind: 'tree', rotation: 0 },
      { id: 'ps_2', x: 8, y: 11, kind: 'tree', rotation: 0 },
      { id: 'ps_3', x: 10, y: 12, kind: 'tree', rotation: 0 },
      { id: 'ps_4', x: 14, y: 8, kind: 'ruin', rotation: 0 },
      { id: 'ps_5', x: 19, y: 7, kind: 'altar', rotation: 0 },
      { id: 'ps_6', x: 18, y: 12, kind: 'well', rotation: 0 },
    ],
    labels: [
      { id: 'pl_1', x: 14, y: 6.4, text: 'Sable Crossing', size: 'lg' },
      { id: 'pl_2', x: 8, y: 9.8, text: 'Viridian Fen', size: 'sm' },
      { id: 'pl_3', x: 20, y: 6.2, text: 'Ochre Quarry', size: 'sm' },
      { id: 'pl_4', x: 5, y: 3.5, text: 'Wash Sea', size: 'md' },
    ],
    tokens: [],
    layers: {
      grid: true,
      hatch: true,
      wash: true,
      stamps: true,
      labels: true,
      tokens: true,
    },
  };
}
