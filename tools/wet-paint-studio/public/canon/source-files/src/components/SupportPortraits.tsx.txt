import type { SupportExpression } from './Portraits';

/** Shared eye/mouth stroke helper for crisp 1-bit supporting cast portraits. */
export function SupportFaceMarks({ expression }: { expression: SupportExpression }) {
  if (expression === 'shaken') {
    return (
      <>
        <circle cx="42" cy="37" r="3.4" fill="#000000" />
        <circle cx="42" cy="37" r="1.3" fill="#FFFFFF" />
        <circle cx="58" cy="37" r="3.4" fill="#FFFFFF" />
        <circle cx="58" cy="37" r="1.3" fill="#000000" />
        <rect x="45" y="53" width="10" height="4.5" fill="#000000" />
      </>
    );
  }
  if (expression === 'soft') {
    return (
      <>
        <rect x="39" y="36" width="6" height="3" fill="#000000" />
        <rect x="56" y="36" width="6" height="2.8" fill="#FFFFFF" />
        <path d="M43 52 Q50 57 57 52" fill="none" stroke="#000000" strokeWidth="2.2" />
      </>
    );
  }
  if (expression === 'steady') {
    return (
      <>
        <rect x="38" y="35" width="7" height="3.5" fill="#000000" />
        <rect x="55" y="35" width="7" height="3.5" fill="#FFFFFF" />
        <line x1="43" y1="53" x2="57" y2="53" stroke="#000000" strokeWidth="2.4" />
      </>
    );
  }
  return (
    <>
      <line x1="37" y1="32" x2="46" y2="33" stroke="#000000" strokeWidth="2.5" />
      <line x1="54" y1="33" x2="63" y2="32" stroke="#FFFFFF" strokeWidth="2" />
      <rect x="39" y="36" width="6" height="2.8" fill="#000000" />
      <rect x="56" y="36" width="6" height="2.6" fill="#FFFFFF" />
      <line x1="43" y1="54" x2="55" y2="53" stroke="#000000" strokeWidth="2.2" />
    </>
  );
}

/** 7. KABIR SAWANT — thin, sharp, twelve years off the Register. */
export function KabirSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M14 100 L22 73 L78 73 L86 100 Z" fill="#000000" />
      <polygon points="41,72 50,90 59,72" fill="#FFFFFF" />
      <path d="M33 27 C33 17 42 13 50 13 C59 13 67 19 67 29 L65 49 L56 62 L50 65 L44 62 L35 49 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.4" />
      <path d="M52 13 C61 15 67 22 67 29 L65 49 L56 62 L50 65 L52 46 Z" fill="#000000" />
      <path d="M30 28 L34 12 L48 8 L64 11 L70 25 L62 21 L44 21 L34 27 Z" fill="#000000" />
      <polyline points="49,36 46,46 50,47" fill="none" stroke="#000000" strokeWidth="2" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}

/** 8. MR. PILLAI — round spectacles, crisp white shirt, exact-change composure. */
export function PillaiSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M10 100 L18 71 L82 71 L90 100 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
      <polygon points="45,71 55,71 50,94" fill="#000000" />
      <path d="M31 28 C31 15 41 11 50 11 C60 11 69 16 69 29 L67 51 L58 63 L42 63 L33 51 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.4" />
      <path d="M54 12 C63 14 69 21 69 29 L67 51 L58 63 L52 63 L55 44 Z" fill="#000000" />
      {/* Thin hairline rim & neat spectacles */}
      <path d="M31 27 C34 15 47 12 66 19 L68 25 L54 20 L38 22 Z" fill="#000000" />
      <circle cx="42" cy="37" r="6" fill="none" stroke="#000000" strokeWidth="2" />
      <circle cx="58" cy="37" r="6" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      <line x1="48" y1="37" x2="52" y2="37" stroke="#000000" strokeWidth="2" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}

/** 9. LATCH — quick drain-runner, high scarf, sharp sideways cap. */
export function LatchSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M12 100 L20 73 L80 73 L88 100 Z" fill="#000000" />
      <rect x="28" y="65" width="44" height="12" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
      <path d="M33 30 L67 30 L64 53 L56 63 L44 63 L36 53 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.4" />
      <path d="M53 30 L67 30 L64 53 L56 63 L51 63 L54 46 Z" fill="#000000" />
      <path d="M26 28 L34 14 L68 16 L76 28 Z" fill="#000000" />
      <line x1="20" y1="28" x2="78" y2="26" stroke="#FFFFFF" strokeWidth="2.2" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}

/** 10. ASHA GAWDE — tied-back hair, pump-house grit, resolute brow. */
export function AshaSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M10 100 L18 72 L82 72 L90 100 Z" fill="#000000" />
      <polygon points="38,72 50,86 62,72" fill="#FFFFFF" />
      <circle cx="71" cy="30" r="10" fill="#000000" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M31 28 C31 15 41 11 51 11 C61 11 69 17 69 29 L67 51 L57 62 L43 62 L33 51 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.4" />
      <path d="M54 12 C62 15 69 22 69 29 L67 51 L57 62 L52 62 L55 46 Z" fill="#000000" />
      <path d="M31 28 C31 14 48 9 67 20 L65 28 L46 21 L34 30 Z" fill="#000000" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}

/** 11. DR. ANU — crisp white coat, short neat hair, calm eye. */
export function AnuSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M8 100 L16 70 L84 70 L92 100 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
      <polygon points="44,70 56,70 50,94" fill="#000000" />
      {/* Stethoscope curve */}
      <path d="M34 72 C34 86 66 86 66 72" fill="none" stroke="#000000" strokeWidth="2.6" />
      <path d="M32 28 C32 14 42 10 51 10 C61 10 68 17 68 29 L66 51 L56 62 L44 62 L34 51 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.4" />
      <path d="M55 11 C63 14 68 22 68 29 L66 51 L56 62 L52 62 L55 44 Z" fill="#000000" />
      <path d="M30 30 C30 12 45 7 66 16 L69 26 L52 19 L34 26 Z" fill="#000000" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}

/** 12. ZOYA — swept rooftop curls, heavy dark jacket, cigarette-smoke poise. */
export function ZoyaSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M10 100 L18 72 L82 72 L90 100 Z" fill="#000000" />
      <polygon points="40,72 50,86 60,72" fill="#FFFFFF" />
      <path d="M22 36 C20 12 40 6 54 8 C72 10 80 26 76 58 L64 60 L30 58 Z" fill="#000000" />
      <path d="M34 28 C36 20 44 17 52 17 C60 17 66 23 66 34 L63 50 L56 60 L44 60 L37 50 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.2" />
      <path d="M56 19 C63 22 66 27 66 34 L63 50 L56 60 L51 60 L56 44 Z" fill="#000000" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}

/** 13. REGISTRAR PRAKASH SABLE — immaculate collar, slicked hair, red fountain seal. */
export function SableSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M6 100 L14 69 L86 69 L94 100 Z" fill="#000000" />
      <polygon points="39,69 50,88 61,69" fill="#FFFFFF" />
      {/* Small red registrar pin */}
      <circle cx="31" cy="82" r="3" fill="#E01616" />
      <path d="M31 28 C31 15 41 11 50 11 C60 11 69 17 69 29 L67 51 L58 63 L42 63 L33 51 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
      <path d="M53 11 C63 14 69 22 69 29 L67 51 L58 63 L52 63 L55 42 Z" fill="#000000" />
      {/* Slicked-back severe hair */}
      <path d="M29 27 L33 11 L67 11 L71 27 L62 19 L38 19 Z" fill="#000000" />
      <line x1="34" y1="15" x2="62" y2="15" stroke="#FFFFFF" strokeWidth="1.5" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}

/** 14. THE LODGER — eerie poised silhouette with twin exact-change dots. */
export function LodgerSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M10 100 L20 69 L80 69 L90 100 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2" />
      <polygon points="44,69 56,69 50,90" fill="#FFFFFF" />
      <ellipse cx="50" cy="39" rx="19" ry="25" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Exact-change coin eyes */}
      <circle cx="42" cy="36" r="4" fill="#FFFFFF" />
      <circle cx="58" cy="36" r="4" fill="#FFFFFF" />
      {expression === 'shaken' ? (
        <line x1="44" y1="53" x2="56" y2="53" stroke="#E01616" strokeWidth="2.2" />
      ) : (
        <line x1="45" y1="53" x2="55" y2="53" stroke="#FFFFFF" strokeWidth="2" />
      )}
    </>
  );
}

/** 15. INSPECTOR KALE — tired station officer, buttoned collar, neat badge wedge, stiff brow. */
export function KaleSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M8 100 L16 70 L84 70 L92 100 Z" fill="#000000" />
      <rect x="20" y="69" width="14" height="5" fill="#FFFFFF" stroke="#000000" strokeWidth="1.5" />
      <rect x="66" y="69" width="14" height="5" fill="#FFFFFF" stroke="#000000" strokeWidth="1.5" />
      <polygon points="44,70 56,70 50,87" fill="#FFFFFF" />
      <path d="M31 29 C31 16 41 12 50 12 C60 12 69 18 69 30 L67 52 L58 63 L42 63 L33 52 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.4" />
      <path d="M54 13 C63 15 69 22 69 30 L67 52 L58 63 L52 63 L55 45 Z" fill="#000000" />
      {/* Short regulation cap & flat rim */}
      <path d="M22 27 L27 11 L73 11 L78 27 Z" fill="#000000" />
      <line x1="20" y1="28" x2="80" y2="28" stroke="#000000" strokeWidth="4.5" />
      <rect x="46" y="15" width="8" height="6" fill="#FFFFFF" />
      <line x1="24" y1="25" x2="48" y2="25" stroke="#FFFFFF" strokeWidth="1.5" />
      <polyline points="49,36 47,46 51,47" fill="none" stroke="#000000" strokeWidth="1.9" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}

/** 16. AUNTY PHILO — iron-grey bun, shawl over bar apron, sharp watchful eyes. */
export function PhiloSvg({ expression }: { expression: SupportExpression }) {
  return (
    <>
      <path d="M6 100 L14 70 L86 70 L94 100 Z" fill="#000000" />
      {/* Draped white shawl edge */}
      <path d="M18 71 Q50 88 82 71 L86 80 Q50 96 14 80 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="1.8" />
      {/* Hair bun high behind crown */}
      <circle cx="50" cy="11" r="9" fill="#000000" stroke="#FFFFFF" strokeWidth="1.6" />
      <path d="M31 30 C31 17 41 13 50 13 C60 13 69 18 69 30 L67 52 L57 63 L43 63 L33 52 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2.4" />
      <path d="M55 14 C63 16 69 22 69 30 L67 52 L57 63 L52 63 L55 44 Z" fill="#000000" />
      {/* Parted dark hair streaked white */}
      <path d="M30 30 C30 16 42 12 50 12 C59 12 70 17 70 30 L63 23 L50 20 L37 23 Z" fill="#000000" />
      <line x1="36" y1="18" x2="45" y2="16" stroke="#FFFFFF" strokeWidth="1.6" />
      <line x1="55" y1="16" x2="64" y2="18" stroke="#FFFFFF" strokeWidth="1.4" />
      {/* Small gold/white earring dots */}
      <circle cx="32" cy="49" r="2.2" fill="#FFFFFF" stroke="#000000" strokeWidth="1.3" />
      <SupportFaceMarks expression={expression} />
    </>
  );
}


