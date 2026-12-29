import type { StampKind, TerrainKind } from '../types/wetpaint';

export type ToolKind = 'rect' | 'brush' | 'erase' | 'stamp' | 'label' | 'token';

export const TERRAIN_SWATCHES: { kind: TerrainKind; label: string; bp: string; paint: string }[] = [
  { kind: 'floor', label: 'Floor', bp: '#ffffff', paint: '#efe9dc' },
  { kind: 'stone', label: 'Stone', bp: '#eef1f5', paint: '#d4d7dc' },
  { kind: 'grass', label: 'Land', bp: '#f3f5f0', paint: '#cad7b7' },
  { kind: 'water', label: 'Water', bp: '#e1ecf7', paint: '#9cc0dc' },
  { kind: 'road', label: 'Road', bp: '#e5e0d5', paint: '#d8c39e' },
  { kind: 'wash_blue', label: 'Cobalt', bp: '#dbeafe', paint: '#9bbbf0' },
  { kind: 'wash_ochre', label: 'Ochre', bp: '#fef3c7', paint: '#e5c47f' },
  { kind: 'wash_red', label: 'Cadmium', bp: '#fee2e2', paint: '#df9c92' },
  { kind: 'wash_green', label: 'Viridian', bp: '#dcfce7', paint: '#9ac6ae' },
];

export const STAMP_OPTIONS: { kind: StampKind; label: string }[] = [
  { kind: 'door', label: 'Door' },
  { kind: 'stairs', label: 'Stairs' },
  { kind: 'pillar', label: 'Pillar' },
  { kind: 'tree', label: 'Tree' },
  { kind: 'ruin', label: 'Ruin' },
  { kind: 'altar', label: 'Altar' },
  { kind: 'chest', label: 'Chest' },
  { kind: 'well', label: 'Well' },
];

export const TOKEN_COLORS = ['#1D4ED8', '#C83E2B', '#1F6E52', '#C28218', '#1E242B'];

export const CELL_PX = 36;
