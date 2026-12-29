import type { WikiNote } from '../types/wetpaint';

export const CATEGORIES: WikiNote['category'][] = [
  'Location',
  'Character',
  'Faction',
  'Rule',
  'Artifact',
  'Session',
];

export const CAT_COLORS: Record<WikiNote['category'], string> = {
  Location: '#1D4ED8',
  Character: '#1F6E52',
  Faction: '#C28218',
  Rule: '#525a65',
  Artifact: '#C83E2B',
  Session: '#1E242B',
};

export function extractLinks(content: string): string[] {
  const out: string[] = [];
  const rx = /\[\[([^\]]+)\]\]/g;
  let m: RegExpExecArray | null;
  while ((m = rx.exec(content))) {
    const title = m[1].trim();
    if (title && !out.includes(title)) out.push(title);
  }
  return out;
}
