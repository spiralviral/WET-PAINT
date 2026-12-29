import type { NightBleedId } from '../game/nightBleed';
import { DitherCanvas } from './DitherCanvas';
import { MiloSvg, NiraSvg, MoreSvg, JadhavSvg } from './PrimaryPortraits';
import { BiscuitSvg, BetterMiloSvg } from './SecondaryPortraits';
import { KabirSvg, PillaiSvg, LatchSvg, AshaSvg, AnuSvg, ZoyaSvg, SableSvg, LodgerSvg, KaleSvg, PhiloSvg } from './SupportPortraits';

export type MiloExpression = 'hungover' | 'alert' | 'lying' | 'hurt' | 'steady';
export type NiraExpression = 'guarded' | 'angry' | 'searching' | 'soft';
export type MoreExpression = 'stern' | 'suspicious' | 'shaken' | 'struck';
export type JadhavExpression = 'tense' | 'nervous' | 'shaken' | 'resigned';
export type BiscuitExpression = 'alert' | 'smug' | 'barking' | 'sad';
export type BetterMiloExpression = 'composed' | 'smug' | 'shaken' | 'cracked';

export type SupportExpression = 'guarded' | 'steady' | 'shaken' | 'soft';

export type PortraitWho =
  | 'milo'
  | 'nira'
  | 'more'
  | 'jadhav'
  | 'biscuit'
  | 'better_milo'
  | 'kabir'
  | 'pillai'
  | 'latch'
  | 'asha'
  | 'anu'
  | 'zoya'
  | 'sable'
  | 'lodger'
  | 'kale'
  | 'philo';

export type AnyExpression =
  | MiloExpression
  | NiraExpression
  | MoreExpression
  | JadhavExpression
  | BiscuitExpression
  | BetterMiloExpression
  | SupportExpression;

/** Map any dialogue speaker string to its real illustrated portrait. */
export function resolvePortraitWho(speaker?: string): PortraitWho {
  const s = (speaker ?? '').toLowerCase();
  if (s.includes('better milo')) return 'better_milo';
  if (s.includes('aoife') || s.includes('nira')) return 'nira';
  if (s.includes('more')) return 'more';
  if (s.includes('jadhav')) return 'jadhav';
  if (s.includes('biscuit')) return 'biscuit';
  if (s.includes('kabir')) return 'kabir';
  if (s.includes('lodger')) return 'lodger';
  if (s.includes('pillai')) return 'pillai';
  if (s.includes('latch')) return 'latch';
  if (s.includes('asha')) return 'asha';
  if (s.includes('anu')) return 'anu';
  if (s.includes('zoya')) return 'zoya';
  if (s.includes('sable')) return 'sable';
  if (s.includes('kale')) return 'kale';
  if (s.includes('philo')) return 'philo';
  return 'milo';
}

interface PortraitProps {
  who: PortraitWho;
  expression?: AnyExpression;
  size?: 'sm' | 'md' | 'lg';
  bleed?: NightBleedId;
  bleedIntensity?: number;
  label?: string;
}

const SIZE_MAP = {
  sm: 'h-16 w-16',
  md: 'h-24 w-24',
  lg: 'h-32 w-32',
};

/**
 * Original 1-bit hard-boiled noir comic portraits.
 * Pure #000000 ink, #FFFFFF rim light & paper, SVG stipple midtones,
 * and #E01616 red strictly for blood, magic, Nira ("the girl"), and lies.
 */
export function Portrait({
  who,
  expression,
  size = 'md',
  bleed = 'none',
  bleedIntensity = 0,
  label,
}: PortraitProps) {
  const exp =
    expression ??
    (who === 'milo'
      ? 'hungover'
      : who === 'nira'
        ? 'guarded'
        : who === 'more'
          ? 'stern'
          : who === 'biscuit'
            ? 'alert'
            : who === 'better_milo'
              ? 'composed'
              : 'tense');

  return (
    <div
      className={`relative shrink-0 overflow-hidden border-2 border-[#FFFFFF] bg-[#000000] ${SIZE_MAP[size]}`}
      role="img"
      aria-label={label ?? `${who} portrait (${exp})`}
    >
      {/* Ordered Bayer 4x4 dither backdrop */}
      <DitherCanvas
        mode="portrait_halo"
        width={48}
        height={48}
        bleed={bleed}
        bleedIntensity={bleedIntensity}
        animate={bleed !== 'none' && bleedIntensity > 0}
        className="absolute inset-0 h-full w-full"
      />

      {/* Crisp hard-ink SVG silhouette & expression layer */}
      <svg
        viewBox="0 0 100 100"
        className="relative z-10 block h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`stipple-${who}`} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="1" height="1" fill="#000000" />
            <rect x="2" y="2" width="1" height="1" fill="#000000" />
          </pattern>
        </defs>

        {/* Subtle slanted blind slash behind shoulders */}
        <polygon points="0,12 100,0 100,14 0,26" fill="#000000" />
        <polygon points="0,78 100,66 100,72 0,84" fill="#000000" />

        {who === 'milo' && <MiloSvg expression={exp as MiloExpression} />}
        {who === 'nira' && <NiraSvg expression={exp as NiraExpression} />}
        {who === 'more' && <MoreSvg expression={exp as MoreExpression} />}
        {who === 'jadhav' && <JadhavSvg expression={exp as JadhavExpression} />}
        {who === 'biscuit' && <BiscuitSvg expression={exp as BiscuitExpression} />}
        {who === 'better_milo' && <BetterMiloSvg expression={exp as BetterMiloExpression} />}
        {who === 'kabir' && <KabirSvg expression={exp as SupportExpression} />}
        {who === 'pillai' && <PillaiSvg expression={exp as SupportExpression} />}
        {who === 'latch' && <LatchSvg expression={exp as SupportExpression} />}
        {who === 'asha' && <AshaSvg expression={exp as SupportExpression} />}
        {who === 'anu' && <AnuSvg expression={exp as SupportExpression} />}
        {who === 'zoya' && <ZoyaSvg expression={exp as SupportExpression} />}
        {who === 'sable' && <SableSvg expression={exp as SupportExpression} />}
        {who === 'lodger' && <LodgerSvg expression={exp as SupportExpression} />}
        {who === 'kale' && <KaleSvg expression={exp as SupportExpression} />}
        {who === 'philo' && <PhiloSvg expression={exp as SupportExpression} />}
      </svg>
    </div>
  );
}

/** 1. MILO D'SOUZA — 34, gaunt angular jaw, unruly swept hair, open work collar. 5 expressions. */
