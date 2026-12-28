import { Dices } from 'lucide-react';
import type { RollLogEntry } from '../types/game';

interface DiceStripProps {
  roll: RollLogEntry | null;
  seed: string;
  rollCount: number;
}

export function DiceStrip({ roll, seed, rollCount }: DiceStripProps) {
  if (!roll) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#FFFFFF] bg-[#000000] px-4 py-2.5 text-sm text-[#FFFFFF] font-mono tabular-nums">
        <span className="flex items-center gap-2 whitespace-nowrap">
          <Dices className="h-4 w-4 text-[#FFFFFF]" aria-hidden="true" />
          No rolls yet
        </span>
        <span className="truncate">
          Seed <strong>{seed}</strong> · Rolls {rollCount}
        </span>
      </div>
    );
  }

  const modPart =
    typeof roll.modifier === 'number' && roll.modifier !== 0
      ? ` ${roll.modifier > 0 ? '+' : '−'} ${Math.abs(roll.modifier)}`
      : '';
  const targetPart = typeof roll.target === 'number' ? ` vs ${roll.target}` : '';
  const isScar = roll.label.toLowerCase().includes('scar');

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-[3px] px-4 py-2.5 text-sm font-mono tabular-nums ${
        isScar
          ? 'border-[#E01616] bg-[#FFFFFF] text-[#000000]'
          : 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Dices className="h-4 w-4 shrink-0 text-[#000000]" aria-hidden="true" />
        <span className="font-bold">{roll.label}:</span>
        <span>
          {roll.die} [{roll.rolls.join(', ')}]{modPart} = <strong>{roll.total}</strong>
          {targetPart}
        </span>
        <span aria-hidden="true">·</span>
        <span className={`font-bold ${isScar ? 'text-[#E01616]' : ''}`}>{roll.outcome}</span>
      </div>
      <div className="text-xs whitespace-nowrap font-semibold">
        Seed {seed} · #{rollCount}
      </div>
    </div>
  );
}
