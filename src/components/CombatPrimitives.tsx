import type { EnemyState } from '../types/game';
import type { MoreExpression, JadhavExpression } from './Portraits';

export function statusWord(enemy: EnemyState): string {
  switch (enemy.status) {
    case 'active':
      return 'Standing';
    case 'shaken':
      return 'Shaken';
    case 'fled':
      return 'Fled';
    case 'stood_down':
      return 'Stood down';
    case 'defeated':
      return 'Down';
  }
}

export function moreExpression(e: EnemyState): MoreExpression {
  if (e.status === 'defeated' || e.hp < e.maxHp) return e.status === 'shaken' ? 'shaken' : 'struck';
  if (e.status === 'shaken' || e.status === 'fled' || e.status === 'stood_down' || e.nerve <= 2) return 'shaken';
  if (e.weaknessRevealed || e.offBalance) return 'suspicious';
  return 'stern';
}

export function jadhavExpression(e: EnemyState): JadhavExpression {
  if (e.status === 'fled' || e.status === 'stood_down' || e.status === 'defeated') return 'resigned';
  if (e.status === 'shaken' || e.nerve <= 2) return 'shaken';
  if (e.weaknessRevealed || e.offBalance || e.hp < e.maxHp) return 'nervous';
  return 'tense';
}

/** 1-bit discrete pip bar — pure #FFFFFF filled blocks, hollow #000000 bordered blocks, zero grey. */
export function PipBar({
  value,
  max,
  accent = 'white',
}: {
  value: number;
  max: number;
  accent?: 'white' | 'red';
}) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: max }).map((_, i) => (
        <div
          key={i}
          className={`h-2.5 flex-1 border ${
            i < value
              ? accent === 'red'
                ? 'border-[#E01616] bg-[#E01616]'
                : 'border-[#FFFFFF] bg-[#FFFFFF]'
              : 'border-[#FFFFFF] bg-[#000000]'
          }`}
        />
      ))}
    </div>
  );
}

