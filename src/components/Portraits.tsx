import type { NightBleedId } from '../game/nightBleed';
import { DitherCanvas } from './DitherCanvas';

export type MiloExpression = 'hungover' | 'alert' | 'lying' | 'hurt' | 'steady';
export type NiraExpression = 'guarded' | 'angry' | 'searching' | 'soft';
export type MoreExpression = 'stern' | 'suspicious' | 'shaken' | 'struck';
export type JadhavExpression = 'tense' | 'nervous' | 'shaken' | 'resigned';
export type BiscuitExpression = 'alert' | 'smug' | 'barking' | 'sad';
export type BetterMiloExpression = 'composed' | 'smug' | 'shaken' | 'cracked';

export type PortraitWho = 'milo' | 'nira' | 'more' | 'jadhav' | 'biscuit' | 'better_milo';
export type AnyExpression =
  | MiloExpression
  | NiraExpression
  | MoreExpression
  | JadhavExpression
  | BiscuitExpression
  | BetterMiloExpression;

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
      </svg>
    </div>
  );
}

/** 1. MILO D’SOUZA-KIM — 34, gaunt angular jaw, unruly swept hair, open work collar. 5 expressions. */
function MiloSvg({ expression }: { expression: MiloExpression }) {
  return (
    <>
      {/* Broad dark coat silhouette with sharp left-top rim light */}
      <path d="M8 100 L16 74 L36 67 L64 67 L84 74 L92 100 Z" fill="#000000" />
      <polyline points="16,74 36,67 42,67" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Open painter's collar shirt wedge */}
      <polygon points="40,68 50,86 60,68" fill="#FFFFFF" />
      <polygon points="48,72 52,72 50,88" fill="#000000" />

      {/* Neck shadow */}
      <rect x="42" y="59" width="16" height="14" fill="#000000" />
      <line x1="42" y1="60" x2="42" y2="71" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* Head shape: strong cheekbones, angular chin */}
      <path
        d="M31 28 C31 18 40 13 52 13 C63 13 70 20 70 32 L68 48 L60 61 L50 65 L40 61 L33 48 Z"
        fill="#FFFFFF"
        stroke="#000000"
        strokeWidth="2.5"
      />

      {/* Huge solid shadow carving right side of face (film-noir half shadow) */}
      <path d="M52 13 C63 13 70 20 70 32 L68 48 L60 61 L50 65 L51 50 L54 37 L50 26 Z" fill="#000000" />
      {/* Stippled hollow cheekbone under lit side */}
      <polygon points="34,44 43,46 42,57 36,52" fill="url(#stipple-milo)" />

      {/* Unruly dark swept hair silhouette */}
      <path
        d="M27 32 L26 20 L34 15 L38 8 L49 11 L58 7 L68 15 L74 26 L70 36 L65 25 L55 21 L44 23 L35 28 L32 39 Z"
        fill="#000000"
      />
      {/* Hair rim highlight */}
      <path d="M31 20 L38 11 L47 13" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />

      {/* Nose bridge highlight dividing light/dark */}
      <polyline points="48,33 45,45 50,47" fill="none" stroke="#000000" strokeWidth="2.2" />
      <line x1="51" y1="34" x2="50" y2="44" stroke="#FFFFFF" strokeWidth="1.6" />

      {/* Ear */}
      <path d="M31 37 C27 37 27 47 32 48" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />

      {/* Expression-specific brows, eyes, mouth, and rare red accents */}
      {expression === 'hungover' && (
        <>
          <line x1="36" y1="32" x2="46" y2="34" stroke="#000000" strokeWidth="3" />
          <line x1="54" y1="34" x2="64" y2="31" stroke="#FFFFFF" strokeWidth="2" />
          {/* Heavy half-lidded eyes */}
          <rect x="37" y="36" width="8" height="3" fill="#000000" />
          <rect x="56" y="35" width="7" height="2" fill="#FFFFFF" />
          {/* Dark bag under eye */}
          <path d="M36 41 Q41 43 45 41" fill="none" stroke="#000000" strokeWidth="1.5" />
          {/* Flat tired mouth */}
          <line x1="42" y1="54" x2="54" y2="55" stroke="#000000" strokeWidth="2.4" />
          <line x1="52" y1="55" x2="57" y2="54" stroke="#FFFFFF" strokeWidth="1.6" />
        </>
      )}

      {expression === 'alert' && (
        <>
          <line x1="35" y1="30" x2="46" y2="32" stroke="#000000" strokeWidth="3" />
          <line x1="54" y1="31" x2="65" y2="29" stroke="#FFFFFF" strokeWidth="2.2" />
          {/* Sharp focused eyes */}
          <polygon points="36,37 46,35 45,39 37,39" fill="#000000" />
          <rect x="41" y="36" width="2" height="2" fill="#FFFFFF" />
          <polygon points="55,35 64,34 63,38 56,38" fill="#FFFFFF" />
          <rect x="59" y="35" width="2.2" height="2.2" fill="#000000" />
          {/* Set taut mouth */}
          <line x1="42" y1="53" x2="55" y2="53" stroke="#000000" strokeWidth="2.4" />
          <line x1="51" y1="53" x2="57" y2="52" stroke="#FFFFFF" strokeWidth="1.8" />
        </>
      )}

      {expression === 'lying' && (
        <>
          {/* Raised wry brow */}
          <polyline points="35,31 41,28 46,32" fill="none" stroke="#000000" strokeWidth="2.8" />
          <line x1="55" y1="32" x2="64" y2="31" stroke="#FFFFFF" strokeWidth="2" />
          {/* Sideways shifty gaze */}
          <rect x="37" y="35" width="9" height="4" fill="#000000" />
          <rect x="37" y="36" width="3" height="2" fill="#FFFFFF" />
          <rect x="55" y="35" width="8" height="3.5" fill="#FFFFFF" />
          <rect x="56" y="36" width="3" height="2" fill="#000000" />
          {/* Crooked half-smirk + ACCENT RED hairline representing a LIE */}
          <polyline points="42,54 51,54 57,50" fill="none" stroke="#000000" strokeWidth="2.4" />
          <line x1="41" y1="57" x2="60" y2="50" stroke="#E01616" strokeWidth="2" />
          <rect x="58" y="49" width="3" height="3" fill="#E01616" />
        </>
      )}

      {expression === 'hurt' && (
        <>
          {/* Wincing squeezed brow */}
          <polyline points="35,33 41,30 47,35" fill="none" stroke="#000000" strokeWidth="2.8" />
          <polyline points="54,35 60,30 65,33" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          {/* Clenched eyes */}
          <polyline points="37,37 45,38 38,40" fill="none" stroke="#000000" strokeWidth="2.2" />
          <polyline points="56,37 64,38 57,40" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          {/* Grimace showing teeth strip */}
          <rect x="42" y="51" width="14" height="6" fill="#000000" />
          <line x1="43" y1="54" x2="55" y2="54" stroke="#FFFFFF" strokeWidth="2.2" />
          {/* ACCENT RED: blood drop at lip & brow scratch */}
          <path d="M40 53 L41 61 L39 59 Z" fill="#E01616" />
          <line x1="36" y1="24" x2="43" y2="27" stroke="#E01616" strokeWidth="2.5" />
          <circle cx="43" cy="27" r="2" fill="#E01616" />
        </>
      )}

      {expression === 'steady' && (
        <>
          <line x1="36" y1="31" x2="46" y2="31" stroke="#000000" strokeWidth="2.8" />
          <line x1="54" y1="31" x2="64" y2="31" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="38" y="35" width="7" height="4" fill="#000000" />
          <rect x="40.5" y="36" width="2" height="2" fill="#FFFFFF" />
          <rect x="56" y="35" width="7" height="4" fill="#FFFFFF" />
          <rect x="58.5" y="36" width="2" height="2" fill="#000000" />
          <line x1="42" y1="53" x2="55" y2="53" stroke="#000000" strokeWidth="2.2" />
          <line x1="50" y1="53" x2="56" y2="53" stroke="#FFFFFF" strokeWidth="1.8" />
        </>
      )}
    </>
  );
}

/** 2. NIRA SAWANT-BELLO — 32, sharp bob clipped back, high collar, signature RED earring/collar slash ("the girl"). 4 expressions. */
function NiraSvg({ expression }: { expression: NiraExpression }) {
  return (
    <>
      {/* Structured jacket shoulders */}
      <path d="M10 100 L18 75 L37 68 L63 68 L82 75 L90 100 Z" fill="#000000" />
      <polyline points="18,75 37,68 42,68" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* High crisp white shirt collar */}
      <polygon points="39,68 50,82 61,68 57,63 43,63" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
      {/* Signature ACCENT RED for Nira ("the girl") */}
      <polygon points="46,72 54,72 51,92 49,92" fill="#E01616" />

      {/* Hair back silhouette: crisp sharp bob */}
      <path d="M26 30 C26 12 40 8 52 8 C66 8 75 18 76 34 L77 63 L66 66 L32 64 L25 56 Z" fill="#000000" />
      <path d="M30 22 C36 12 48 11 56 12" fill="none" stroke="#FFFFFF" strokeWidth="2" />

      {/* Face plane */}
      <path
        d="M35 28 C37 22 44 19 52 19 C61 19 66 25 66 36 L64 50 L57 60 L50 63 L42 60 L36 48 Z"
        fill="#FFFFFF"
        stroke="#000000"
        strokeWidth="2.2"
      />

      {/* Sharp angled side shadow on right */}
      <path d="M56 19 C63 22 66 28 66 36 L64 50 L57 60 L51 63 L55 50 L58 37 Z" fill="#000000" />
      {/* Swept side bang */}
      <path d="M32 24 L54 18 L63 27 L48 25 L35 34 Z" fill="#000000" />
      {/* RED hair clip & earring — subtle iconic girl mark */}
      <rect x="33" y="25" width="7" height="3" fill="#E01616" transform="rotate(-18 36 26)" />
      <circle cx="33" cy="48" r="2.6" fill="#E01616" />

      {/* Crisp nose */}
      <polyline points="48,34 45,45 50,47" fill="none" stroke="#000000" strokeWidth="2" />

      {expression === 'guarded' && (
        <>
          <line x1="38" y1="32" x2="47" y2="33" stroke="#000000" strokeWidth="2.6" />
          <line x1="54" y1="33" x2="62" y2="32" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="39" y="36" width="7" height="2.8" fill="#000000" />
          <rect x="55" y="36" width="6" height="2.4" fill="#FFFFFF" />
          <line x1="43" y1="53" x2="55" y2="53" stroke="#000000" strokeWidth="2.2" />
        </>
      )}

      {expression === 'angry' && (
        <>
          <line x1="37" y1="30" x2="47" y2="34" stroke="#000000" strokeWidth="3" />
          <line x1="53" y1="34" x2="63" y2="30" stroke="#FFFFFF" strokeWidth="2.2" />
          <polygon points="38,36 47,38 39,39" fill="#000000" />
          <polygon points="54,38 62,36 61,39" fill="#FFFFFF" />
          <polygon points="43,51 55,51 54,56 44,56" fill="#000000" />
          <line x1="45" y1="53" x2="53" y2="53" stroke="#FFFFFF" strokeWidth="1.5" />
        </>
      )}

      {expression === 'searching' && (
        <>
          <line x1="38" y1="30" x2="47" y2="31" stroke="#000000" strokeWidth="2.4" />
          <line x1="54" y1="31" x2="62" y2="30" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="39" y="34" width="7" height="4.5" fill="#000000" />
          <rect x="42" y="35" width="2" height="2" fill="#FFFFFF" />
          <rect x="55" y="34" width="6" height="4" fill="#FFFFFF" />
          <rect x="57" y="35" width="2" height="2" fill="#000000" />
          <line x1="44" y1="53" x2="54" y2="52" stroke="#000000" strokeWidth="2" />
        </>
      )}

      {expression === 'soft' && (
        <>
          <path d="M38 32 Q42 29 46 32" fill="none" stroke="#000000" strokeWidth="2.2" />
          <path d="M54 32 Q58 29 62 32" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="40" y="36" width="5" height="3" fill="#000000" />
          <rect x="56" y="36" width="5" height="2.6" fill="#FFFFFF" />
          <path d="M43 52 Q49 57 55 52" fill="none" stroke="#000000" strokeWidth="2.2" />
        </>
      )}
    </>
  );
}

/** 3. CIVIC WARDEN TEO MORE-LI — heavy square jaw, handlebar moustache, low peaked cap. 4 expressions. */
function MoreSvg({ expression }: { expression: MoreExpression }) {
  const capOffset = expression === 'shaken' ? -4 : expression === 'struck' ? 3 : 0;
  return (
    <>
      {/* Heavy broad uniform shoulders */}
      <path d="M2 100 L10 71 L34 65 L66 65 L90 71 L98 100 Z" fill="#000000" />
      <polyline points="10,71 34,65" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Epaulettes */}
      <rect x="14" y="68" width="16" height="5" fill="#FFFFFF" stroke="#000000" strokeWidth="1.5" />
      <rect x="70" y="68" width="16" height="5" fill="#FFFFFF" stroke="#000000" strokeWidth="1.5" />
      {/* Brass button strip */}
      <circle cx="50" cy="79" r="2.2" fill="#FFFFFF" />
      <circle cx="50" cy="89" r="2.2" fill="#FFFFFF" />

      {/* Square head */}
      <path
        d="M29 30 L71 30 L70 55 L58 65 L42 65 L30 55 Z"
        fill="#FFFFFF"
        stroke="#000000"
        strokeWidth="2.5"
      />
      {/* Heavy right shadow */}
      <path d="M56 30 L71 30 L70 55 L58 65 L52 65 L56 50 Z" fill="#000000" />

      {/* Stippled jowl texture */}
      <rect x="31" y="47" width="12" height="10" fill="url(#stipple-more)" />

      {/* Peaked police cap */}
      <g transform={`translate(0, ${capOffset})`}>
        <path d="M18 28 L25 9 L75 9 L82 28 Z" fill="#000000" />
        <rect x="44" y="13" width="12" height="8" fill="#FFFFFF" />
        <line x1="16" y1="29" x2="84" y2="29" stroke="#000000" strokeWidth="5" />
        <line x1="18" y1="26" x2="46" y2="26" stroke="#FFFFFF" strokeWidth="1.8" />
        <polyline points="25,9 75,9" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      </g>

      {/* Handlebar moustache */}
      <path
        d="M34 54 C38 49 46 49 50 51 C54 49 62 49 66 54 C62 56 56 55 50 53 C44 55 38 56 34 54 Z"
        fill="#000000"
      />

      {expression === 'stern' && (
        <>
          {/* Solid eye-bar shadow cast by cap */}
          <rect x="30" y="30" width="40" height="9" fill="#000000" />
          <line x1="36" y1="36" x2="44" y2="36" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="56" y1="36" x2="64" y2="36" stroke="#FFFFFF" strokeWidth="1.6" />
          <line x1="43" y1="59" x2="57" y2="59" stroke="#000000" strokeWidth="2.5" />
        </>
      )}

      {expression === 'suspicious' && (
        <>
          <line x1="35" y1="34" x2="46" y2="36" stroke="#000000" strokeWidth="3" />
          <polyline points="54,34 64,31" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          <rect x="37" y="38" width="8" height="2.8" fill="#000000" />
          <rect x="57" y="37" width="6" height="2.8" fill="#FFFFFF" />
          <line x1="44" y1="59" x2="55" y2="57" stroke="#000000" strokeWidth="2.2" />
        </>
      )}

      {expression === 'shaken' && (
        <>
          <line x1="36" y1="32" x2="45" y2="30" stroke="#000000" strokeWidth="2.5" />
          <line x1="55" y1="30" x2="64" y2="32" stroke="#FFFFFF" strokeWidth="2" />
          {/* Wide exposed eyes */}
          <rect x="36" y="35" width="9" height="6" fill="#000000" />
          <rect x="39" y="37" width="3" height="3" fill="#FFFFFF" />
          <rect x="55" y="35" width="8" height="6" fill="#FFFFFF" />
          <rect x="58" y="37" width="3" height="3" fill="#000000" />
          {/* Sweat bead */}
          <path d="M32 39 L30 45 L34 45 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
          <ellipse cx="50" cy="59" rx="5" ry="3.2" fill="#000000" />
        </>
      )}

      {expression === 'struck' && (
        <>
          <polyline points="35,34 44,39 36,41" fill="none" stroke="#000000" strokeWidth="2.8" />
          <polyline points="64,34 55,39 63,41" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
          {/* White comic impact spikes */}
          <line x1="16" y1="44" x2="27" y2="48" stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="19" y1="58" x2="28" y2="54" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="43" y="56" width="13" height="5" fill="#000000" />
          {/* ACCENT RED: blood speck at split lip */}
          <circle cx="42" cy="58" r="2.8" fill="#E01616" />
          <line x1="42" y1="58" x2="40" y2="65" stroke="#E01616" strokeWidth="2" />
        </>
      )}
    </>
  );
}

/** 4. CIVIC WARDEN AMARA JADHAV-ROSSI — leaner junior officer, oversized cap, thin neck, alert ears. 4 expressions. */
function JadhavSvg({ expression }: { expression: JadhavExpression }) {
  return (
    <>
      <path d="M14 100 L22 76 L39 70 L61 70 L78 76 L86 100 Z" fill="#000000" />
      <polyline points="22,76 39,70" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      <rect x="45" y="61" width="10" height="12" fill="#000000" />
      <line x1="45" y1="62" x2="45" y2="71" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* Big ears */}
      <circle cx="33" cy="43" r="4.5" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
      <circle cx="67" cy="43" r="4.5" fill="#000000" stroke="#FFFFFF" strokeWidth="1.2" />

      {/* Narrow oval head */}
      <path
        d="M35 28 L65 28 L64 51 L56 61 L50 64 L44 61 L36 51 Z"
        fill="#FFFFFF"
        stroke="#000000"
        strokeWidth="2.4"
      />
      <path d="M54 28 L65 28 L64 51 L56 61 L51 64 L54 48 Z" fill="#000000" />

      {/* Slightly oversized peaked cap */}
      <path d="M22 27 L27 11 L73 11 L78 27 Z" fill="#000000" />
      <rect x="45" y="14" width="10" height="6" fill="#FFFFFF" />
      <line x1="20" y1="28" x2="80" y2="28" stroke="#000000" strokeWidth="4.5" />
      <line x1="24" y1="25" x2="48" y2="25" stroke="#FFFFFF" strokeWidth="1.5" />

      <polyline points="49,36 47,46 51,47" fill="none" stroke="#000000" strokeWidth="1.8" />

      {expression === 'tense' && (
        <>
          <line x1="39" y1="33" x2="47" y2="34" stroke="#000000" strokeWidth="2.4" />
          <line x1="55" y1="34" x2="62" y2="33" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="40" y="37" width="6" height="4" fill="#000000" />
          <rect x="43" y="38" width="2" height="2" fill="#FFFFFF" />
          <rect x="56" y="37" width="6" height="4" fill="#FFFFFF" />
          <rect x="58" y="38" width="2" height="2" fill="#000000" />
          <line x1="44" y1="54" x2="55" y2="54" stroke="#000000" strokeWidth="2.2" />
        </>
      )}

      {expression === 'nervous' && (
        <>
          <polyline points="38,34 43,30 47,33" fill="none" stroke="#000000" strokeWidth="2.2" />
          <polyline points="54,33 58,30 63,34" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="40" y="37" width="6" height="5" fill="#000000" />
          <rect x="40" y="38" width="2" height="2" fill="#FFFFFF" />
          <rect x="56" y="37" width="6" height="5" fill="#FFFFFF" />
          <rect x="56" y="38" width="2" height="2" fill="#000000" />
          {/* Stippled sweat drop */}
          <path d="M36 33 L34 39 L38 39 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
          <path d="M43 56 Q50 53 56 56" fill="none" stroke="#000000" strokeWidth="2" />
        </>
      )}

      {expression === 'shaken' && (
        <>
          <line x1="38" y1="30" x2="46" y2="29" stroke="#000000" strokeWidth="2.2" />
          <line x1="55" y1="29" x2="63" y2="30" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="43" cy="39" r="3.6" fill="#000000" />
          <circle cx="43" cy="39" r="1.4" fill="#FFFFFF" />
          <circle cx="58" cy="39" r="3.4" fill="#FFFFFF" />
          <circle cx="58" cy="39" r="1.3" fill="#000000" />
          <rect x="45" y="53" width="10" height="5" rx="2" fill="#000000" />
        </>
      )}

      {expression === 'resigned' && (
        <>
          <line x1="39" y1="35" x2="47" y2="36" stroke="#000000" strokeWidth="2" />
          <line x1="55" y1="36" x2="62" y2="35" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M40 39 Q43 41 46 39" fill="none" stroke="#000000" strokeWidth="2" />
          <path d="M56 39 Q59 41 62 39" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <line x1="44" y1="55" x2="55" y2="56" stroke="#000000" strokeWidth="2" />
        </>
      )}
    </>
  );
}

/** 5. BISCUIT — filthy talking stray dog born from a child's lie. 4 expressions. */
function BiscuitSvg({ expression }: { expression: BiscuitExpression }) {
  return (
    <>
      {/* Scruffy chest silhouette */}
      <path d="M18 100 L24 68 L76 68 L82 100 Z" fill="#000000" />
      <polygon points="36,68 50,92 64,68" fill="#FFFFFF" />
      {/* Pointed crooked stray ears */}
      <polygon points="22,42 16,14 40,28" fill="#000000" stroke="#FFFFFF" strokeWidth="2" />
      <polygon points="78,42 84,14 60,28" fill="#000000" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Head */}
      <path d="M26 36 C32 22 68 22 74 36 L76 60 L62 72 L38 72 L24 60 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
      {/* Patch over right eye (filthy stray look) */}
      <ellipse cx="62" cy="43" rx="13" ry="14" fill="#000000" />
      {/* Snout & black nose */}
      <polygon points="38,54 62,54 58,68 42,68" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
      <polygon points="44,54 56,54 50,62" fill="#000000" />
      {/* Tiny ACCENT RED frayed thread collar (born from a child's lie!) */}
      <rect x="30" y="72" width="40" height="5" fill="#E01616" />

      {expression === 'alert' && (
        <>
          <circle cx="38" cy="42" r="4" fill="#000000" />
          <circle cx="39" cy="41" r="1.4" fill="#FFFFFF" />
          <circle cx="62" cy="42" r="4" fill="#FFFFFF" />
          <circle cx="63" cy="41" r="1.6" fill="#000000" />
          <line x1="44" y1="65" x2="56" y2="65" stroke="#000000" strokeWidth="2" />
        </>
      )}
      {expression === 'smug' && (
        <>
          <rect x="33" y="40" width="10" height="3.5" fill="#000000" />
          <rect x="57" y="40" width="10" height="3" fill="#FFFFFF" />
          <polyline points="43,65 53,65 58,61" fill="none" stroke="#000000" strokeWidth="2.2" />
        </>
      )}
      {expression === 'barking' && (
        <>
          <polyline points="32,37 43,41" stroke="#000000" strokeWidth="3" />
          <polyline points="68,37 57,41" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="38" cy="43" r="3" fill="#000000" />
          <circle cx="62" cy="43" r="3" fill="#FFFFFF" />
          <rect x="42" y="61" width="16" height="9" fill="#000000" />
          <polygon points="44,61 48,65 52,61 56,65" fill="#FFFFFF" />
          <line x1="80" y1="54" x2="94" y2="48" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="80" y1="64" x2="94" y2="68" stroke="#FFFFFF" strokeWidth="2" />
        </>
      )}
      {expression === 'sad' && (
        <>
          <line x1="33" y1="43" x2="43" y2="39" stroke="#000000" strokeWidth="2.5" />
          <line x1="57" y1="39" x2="67" y2="43" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="39" cy="44" r="3" fill="#000000" />
          <circle cx="61" cy="44" r="3" fill="#FFFFFF" />
          <path d="M44 67 Q50 63 56 67" fill="none" stroke="#000000" strokeWidth="2" />
        </>
      )}
    </>
  );
}

/** 6. THE BETTER MILO — rested, combed, buttoned collar, showroom clean double. 4 expressions. */
function BetterMiloSvg({ expression }: { expression: BetterMiloExpression }) {
  return (
    <>
      <path d="M10 100 L18 73 L38 66 L62 66 L82 73 L90 100 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
      <polygon points="44,66 56,66 50,94" fill="#000000" />
      {/* Neat parted hair — opposite of Milo's mess */}
      <path d="M30 28 C30 14 40 10 52 10 C64 10 70 18 70 30 L68 48 L59 61 L50 64 L41 61 L32 48 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
      <path d="M29 28 C29 14 42 8 60 11 L71 21 L70 30 L62 20 L40 20 L31 32 Z" fill="#000000" />
      {/* Showroom shadow edge — eerily thin line */}
      <path d="M58 18 L70 30 L68 48 L59 61 L54 62 L62 46 L63 32 Z" fill="#000000" />
      <polyline points="49,33 47,45 51,46" fill="none" stroke="#000000" strokeWidth="1.8" />

      {expression === 'composed' && (
        <>
          <line x1="36" y1="31" x2="46" y2="31" stroke="#000000" strokeWidth="2.2" />
          <line x1="54" y1="31" x2="64" y2="31" stroke="#000000" strokeWidth="2.2" />
          <rect x="38" y="35" width="6" height="4" fill="#000000" />
          <rect x="55" y="35" width="6" height="4" fill="#000000" />
          <path d="M41 52 Q50 57 59 52" fill="none" stroke="#000000" strokeWidth="2.2" />
        </>
      )}
      {expression === 'smug' && (
        <>
          <line x1="36" y1="30" x2="46" y2="32" stroke="#000000" strokeWidth="2.4" />
          <line x1="54" y1="32" x2="64" y2="29" stroke="#000000" strokeWidth="2.4" />
          <rect x="38" y="36" width="6" height="2.8" fill="#000000" />
          <rect x="55" y="36" width="6" height="2.8" fill="#000000" />
          <path d="M40 52 Q50 59 60 50" fill="none" stroke="#000000" strokeWidth="2.5" />
        </>
      )}
      {expression === 'shaken' && (
        <>
          <line x1="36" y1="29" x2="45" y2="27" stroke="#000000" strokeWidth="2.2" />
          <line x1="55" y1="27" x2="64" y2="29" stroke="#000000" strokeWidth="2.2" />
          <circle cx="41" cy="37" r="3.5" fill="#000000" />
          <circle cx="41" cy="37" r="1.3" fill="#FFFFFF" />
          <circle cx="57" cy="37" r="3.5" fill="#000000" />
          <circle cx="57" cy="37" r="1.3" fill="#FFFFFF" />
          <line x1="42" y1="54" x2="58" y2="54" stroke="#000000" strokeWidth="2.2" />
        </>
      )}
      {expression === 'cracked' && (
        <>
          {/* ACCENT RED hairline fracture revealing the lie peeling off */}
          <polyline points="46,16 52,32 45,46 54,62" fill="none" stroke="#E01616" strokeWidth="3" />
          <rect x="38" y="35" width="6" height="4" fill="#000000" />
          <rect x="55" y="37" width="6" height="4" fill="#000000" />
          <rect x="42" y="51" width="14" height="6" fill="#000000" />
        </>
      )}
    </>
  );
}
