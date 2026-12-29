import { useEffect, useState } from 'react';
import type { RollLogEntry } from '../types/game';

interface AnimatedDieProps {
  roll: RollLogEntry | null;
  seed: string;
  rollCount: number;
}

/**
 * Pure 1-bit animated d20 / d6 / 2d6 readout.
 * Rapidly ticks visual faces and settles on the REAL deterministic seeded roll
 * without consuming any extra random numbers.
 */
export function AnimatedDie({ roll, seed, rollCount }: AnimatedDieProps) {
  const [displayFace, setDisplayFace] = useState<string>('');
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    if (!roll) {
      setDisplayFace('');
      setSpinning(false);
      return;
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setDisplayFace(roll.rolls.join(', '));
      setSpinning(false);
      return;
    }

    const maxFace = roll.die === 'd20' ? 20 : roll.die === 'd4' ? 4 : 6;
    const steps = 6;
    let frame = 0;
    setSpinning(true);

    const id = window.setInterval(() => {
      frame += 1;
      if (frame >= steps) {
        window.clearInterval(id);
        setDisplayFace(roll.rolls.join(', '));
        setSpinning(false);
      } else {
        // Purely visual deterministic cycling sequence (never calls RNG)
        const fakeVals = roll.rolls.map((real, i) => ((real + frame * 7 + i * 3) % maxFace) + 1);
        setDisplayFace(fakeVals.join(', '));
      }
    }, 58);

    return () => window.clearInterval(id);
  }, [roll?.id]);

  if (!roll) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#FFFFFF] bg-[#000000] px-4 py-3 font-mono text-sm tabular-nums text-[#FFFFFF]">
        <span>No dice rolled yet</span>
        <span className="text-xs">
          Seed <strong>{seed}</strong> · Rolls {rollCount}
        </span>
      </div>
    );
  }

  const modPart =
    typeof roll.modifier === 'number' && roll.modifier !== 0
      ? ` ${roll.modifier > 0 ? '+' : '−'} ${Math.abs(roll.modifier)}${roll.modifierLabel ? ` (${roll.modifierLabel})` : ''}`
      : '';
  const targetPart = typeof roll.target === 'number' ? ` vs ${roll.target}` : '';
  const isDanger =
    roll.label.toLowerCase().includes('scar') ||
    roll.outcome.toLowerCase().includes('refused') ||
    roll.outcome.toLowerCase().includes('failed');

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 border-[3px] px-4 py-3 font-mono tabular-nums ${
        isDanger
          ? 'border-[#E01616] bg-[#FFFFFF] text-[#000000]'
          : 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
      }`}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Crisp 1-bit SVG d20 / die badge */}
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center border-[3px] border-[#000000] font-display text-xl font-black ${
            spinning ? 'bg-[#000000] text-[#FFFFFF]' : isDanger ? 'bg-[#E01616] text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#000000]'
          }`}
        >
          {displayFace || roll.rolls.join(',')}
        </div>

        <div className="space-y-0.5">
          <div className="text-xs font-black uppercase tracking-wide">
            {roll.label} · {roll.die}
          </div>
          <div className="text-sm font-bold">
            {spinning ? (
              <span>Rolling seeded {roll.die}…</span>
            ) : (
              <span>
                [{roll.rolls.join(', ')}]{modPart} = <strong>{roll.total}</strong>
                {targetPart} ·{' '}
                <span className={isDanger ? 'text-[#E01616] underline' : 'underline'}>
                  {roll.outcome}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="text-xs font-bold whitespace-nowrap">
        Seed {seed} · #{rollCount}
      </div>
    </div>
  );
}
