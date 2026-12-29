import type { SystemConfig } from '../types/wetpaint';

export const DEFAULT_SYSTEM: SystemConfig = {
  gameTitle: 'WET PAINT',
  tagline: 'A painterly tabletop studio workbench for maps, odds, press-ready zines, figures, and living lore.',
  coreRoll: '2d6 + Stat',
  attributes: ['Stroke', 'Wash', 'Grit', 'Eye'],
  pools: [
    { name: 'Vital', base: 10, maxLabel: 'HP' },
    { name: 'Wet Ink', base: 6, maxLabel: 'Ink' },
  ],
  pigments: [
    { name: 'Ultramarine', hex: '#1D4ED8', domain: 'Depth, memory, warded glass' },
    { name: 'Cadmium', hex: '#C83E2B', domain: 'Heat, haste, ruptured seams' },
    { name: 'Ochre', hex: '#C28218', domain: 'Stone, weight, civic craft' },
    { name: 'Viridian', hex: '#1F6E52', domain: 'Growth, moss, slow ruin' },
    { name: 'Bone Black', hex: '#1E242B', domain: 'Shadow, outline, silence' },
    { name: 'Titanium', hex: '#CBD5E1', domain: 'Glare, erasure, blank canvas' },
  ],
  callings: [
    'Linewright',
    'Washbinder',
    'Palette Guard',
    'Gilder',
    'Scrubber',
    'Cartographer',
    'Kiln Keeper',
    'Ink Herald',
  ],
  factions: [
    'Guild of Cold Press',
    'The Drybrush Watch',
    'Ultramarine Choir',
    'Cadmium Freeholders',
    'Blank Margin Society',
  ],
  rulesNotes:
    'Edit these attributes, pigments, callings, and factions — or import a WET PAINT JSON ruleset from your repository — to retarget the Character Sheet, Encounters, Dice Lab, and Rulebook Press instantly.',
  sourceUrl: 'https://github.com/spiralviral/WET-PAINT',
};
