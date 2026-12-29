import type { MapDocument, TerrainKind } from '../types/wetpaint';

export function generateRandomDungeon(activeMap: MapDocument, makeId: (prefix: string) => string): Pick<MapDocument, 'cells' | 'stamps' | 'labels' | 'tokens'> {
    const { cols, rows, mode } = activeMap;
    const cells: TerrainKind[] = Array(cols * rows).fill(mode === 'painterly' ? 'water' : 'void');
    const rooms: { x: number; y: number; w: number; h: number }[] = [];
    const stamps: MapDocument['stamps'] = [];
    const washes: TerrainKind[] = ['wash_blue', 'wash_ochre', 'wash_red', 'wash_green'];

    for (let attempt = 0; attempt < 26 && rooms.length < 6; attempt++) {
      const w = 4 + Math.floor(Math.random() * 4);
      const h = 3 + Math.floor(Math.random() * 4);
      const x = 1 + Math.floor(Math.random() * (cols - w - 2));
      const y = 1 + Math.floor(Math.random() * (rows - h - 2));
      const overlap = rooms.some(
        (r) => x < r.x + r.w + 1 && x + w + 1 > r.x && y < r.y + r.h + 1 && y + h + 1 > r.y
      );
      if (overlap) continue;
      rooms.push({ x, y, w, h });
      const fill: TerrainKind =
        mode === 'painterly'
          ? attempt % 3 === 0
            ? 'grass'
            : washes[attempt % washes.length]
          : attempt === 0
          ? 'floor'
          : attempt % 3 === 0
          ? washes[attempt % washes.length]
          : 'stone';
      for (let ry = y; ry < y + h; ry++) {
        for (let rx = x; rx < x + w; rx++) {
          cells[ry * cols + rx] = fill;
        }
      }
      if (attempt % 2 === 0) {
        stamps.push({
          id: makeId('st'),
          x: x + Math.floor(w / 2),
          y: y + Math.floor(h / 2),
          kind: mode === 'painterly' ? 'tree' : attempt === 0 ? 'well' : 'altar',
          rotation: 0,
        });
      }
    }

    for (let i = 1; i < rooms.length; i++) {
      const a = rooms[i - 1];
      const b = rooms[i];
      let cx = Math.floor(a.x + a.w / 2);
      let cy = Math.floor(a.y + a.h / 2);
      const tx = Math.floor(b.x + b.w / 2);
      const ty = Math.floor(b.y + b.h / 2);
      const pathType: TerrainKind = mode === 'painterly' ? 'road' : 'floor';
      while (cx !== tx) {
        cells[cy * cols + cx] = pathType;
        cx += cx < tx ? 1 : -1;
      }
      while (cy !== ty) {
        cells[cy * cols + cx] = pathType;
        cy += cy < ty ? 1 : -1;
      }
    }

    const labels = rooms.map((r, i) => ({
      id: makeId('lb'),
      x: r.x + r.w / 2,
      y: r.y + 0.65,
      text: i === 0 ? 'Entry Hall' : `Chamber ${i + 1}`,
      size: 'sm' as const,
    }));

  return { cells, stamps, labels, tokens: [] };
}
