import type { BestiaryEntry, EncounterSlot } from '../types/wetpaint';

export const ROLES: BestiaryEntry['role'][] = [
  'Skirmisher',
  'Brute',
  'Artillery',
  'Controller',
  'Swarm',
  'Boss',
];

export function getMultiplier(totalCount: number): number {
  if (totalCount <= 1) return 1;
  if (totalCount === 2) return 1.3;
  if (totalCount <= 5) return 1.65;
  if (totalCount <= 8) return 2.1;
  return 2.5;
}

export function calculateEncounterStats(
 slots: EncounterSlot[], entryMap: Map<string, BestiaryEntry>, partySize: number, partyTier: number
) {
    let rawThreat = 0;
    let totalCount = 0;
    let totalHp = 0;
    for (const s of slots) {
      const e = entryMap.get(s.entryId);
      if (!e) continue;
      rawThreat += e.threat * s.qty;
      totalCount += s.qty;
      totalHp += e.hp * s.qty;
    }
    const mult = getMultiplier(totalCount);
    const adjusted = Math.round(rawThreat * mult * 10) / 10;
    const budget = partySize * (partyTier * 1.9 + 1.2);
    const ratio = budget > 0 ? adjusted / budget : 0;

    let label = 'Empty';
    let colorClass = 'text-graphite';
    let barColor = '#9aa5b4';
    if (totalCount > 0) {
      if (ratio < 0.45) {
        label = 'Trivial';
        colorClass = 'text-slate-700';
        barColor = '#64748b';
      } else if (ratio < 0.75) {
        label = 'Fair';
        colorClass = 'text-emerald-700';
        barColor = '#16a34a';
      } else if (ratio < 1.05) {
        label = 'Tense';
        colorClass = 'text-amber-700';
        barColor = '#d97706';
      } else if (ratio < 1.4) {
        label = 'Deadly';
        colorClass = 'text-red-700';
        barColor = '#dc2626';
      } else {
        label = 'Ruinous';
        colorClass = 'text-red-900';
        barColor = '#7f1d1d';
      }
    }
    return { rawThreat, totalCount, totalHp, mult, adjusted, budget, ratio, label, colorClass, barColor };
}

export function generateEncounterSlots(
 bestiary: BestiaryEntry[], partySize: number, partyTier: number,
 targetDifficulty: 'fair' | 'tense' | 'deadly', getMultiplier: (count:number)=>number
): EncounterSlot[] {
    const targetRatio = targetDifficulty === 'fair' ? 0.6 : targetDifficulty === 'tense' ? 0.9 : 1.25;
    const budget = partySize * (partyTier * 1.9 + 1.2) * targetRatio;
    const next: EncounterSlot[] = [];
    let current = 0;
    let count = 0;
    for (let i = 0; i < 8 && current < budget * 0.85 && count < 7; i++) {
      const candidate = bestiary[Math.floor(Math.random() * bestiary.length)];
      if (!candidate) break;
      const testAdjusted = (current + candidate.threat) * getMultiplier(count + 1);
      if (testAdjusted > budget * 1.28 && count > 0) continue;
      const existing = next.find((s) => s.entryId === candidate.id);
      if (existing) existing.qty += 1;
      else next.push({ entryId: candidate.id, qty: 1 });
      current += candidate.threat;
      count += 1;
    }
    return next;
}

export function rollEncounterInitiative(
 partySize: number, slots: EncounterSlot[], entryMap: Map<string, BestiaryEntry>
): { label: string; score: number }[] {
    const rows: { label: string; score: number }[] = [];
    for (let i = 1; i <= partySize; i++) {
      rows.push({
        label: `PC ${i}`,
        score: Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2,
      });
    }
    for (const s of slots) {
      const e = entryMap.get(s.entryId);
      if (!e) continue;
      for (let q = 1; q <= s.qty; q++) {
        rows.push({
          label: s.qty > 1 ? `${e.name} #${q}` : e.name,
          score: Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2,
        });
      }
    }
    rows.sort((a, b) => b.score - a.score);
    return rows;
}
