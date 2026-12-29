import type { ArtId } from '../types/game';

/**
 * Bespoke 1-bit animated SVG comic scenes for Chapters 2–5 and all 5 Endings.
 * Pure #000000 ink, #FFFFFF rim light, and #E01616 strictly for blood/magic/Nira/lies.
 */
export function ChapterSceneSvg({ art }: { art: ArtId }) {
  switch (art as string) {
    case 'ch2_station':
      return (
        <>
          {/* Platform canopy & slanted pillars */}
          <polygon points="0,0 640,0 640,78 0,108" fill="#000000" />
          <line x1="0" y1="108" x2="640" y2="78" stroke="#FFFFFF" strokeWidth="3" />
          {/* Moving 8:10 local train silhouette */}
          <g className="wp-train-pass">
            <rect x="-80" y="132" width="740" height="128" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
            {[0, 90, 180, 270, 360, 450, 540].map((ox) => (
              <rect key={ox} x={ox - 40} y="156" width="62" height="52" fill="#FFFFFF" />
            ))}
            <line x1="-80" y1="226" x2="660" y2="226" stroke="#E01616" strokeWidth="3" />
          </g>
          {/* Platform deck & stiff smiling silhouette */}
          <rect x="0" y="274" width="640" height="110" fill="#000000" />
          <line x1="0" y1="274" x2="640" y2="274" stroke="#FFFFFF" strokeWidth="4" />
          <g className="wp-breathe">
            <circle cx="420" cy="196" r="18" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M394 274 L402 218 L438 218 L446 274 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          {/* Brass camera flash star */}
          <polygon points="150,210 162,188 174,210 198,216 174,224 162,248 150,224 126,216" fill="#FFFFFF" />
          <text x="58" y="64" fill="#FFFFFF" fontFamily="ui-monospace, monospace" fontWeight="900" fontSize="22">8:10 LOCAL</text>
        </>
      );

    case 'ch2_pillai':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Stairwell arch */}
          <path d="M84 384 L84 82 Q320 -10 556 82 L556 384 Z" fill="url(#wp-stipple-ink)" stroke="#FFFFFF" strokeWidth="4" />
          {/* Exact change coins on tabletop */}
          <rect x="130" y="276" width="380" height="24" fill="#FFFFFF" />
          <circle cx="240" cy="264" r="10" fill="#FFFFFF" />
          <circle cx="272" cy="264" r="10" fill="#FFFFFF" />
          <circle cx="304" cy="264" r="10" fill="#FFFFFF" />
          <circle cx="336" cy="264" r="10" fill="#FFFFFF" />
          {/* Silhouetted Pillai, Latch, and Biscuit */}
          <circle cx="280" cy="176" r="22" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M242 276 L256 202 L304 202 L318 276 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="448" cy="238" r="14" fill="#000000" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M430 276 L436 252 L464 252 L470 276 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="436" y="254" width="24" height="4" fill="#E01616" />
        </>
      );

    case 'ch2_orchard':
      return (
        <>
          <rect x="0" y="268" width="640" height="116" fill="#000000" />
          {/* Flooded orchard water shimmer */}
          <g className="wp-tide-ripple" stroke="#FFFFFF" strokeWidth="2">
            <line x1="20" y1="292" x2="220" y2="292" />
            <line x1="290" y1="316" x2="540" y2="316" />
            <line x1="80" y1="344" x2="360" y2="344" />
          </g>
          {/* Bent mango trunks */}
          <path d="M120 274 Q142 180 100 94 L126 88 Q166 174 148 274 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M460 274 Q438 176 490 86 L516 96 Q470 182 486 274 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Chalk high-water line */}
          <line x1="0" y1="228" x2="640" y2="228" stroke="#E01616" strokeWidth="4" strokeDasharray="14 8" />
        </>
      );

    case 'ch2_drains':
      return (
        <>
          {/* Brick culvert arch */}
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          <path d="M48 384 L48 164 Q320 -16 592 164 L592 384 Z" fill="url(#wp-stipple-ink)" stroke="#FFFFFF" strokeWidth="4" />
          {/* Iron sluice bars */}
          {[180, 240, 300, 360, 420, 480].map((x) => (
            <line key={x} x1={x} y1="74" x2={x} y2="300" stroke="#000000" strokeWidth="10" />
          ))}
          {/* Rising water band */}
          <g className="wp-tide-ripple">
            <rect x="-12" y="256" width="664" height="128" fill="#000000" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="40" y1="288" x2="600" y2="288" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="90" y1="322" x2="560" y2="322" stroke="#FFFFFF" strokeWidth="2" />
          </g>
          {/* Brant's lantern glow */}
          <circle cx="320" cy="176" r="24" fill="#FFFFFF" />
          <circle cx="320" cy="176" r="6" fill="#E01616" />
        </>
      );

    case 'ch2_refuge':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Cistern arches & single hanging bulb */}
          <line x1="320" y1="0" x2="320" y2="96" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="320" cy="108" r="14" fill="#FFFFFF" />
          {/* Twenty-nine gathered silhouettes */}
          <g className="wp-breathe" fill="#000000" stroke="#FFFFFF" strokeWidth="2">
            <circle cx="170" cy="240" r="18" />
            <path d="M142 384 L152 262 L188 262 L198 384 Z" />
            <circle cx="320" cy="226" r="20" />
            <path d="M290 384 L300 250 L340 250 L350 384 Z" />
            <circle cx="470" cy="242" r="18" />
            <path d="M442 384 L452 264 L488 264 L498 384 Z" />
          </g>
          {/* Dry pump crank */}
          <rect x="64" y="218" width="24" height="166" fill="#FFFFFF" />
        </>
      );

    case 'ch3_breakfast':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Bright rain-streaked window */}
          <rect x="36" y="28" width="248" height="220" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
          <line x1="160" y1="28" x2="160" y2="248" stroke="#000000" strokeWidth="4" />
          <line x1="36" y1="138" x2="284" y2="138" stroke="#000000" strokeWidth="4" />
          {/* Breakfast table, two cups, Better Milo silhouette */}
          <rect x="120" y="268" width="460" height="24" fill="#FFFFFF" />
          <rect x="240" y="232" width="28" height="36" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
          <rect x="360" y="232" width="28" height="36" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
          <circle cx="480" cy="146" r="24" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M442 268 L454 176 L506 176 L518 268 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
          <circle cx="310" cy="248" r="7" fill="#E01616" />
        </>
      );

    case 'ch3_clinic':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Sterile flickering fluorescent tube */}
          <rect x="148" y="28" width="344" height="16" fill="#FFFFFF" className="wp-flicker" />
          {/* Grid tile wall */}
          <g stroke="#FFFFFF" strokeWidth="1.5" opacity="0.55">
            {[96, 176, 256, 336].map((y) => (
              <line key={y} x1="0" y1={y} x2="640" y2={y} />
            ))}
            {[128, 256, 384, 512].map((x) => (
              <line key={x} x1={x} y1="68" x2={x} y2="384" />
            ))}
          </g>
          {/* Bench & calm water glass */}
          <rect x="96" y="264" width="448" height="28" fill="#FFFFFF" />
          <rect x="316" y="218" width="26" height="46" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
          <line x1="168" y1="158" x2="212" y2="158" stroke="#E01616" strokeWidth="8" />
          <line x1="190" y1="136" x2="190" y2="180" stroke="#E01616" strokeWidth="8" />
        </>
      );

    case 'ch3_cinema':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Closed cinema screen & speaker stacks */}
          <rect x="110" y="48" width="420" height="180" fill="#FFFFFF" className="wp-flicker" />
          <rect x="34" y="138" width="64" height="246" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="542" y="138" width="64" height="246" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
          {/* Silhouetted dancing/standing crowd */}
          <g fill="#000000" stroke="#FFFFFF" strokeWidth="2">
            <circle cx="240" cy="238" r="18" />
            <path d="M214 384 L224 258 L256 258 L266 384 Z" />
            <circle cx="384" cy="232" r="18" />
            <path d="M358 384 L368 254 L400 254 L410 384 Z" />
          </g>
          <circle cx="320" cy="240" r="8" fill="#E01616" />
        </>
      );

    case 'ch3_duel':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Split face mirror: Milo vs Better Milo */}
          <line x1="320" y1="0" x2="320" y2="384" stroke="#E01616" strokeWidth="5" />
          <circle cx="216" cy="186" r="56" fill="#000000" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="424" cy="186" r="56" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
          <rect x="0" y="294" width="640" height="90" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
          {/* Playing cards laid out */}
          {[220, 286, 352, 418].map((x) => (
            <rect key={x} x={x} y="308" width="44" height="60" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
          ))}
        </>
      );

    case 'ch4_safehouse':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          <rect x="148" y="34" width="344" height="236" fill="url(#wp-stipple-ink)" stroke="#FFFFFF" strokeWidth="4" />
          {/* Two calm silhouettes beside harbour window */}
          <circle cx="272" cy="196" r="22" fill="#000000" />
          <path d="M238 384 L248 224 L296 224 L306 384 Z" fill="#000000" />
          <circle cx="366" cy="202" r="20" fill="#000000" />
          <path d="M336 384 L344 226 L388 226 L396 384 Z" fill="#000000" />
          <line x1="366" y1="226" x2="366" y2="274" stroke="#E01616" strokeWidth="4" />
        </>
      );

    case 'ch4_sluice':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Iron sluice chains */}
          <line x1="180" y1="0" x2="180" y2="300" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="16 8" />
          <line x1="460" y1="0" x2="460" y2="300" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="16 8" />
          {/* Knee-deep flood archive water */}
          <rect x="0" y="248" width="640" height="136" fill="#000000" stroke="#FFFFFF" strokeWidth="4" />
          <g className="wp-tide-ripple">
            <rect x="256" y="218" width="128" height="44" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
            <circle cx="352" cy="240" r="10" fill="none" stroke="#E01616" strokeWidth="4" />
          </g>
        </>
      );

    case 'ch4_records':
    case 'ch4_mural':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Heavy mural frame with peeling red underpainting seam */}
          <rect x="86" y="34" width="468" height="296" fill="#FFFFFF" stroke="#000000" strokeWidth="6" />
          <polygon points="86,34 328,34 268,330 86,330" fill="#000000" />
          <polyline points="328,34 294,142 332,208 268,330" fill="none" stroke="#E01616" strokeWidth="8" />
          {/* Hidden Register spine sliding out */}
          <rect x="278" y="138" width="84" height="114" fill="#000000" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="292" y1="168" x2="348" y2="168" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="292" y1="194" x2="348" y2="194" stroke="#E01616" strokeWidth="3" />
        </>
      );

    case 'ch4_gallery':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Harsh overhead gallery spotlights & display cases */}
          <polygon points="120,0 40,384 220,384" fill="#FFFFFF" opacity="0.16" />
          <polygon points="520,0 420,384 600,384" fill="#FFFFFF" opacity="0.16" />
          {[96, 260, 424].map((x) => (
            <rect key={x} x={x} y="164" width="120" height="164" fill="none" stroke="#FFFFFF" strokeWidth="4" />
          ))}
          <rect x="296" y="218" width="48" height="62" fill="#E01616" />
        </>
      );

    case 'ch4_sable_veranda':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          <rect x="44" y="42" width="552" height="196" fill="url(#wp-stipple-ink)" stroke="#FFFFFF" strokeWidth="3" />
          {/* Two porcelain teacups on iron veranda table */}
          <rect x="164" y="268" width="312" height="24" fill="#FFFFFF" />
          <rect x="236" y="232" width="34" height="36" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
          <rect x="370" y="232" width="34" height="36" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
          <circle cx="320" cy="248" r="8" fill="#E01616" />
        </>
      );

    case 'ch5_steps':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Steep stone steps climbing into mist */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={i * 38} y={338 - i * 44} width={640 - i * 76} height={36} fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
          ))}
          {/* Waiting crowd silhouettes */}
          <g fill="#000000" stroke="#FFFFFF" strokeWidth="2">
            <circle cx="190" cy="222" r="16" />
            <circle cx="320" cy="182" r="18" />
            <circle cx="450" cy="228" r="16" />
          </g>
        </>
      );

    case 'ch5_belfry':
    case 'ch5_bell_roll':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Giant swinging bronze bell silhouette */}
          <g className="wp-bell-swing">
            <line x1="320" y1="0" x2="320" y2="56" stroke="#FFFFFF" strokeWidth="8" />
            <path d="M220 264 L250 112 Q320 48 390 112 L420 264 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="5" />
            <line x1="196" y1="264" x2="444" y2="264" stroke="#FFFFFF" strokeWidth="7" />
            <circle cx="320" cy="284" r="18" fill="#E01616" />
          </g>
          {/* Bell rope cutting vertically */}
          <line x1="486" y1="0" x2="486" y2="384" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="10 6" />
        </>
      );

    case 'end_names_read':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          <line x1="0" y1="230" x2="640" y2="230" stroke="#FFFFFF" strokeWidth="4" />
          {/* Dawn sky band & crowd holding open pages */}
          <rect x="0" y="0" width="640" height="128" fill="url(#wp-stipple-ink)" />
          {[140, 230, 320, 410, 500].map((x) => (
            <g key={x}>
              <circle cx={x} cy="212" r="16" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
              <path d={`M${x - 22} 384 L${x - 16} 236 L${x + 16} 236 L${x + 22} 384 Z`} fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
              <rect x={x - 14} y="254" width="28" height="22" fill="#FFFFFF" />
            </g>
          ))}
        </>
      );

    case 'end_official_truth':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Court page & giant judge's red stamp */}
          <rect x="148" y="34" width="344" height="316" fill="#FFFFFF" stroke="#000000" strokeWidth="6" />
          <line x1="188" y1="92" x2="452" y2="92" stroke="#000000" strokeWidth="6" />
          <line x1="188" y1="138" x2="412" y2="138" stroke="#000000" strokeWidth="4" />
          <circle cx="384" cy="242" r="56" fill="none" stroke="#E01616" strokeWidth="9" />
          <line x1="342" y1="242" x2="426" y2="242" stroke="#E01616" strokeWidth="7" />
        </>
      );

    case 'end_broken_bell':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Bleached blank sheets blowing across the skyline */}
          {[
            { x: 96, y: 74, r: -14 },
            { x: 268, y: 120, r: 12 },
            { x: 432, y: 62, r: -8 },
            { x: 356, y: 224, r: 18 },
          ].map((p, i) => (
            <rect
              key={i}
              x={p.x}
              y={p.y}
              width="78"
              height="102"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="4"
              transform={`rotate(${p.r} ${p.x + 39} ${p.y + 51})`}
            />
          ))}
          <line x1="0" y1="308" x2="640" y2="308" stroke="#FFFFFF" strokeWidth="4" />
        </>
      );

    case 'end_new_registrar':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Calm office window, desk, and tea offered across */}
          <rect x="64" y="28" width="512" height="194" fill="url(#wp-stipple-ink)" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="96" y="264" width="448" height="28" fill="#FFFFFF" />
          <rect x="296" y="220" width="48" height="44" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
          <circle cx="436" cy="242" r="9" fill="#E01616" />
        </>
      );

    case 'end_better_man':
      return (
        <>
          <rect x="0" y="0" width="640" height="384" fill="#000000" />
          {/* Doorway pane separating dry double and shouting reflection */}
          <rect x="148" y="22" width="344" height="340" fill="#FFFFFF" stroke="#000000" strokeWidth="6" />
          <line x1="320" y1="22" x2="320" y2="362" stroke="#E01616" strokeWidth="6" />
          <circle cx="242" cy="176" r="34" fill="#000000" />
          <path d="M196 362 L208 218 L276 218 L288 362 Z" fill="#000000" />
          <circle cx="402" cy="176" r="34" fill="none" stroke="#000000" strokeWidth="6" />
          <rect x="382" y="196" width="40" height="16" fill="#E01616" />
        </>
      );

    default:
      return null;
  }
}
