import type { ClueInsetKind } from '../game/sceneProfiles';

/** Small code-drawn close-up inset panel matching each chapter's clues & atmosphere. */
export function ClueInsetPanel({
  kind,
  label,
}: {
  kind: ClueInsetKind;
  label: string;
}) {
  return (
    <div className="border-2 border-[#FFFFFF] bg-[#000000] overflow-hidden" role="img" aria-label={label}>
      <svg viewBox="0 0 220 96" className="block h-20 w-full" xmlns="http://www.w3.org/2000/svg">
        <rect width="220" height="96" fill="#000000" />
        {/* Slanted crisp light bar */}
        <polygon points="0,0 130,0 84,96 0,96" fill="#FFFFFF" />
        {kind === 'nails' && (
          <>
            <path d="M58 96 L64 42 C66 26 88 26 90 42 L94 96 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M98 96 L104 34 C106 18 128 18 130 34 L134 96 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <rect x="69" y="29" width="16" height="8" rx="2" fill="#E01616" />
            <rect x="109" y="21" width="16" height="8" rx="2" fill="#E01616" />
          </>
        )}
        {kind === 'receipt' && (
          <>
            <polygon points="62,14 156,6 168,84 74,92" fill="#FFFFFF" stroke="#000000" strokeWidth="3.5" />
            <line x1="82" y1="30" x2="144" y2="24" stroke="#000000" strokeWidth="3" />
            <line x1="84" y1="44" x2="136" y2="39" stroke="#000000" strokeWidth="2.5" />
            <line x1="86" y1="60" x2="148" y2="54" stroke="#E01616" strokeWidth="3.5" />
          </>
        )}
        {kind === 'mud' && (
          <>
            <path d="M36 74 L74 44 L118 44 L144 62 L182 68 L182 82 L36 82 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="52" y="72" width="114" height="10" fill="#FFFFFF" />
            <line x1="62" y1="77" x2="156" y2="77" stroke="#000000" strokeWidth="2" strokeDasharray="6 4" />
          </>
        )}
        {kind === 'stamp' && (
          <>
            <rect x="44" y="14" width="132" height="68" fill="#FFFFFF" stroke="#000000" strokeWidth="3.5" />
            <line x1="58" y1="32" x2="122" y2="32" stroke="#000000" strokeWidth="3" />
            <line x1="58" y1="48" x2="112" y2="48" stroke="#000000" strokeWidth="2.5" />
            <circle cx="144" cy="48" r="18" fill="none" stroke="#E01616" strokeWidth="4" />
            <line x1="130" y1="48" x2="158" y2="48" stroke="#E01616" strokeWidth="3" />
          </>
        )}
        {kind === 'ticket' && (
          <>
            <rect x="42" y="24" width="136" height="48" fill="#FFFFFF" stroke="#000000" strokeWidth="3.5" />
            <circle cx="42" cy="48" r="8" fill="#000000" />
            <circle cx="178" cy="48" r="8" fill="#000000" />
            <text x="110" y="54" textAnchor="middle" fill="#000000" fontFamily="ui-monospace, monospace" fontSize="16" fontWeight="900">8:10 LOCAL</text>
            <line x1="62" y1="62" x2="158" y2="62" stroke="#E01616" strokeWidth="3" />
          </>
        )}
        {kind === 'camera' && (
          <>
            <rect x="52" y="26" width="116" height="52" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="110" cy="52" r="20" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
            <circle cx="110" cy="52" r="8" fill="#000000" />
            <rect x="138" y="18" width="22" height="10" fill="#FFFFFF" />
          </>
        )}
        {kind === 'coffee' && (
          <>
            <rect x="56" y="34" width="38" height="44" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <rect x="124" y="34" width="38" height="44" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="68" y1="24" x2="72" y2="12" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="82" y1="24" x2="86" y2="12" stroke="#FFFFFF" strokeWidth="2.5" />
          </>
        )}
        {kind === 'collar' && (
          <>
            <polygon points="48,18 110,64 172,18 158,86 62,86" fill="#FFFFFF" stroke="#000000" strokeWidth="3.5" />
            <line x1="110" y1="24" x2="110" y2="86" stroke="#E01616" strokeWidth="4" />
          </>
        )}
        {kind === 'gate_key' && (
          <>
            <circle cx="72" cy="48" r="18" fill="none" stroke="#FFFFFF" strokeWidth="5" />
            <line x1="90" y1="48" x2="176" y2="48" stroke="#FFFFFF" strokeWidth="6" />
            <line x1="152" y1="48" x2="152" y2="68" stroke="#FFFFFF" strokeWidth="5" />
            <line x1="168" y1="48" x2="168" y2="64" stroke="#E01616" strokeWidth="5" />
          </>
        )}
        {kind === 'mural_tear' && (
          <>
            <rect x="34" y="14" width="152" height="68" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <polygon points="34,14 128,14 96,82 34,82" fill="#000000" />
            <polyline points="128,14 106,42 122,56 96,82" fill="none" stroke="#E01616" strokeWidth="5" />
          </>
        )}
        {kind === 'bell_clapper' && (
          <>
            <path d="M62 72 L78 24 Q110 8 142 24 L158 72 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="110" cy="78" r="10" fill="#E01616" />
          </>
        )}
        {kind === 'line30' && (
          <>
            <rect x="34" y="14" width="152" height="68" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <line x1="50" y1="30" x2="168" y2="30" stroke="#000000" strokeWidth="3" />
            <line x1="50" y1="46" x2="168" y2="46" stroke="#000000" strokeWidth="3" />
            <text x="50" y="70" fill="#E01616" fontFamily="ui-monospace, monospace" fontSize="14" fontWeight="900">30. ______</text>
          </>
        )}
        {kind === 'dry_boot' && (
          <>
            <path d="M44 74 L68 24 L94 24 L94 56 L170 62 L170 76 L44 76 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="186" cy="72" r="5" fill="#FFFFFF" />
          </>
        )}
        {kind === 'bay_water' && (
          <>
            <line x1="0" y1="44" x2="220" y2="44" stroke="#FFFFFF" strokeWidth="3" />
            <g className="wp-tide-ripple" stroke="#FFFFFF" strokeWidth="2">
              <line x1="20" y1="60" x2="96" y2="60" />
              <line x1="120" y1="74" x2="196" y2="74" />
            </g>
            <circle cx="156" cy="24" r="10" fill="#FFFFFF" />
          </>
        )}
        <rect x="0" y="0" width="220" height="96" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    </div>
  );
}
