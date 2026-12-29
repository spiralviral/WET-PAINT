import type { BiscuitExpression, BetterMiloExpression } from './Portraits';

export function BiscuitSvg({ expression }: { expression: BiscuitExpression }) {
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
export function BetterMiloSvg({ expression }: { expression: BetterMiloExpression }) {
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

