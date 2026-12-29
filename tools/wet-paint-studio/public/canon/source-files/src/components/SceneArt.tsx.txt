import type { ArtId } from '../types/game';
import type { NightBleedId } from '../game/nightBleed';
import type { ClueInsetKind } from '../game/sceneProfiles';
import { ChapterSceneSvg } from './ChapterSceneArt';
import { DitherCanvas, type DitherSceneMode } from './DitherCanvas';

interface SceneArtProps {
  art: ArtId;
  bleed?: NightBleedId;
  bleedIntensity?: number;
  rainIntensity?: number;
  className?: string;
  label?: string;
}

function modeForArt(art: string): DitherSceneMode {
  if (art === 'title' || art === 'lodger_seawall' || art.startsWith('end_')) return 'sky';
  if (art === 'flat_fan' || art === 'philos_bar' || art === 'ch2_pillai' || art === 'ch3_breakfast' || art === 'ch4_sable_veranda') return 'fan_light';
  if (art === 'room19_inside' || art === 'room19_door' || art === 'nira_interlude' || art === 'ch4_records' || art === 'ch4_mural' || art === 'ch4_gallery' || art === 'ch2_refuge') return 'room_blinds';
  if (art === 'aftermath' || art === 'zoya_rooftop' || art === 'ch2_orchard' || art === 'ch5_belfry' || art === 'ch5_bell_roll') return 'aftermath_rain';
  return 'doorway_rain';
}

/**
 * Pure black, pure white, ordered 1-bit Bayer dithering canvas + crisp SVG ink panels.
 * Accent red (#E01616) appears ONLY on blood, magic, Nira ("the girl"), and lies.
 */
export function SceneArt({
  art,
  bleed = 'none',
  bleedIntensity = 0,
  rainIntensity = 0.4,
  className = '',
  label,
}: SceneArtProps) {
  return (
    <div
      className={`relative overflow-hidden border-[3px] border-[#FFFFFF] bg-[#000000] ${className}`}
      role="img"
      aria-label={label ?? `1-bit noir panel: ${art}`}
    >
      {/* Layer 1: Live 1-bit ordered-dither canvas with rain & drug-night bleed warp */}
      <DitherCanvas
        mode={modeForArt(art)}
        width={180}
        height={108}
        bleed={bleed}
        bleedIntensity={bleedIntensity}
        className="absolute inset-0 h-full w-full"
      />

      {/* Layer 2: Hard-ink SVG silhouettes, rim lights, slanted blind shadows, accent red */}
      <svg
        viewBox="0 0 640 384"
        className="relative z-10 block h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="wp-stipple-ink" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="2" height="2" fill="#000000" />
            <rect x="3" y="3" width="1" height="1" fill="#000000" />
          </pattern>
        </defs>

        {art === 'title' && (
          <>
            {/* Solid silhouette skyline: dead mill chimneys & chawls */}
            <path
              d="M0 240 L46 240 L46 112 L72 112 L72 240 L102 240 L102 162 L180 162 L180 240 L214 240 L214 68 L234 68 L234 240 L306 240 L306 138 L372 138 L372 240 L520 240 L520 96 L540 96 L540 240 L578 240 L578 164 L640 164 L640 384 L0 384 Z"
              fill="#000000"
            />
            {/* Crisp white rim light along chimney edges */}
            <polyline points="46,112 46,240" stroke="#FFFFFF" strokeWidth="2" />
            <polyline points="214,68 214,240" stroke="#FFFFFF" strokeWidth="2" />
            <polyline points="520,96 520,240" stroke="#FFFFFF" strokeWidth="2" />
            <polyline points="102,162 180,162" stroke="#FFFFFF" strokeWidth="2" />
            {/* Slanted light windows */}
            <rect x="122" y="182" width="12" height="18" fill="#FFFFFF" />
            <rect x="148" y="182" width="12" height="18" fill="#FFFFFF" />
            <rect x="328" y="156" width="12" height="18" fill="#FFFFFF" />
            <rect x="328" y="188" width="12" height="18" fill="#FFFFFF" />
            <rect x="596" y="186" width="14" height="20" fill="#FFFFFF" />

            {/* Impossible Door 19 — MAGIC accent red frame */}
            <rect x="380" y="168" width="126" height="216" fill="#000000" stroke="#E01616" strokeWidth="5" />
            <rect x="394" y="182" width="98" height="202" fill="#FFFFFF" />
            <text x="443" y="220" textAnchor="middle" fill="#000000" fontFamily="Georgia, serif" fontWeight="900" fontSize="32">19</text>
            <line x1="408" y1="230" x2="478" y2="230" stroke="#E01616" strokeWidth="3" />
            <text x="443" y="247" textAnchor="middle" fill="#000000" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="10" letterSpacing="1.6">M. D’SOUZA</text>

            {/* Silhouetted Milo in the doorway with white shoulder rim light */}
            <circle cx="443" cy="292" r="16" fill="#000000" />
            <path d="M412 384 L417 316 C417 308 429 306 443 306 C457 306 469 308 469 316 L474 384 Z" fill="#000000" />
            <path d="M417 316 C420 309 430 307 440 307" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />

            {/* Wet foreground rain diagonal cuts */}
            <g stroke="#FFFFFF" strokeWidth="1.5">
              <line x1="60" y1="0" x2="0" y2="180" />
              <line x1="170" y1="0" x2="90" y2="240" />
              <line x1="340" y1="0" x2="260" y2="240" />
              <line x1="590" y1="0" x2="490" y2="300" />
            </g>
            {/* Red puddle line leaking from Door 19 (magic/blood) */}
            <line x1="380" y1="378" x2="540" y2="378" stroke="#E01616" strokeWidth="4" />
          </>
        )}

        {art === 'flat_fan' && (
          <>
            {/* Huge solid ceiling shadow & turning fan silhouette */}
            <polygon points="0,0 640,0 640,56 0,94" fill="#000000" />
            <line x1="336" y1="0" x2="336" y2="70" stroke="#FFFFFF" strokeWidth="5" />
            <ellipse cx="336" cy="72" rx="30" ry="9" fill="#FFFFFF" />
            <polygon points="336,72 118,98 134,116 336,80" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <polygon points="336,72 544,44 532,64 336,80" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <polygon points="336,78 248,136 280,140 342,82" fill="#000000" stroke="#FFFFFF" strokeWidth="2" />

            {/* Slanted window-blind light bars across left wall */}
            <rect x="28" y="114" width="166" height="196" fill="#000000" stroke="#FFFFFF" strokeWidth="4" />
            <g fill="#FFFFFF">
              <polygon points="34,126 188,126 188,144 34,144" />
              <polygon points="34,162 188,162 188,180 34,180" />
              <polygon points="34,198 188,198 188,216 34,216" />
              <polygon points="34,234 188,234 188,252 34,252" />
              <polygon points="34,270 188,270 188,288 34,288" />
            </g>
            {/* Slanted diagonal blind shadows projected into room */}
            <g fill="#000000">
              <polygon points="194,144 430,220 430,240 194,162" />
              <polygon points="194,180 430,256 430,276 194,198" />
              <polygon points="194,216 430,292 430,312 194,234" />
            </g>

            {/* Mattress, paint tin & 4% phone */}
            <polygon points="212,318 640,318 640,384 164,384" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="242" y="284" width="108" height="36" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            {/* Phone glowing stark white with RED message alert dot (Nira/lie) */}
            <polygon points="444,316 508,308 516,336 450,344" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <circle cx="502" cy="316" r="5" fill="#E01616" />
            <text x="480" y="300" textAnchor="middle" fill="#FFFFFF" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="14">4%</text>

            {/* Paint tin with RED enamel rim */}
            <rect x="536" y="274" width="52" height="54" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
            <ellipse cx="562" cy="274" rx="26" ry="8" fill="#E01616" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Crumpled bar receipt */}
            <polygon points="364,344 410,336 420,358 372,366" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
            {/* Hard rain outside window */}
            <g stroke="#000000" strokeWidth="2">
              <line x1="78" y1="114" x2="36" y2="308" />
              <line x1="138" y1="114" x2="96" y2="308" />
              <line x1="178" y1="114" x2="146" y2="308" />
            </g>
          </>
        )}

        {(art === 'room19_inside' || art === 'room19_door') && (
          <>
            {/* Huge solid black side walls framing stark perspective chamber */}
            <polygon points="0,0 132,58 132,272 0,384" fill="#000000" />
            <polygon points="640,0 508,58 508,272 640,384" fill="#000000" />
            <line x1="132" y1="58" x2="132" y2="272" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="508" y1="58" x2="508" y2="272" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="0" y1="384" x2="132" y2="272" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="640" y1="384" x2="508" y2="272" stroke="#FFFFFF" strokeWidth="2" />

            {/* Slanted window-blind shadow slats across back wall */}
            <polygon points="132,96 508,42 508,68 132,122" fill="#000000" />
            <polygon points="132,162 508,108 508,136 132,190" fill="#000000" />

            {/* Bare hanging bulb */}
            <line x1="320" y1="0" x2="320" y2="86" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="320" cy="94" r="10" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />

            {/* Impossible Studio Door 19 — crisp rim light + RED magic lettering */}
            <rect x="244" y="114" width="152" height="162" fill="#000000" stroke="#FFFFFF" strokeWidth="4" />
            <text x="320" y="160" textAnchor="middle" fill="#E01616" fontFamily="Georgia, serif" fontWeight="900" fontSize="34">19</text>
            <line x1="268" y1="172" x2="372" y2="172" stroke="#E01616" strokeWidth="3" />
            <text x="320" y="192" textAnchor="middle" fill="#FFFFFF" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="12" letterSpacing="2">M. D’SOUZA</text>
            {/* Door handle rim */}
            <circle cx="372" cy="212" r="5" fill="#FFFFFF" />

            {/* Bare floorboards */}
            <polygon points="0,384 132,272 508,272 640,384" fill="#FFFFFF" opacity="0.01" />
            <line x1="132" y1="272" x2="508" y2="272" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="250" y1="272" x2="170" y2="384" stroke="#000000" strokeWidth="3" />
            <line x1="390" y1="272" x2="470" y2="384" stroke="#000000" strokeWidth="3" />

            {/* Dead night clerk Harish Kamat silhouette */}
            <polygon points="154,322 396,304 422,334 176,356" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="164" cy="314" r="16" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Pale foundry mud shoes */}
            <rect x="404" y="310" width="32" height="16" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <rect x="418" y="324" width="32" height="16" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <rect x="406" y="314" width="28" height="8" fill="url(#wp-stipple-ink)" />

            {/* Torn ledger page with RED INK (blood/lies) */}
            <polygon points="274,344 334,334 346,360 284,370" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <line x1="286" y1="348" x2="326" y2="341" stroke="#E01616" strokeWidth="3" />
            <line x1="289" y1="357" x2="332" y2="349" stroke="#E01616" strokeWidth="3" />
            {/* Red blood seep from beneath clerk */}
            <ellipse cx="242" cy="348" rx="28" ry="6" fill="#E01616" />

            {/* Deputy Brant's pre-stamped file */}
            <rect x="454" y="246" width="52" height="36" fill="#FFFFFF" stroke="#000000" strokeWidth="3" transform="rotate(8 480 264)" />
            <circle cx="486" cy="264" r="9" fill="none" stroke="#E01616" strokeWidth="3" />

            {/* NIRA SAWANT silhouette in right foreground with crisp rim light & RED collar accent ("the girl") */}
            <path d="M518 384 L526 196 C526 184 540 176 558 176 C576 176 590 184 594 198 L610 384 Z" fill="#000000" />
            <path d="M526 196 C526 184 540 176 554 176" fill="none" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="560" cy="152" r="20" fill="#000000" />
            <path d="M542 146 C544 134 556 130 568 134" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Iconic red girl mark */}
            <polygon points="546,184 562,184 556,226 550,226" fill="#E01616" />
          </>
        )}

        {(art === 'police_stairs' || art === 'police_roof' || art === 'police_both') && (
          <>
            {/* Solid dark door jamb framing blown-out monsoon doorway */}
            <rect x="0" y="0" width="136" height="384" fill="#000000" />
            <rect x="504" y="0" width="136" height="384" fill="#000000" />
            <rect x="0" y="0" width="640" height="34" fill="#000000" />
            <line x1="136" y1="34" x2="136" y2="384" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="504" y1="34" x2="504" y2="384" stroke="#FFFFFF" strokeWidth="4" />

            {/* Arrival route silhouette */}
            {art === 'police_stairs' && (
              <>
                <line x1="136" y1="290" x2="504" y2="206" stroke="#000000" strokeWidth="10" />
                <line x1="136" y1="336" x2="504" y2="252" stroke="#000000" strokeWidth="5" />
              </>
            )}
            {art === 'police_roof' && (
              <>
                <polygon points="136,34 504,34 504,116 136,78" fill="#000000" />
                <line x1="136" y1="122" x2="504" y2="122" stroke="#000000" strokeWidth="5" strokeDasharray="18 10" />
              </>
            )}
            {art === 'police_both' && (
              <>
                <line x1="136" y1="266" x2="320" y2="210" stroke="#000000" strokeWidth="8" />
                <polygon points="320,34 504,34 504,104 320,86" fill="#000000" />
              </>
            )}

            {/* Constable More — hard silhouette + stark white rim edge */}
            <path d="M204 384 L212 188 C212 168 238 158 266 158 C294 158 318 170 322 190 L330 384 Z" fill="#000000" />
            <path d="M212 188 C214 170 236 160 264 160" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="266" cy="130" r="26" fill="#000000" />
            <path d="M236 118 L298 118 L290 98 L244 98 Z" fill="#000000" />
            <line x1="230" y1="119" x2="302" y2="119" stroke="#000000" strokeWidth="6" />
            <line x1="244" y1="98" x2="290" y2="98" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Baton */}
            <line x1="318" y1="252" x2="352" y2="178" stroke="#000000" strokeWidth="11" />
            <line x1="318" y1="252" x2="352" y2="178" stroke="#FFFFFF" strokeWidth="1.5" />

            {/* Constable Jadhav silhouette */}
            <path d="M366 384 L374 206 C374 190 392 180 412 180 C432 180 448 190 452 206 L460 384 Z" fill="#000000" />
            <path d="M374 206 C376 190 392 182 412 182" fill="none" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="412" cy="154" r="22" fill="#000000" />
            <path d="M388 142 L436 142 L432 126 L392 126 Z" fill="#000000" />
            <line x1="392" y1="126" x2="432" y2="126" stroke="#FFFFFF" strokeWidth="2" />

            {/* Scene trick bucket on left sill */}
            <polygon points="94,328 144,328 136,382 102,382" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
            <ellipse cx="119" cy="328" rx="25" ry="6" fill="#000000" />

            {/* Red danger stripe along painted door lintel (magic/danger) */}
            <line x1="136" y1="36" x2="504" y2="36" stroke="#E01616" strokeWidth="5" />

            {/* Hard diagonal rain cuts */}
            <g stroke="#000000" strokeWidth="2">
              <line x1="192" y1="36" x2="146" y2="260" />
              <line x1="340" y1="36" x2="294" y2="260" />
              <line x1="472" y1="36" x2="424" y2="260" />
            </g>
          </>
        )}

        {art === 'aftermath' && (
          <>
            {/* Heavy wet stair steps */}
            <rect x="0" y="256" width="640" height="128" fill="#000000" />
            <line x1="0" y1="256" x2="640" y2="256" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="0" y1="292" x2="640" y2="292" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="0" y1="328" x2="640" y2="328" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="0" y1="364" x2="640" y2="364" stroke="#FFFFFF" strokeWidth="1.5" />

            {/* Silhouettes leaving into monsoon */}
            <circle cx="282" cy="182" r="16" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M258 274 L264 204 C264 196 300 196 300 204 L306 274 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="352" cy="192" r="15" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M330 274 L336 212 C336 204 368 204 368 212 L374 274 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Nira's signature red accent */}
            <polygon points="344,212 358,212 353,242 349,242" fill="#E01616" />

            {/* Heavy white rain slashes */}
            <g stroke="#FFFFFF" strokeWidth="2">
              <line x1="120" y1="0" x2="20" y2="384" />
              <line x1="250" y1="0" x2="170" y2="384" />
              <line x1="420" y1="0" x2="340" y2="384" />
              <line x1="560" y1="0" x2="480" y2="384" />
            </g>

            {/* Stamp */}
            <rect x="36" y="28" width="194" height="34" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <text x="133" y="50" textAnchor="middle" fill="#000000" fontFamily="ui-monospace, monospace" fontSize="13" fontWeight="900" letterSpacing="1.8">CHAPTER 1 DONE</text>
          </>
        )}

        {art === 'philos_bar' && (
          <>
            {/* Back-bar mirror & slanted shutter shadows */}
            <rect x="0" y="0" width="640" height="384" fill="url(#wp-stipple-ink)" />
            <rect x="76" y="42" width="488" height="176" fill="#000000" stroke="#FFFFFF" strokeWidth="4" />
            {/* Shelves of hard-silhouette bottles */}
            <line x1="90" y1="112" x2="550" y2="112" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="90" y1="176" x2="550" y2="176" stroke="#FFFFFF" strokeWidth="3" />
            {[118, 152, 184, 240, 272, 330, 390, 424, 462, 502].map((bx, i) => (
              <g key={bx}>
                <rect x={bx} y={i % 2 === 0 ? 68 : 78} width="16" height={i % 2 === 0 ? 44 : 34} fill="#FFFFFF" />
                <rect x={bx + 5} y={i % 2 === 0 ? 54 : 64} width="6" height="14" fill="#FFFFFF" />
                <rect x={bx + 4} y="138" width="18" height="38" fill="#000000" stroke="#FFFFFF" strokeWidth="2" />
              </g>
            ))}
            {/* Wet steel counter */}
            <rect x="0" y="256" width="640" height="128" fill="#000000" />
            <line x1="0" y1="256" x2="640" y2="256" stroke="#FFFFFF" strokeWidth="5" />
            {/* Single bar glass and rim-lit receipt */}
            <rect x="292" y="218" width="26" height="38" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="294" y1="234" x2="316" y2="234" stroke="#FFFFFF" strokeWidth="2" />
            <polygon points="354,264 410,264 402,288 346,288" fill="#FFFFFF" />
            {/* Red stamp line on ledger / tab */}
            <line x1="358" y1="274" x2="394" y2="274" stroke="#E01616" strokeWidth="3" />
            {/* Philo silhouette behind counter */}
            <circle cx="178" cy="196" r="24" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M132 256 C132 222 224 222 224 256 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Kale silhouette corner */}
            <circle cx="496" cy="202" r="21" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M454 256 L466 226 L528 226 L540 256 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <rect x="34" y="22" width="182" height="30" fill="#FFFFFF" stroke="#000000" strokeWidth="3" />
            <text x="125" y="42" textAnchor="middle" fill="#000000" fontFamily="ui-monospace, monospace" fontSize="12" fontWeight="900">PHILO’S PERMIT ROOM</text>
          </>
        )}

        {art === 'zoya_rooftop' && (
          <>
            {/* Water tank silhouette */}
            <rect x="410" y="96" width="150" height="122" fill="#000000" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="436" y1="218" x2="436" y2="290" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="534" y1="218" x2="534" y2="290" stroke="#FFFFFF" strokeWidth="4" />
            {/* Sagging string lights */}
            <path d="M0 78 Q160 132 320 74 T640 86" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
            {[64, 148, 224, 320, 412, 496, 578].map((lx, i) => (
              <circle key={lx} cx={lx} cy={i % 2 === 0 ? 104 : 90} r="6" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
            ))}
            {/* Parapet wall */}
            <rect x="0" y="270" width="640" height="114" fill="#000000" />
            <line x1="0" y1="270" x2="640" y2="270" stroke="#FFFFFF" strokeWidth="4" />
            {/* Zoya silhouette with trumpet */}
            <circle cx="222" cy="192" r="22" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M188 270 L198 214 L246 214 L256 270 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <polygon points="240,196 318,184 318,208 240,202" fill="#FFFFFF" />
            {/* Rain */}
            <g stroke="#FFFFFF" strokeWidth="1.6">
              <line x1="90" y1="0" x2="20" y2="384" />
              <line x1="340" y1="0" x2="270" y2="384" />
              <line x1="580" y1="0" x2="510" y2="384" />
            </g>
            {/* Red accent on small folded paper square warning */}
            <rect x="336" y="254" width="16" height="12" fill="#E01616" />
          </>
        )}

        {art === 'zoya_silhouette' && (
          <>
            {/* Slanted window blinds light behind two consenting adult silhouettes */}
            <rect x="0" y="0" width="640" height="384" fill="#000000" />
            <rect x="130" y="42" width="380" height="286" fill="#FFFFFF" />
            {[68, 102, 136, 170, 204, 238, 272, 306].map((by) => (
              <rect key={by} x="130" y={by} width="380" height="16" fill="#000000" />
            ))}
            {/* Soft mutual silhouettes side by side at window edge */}
            <circle cx="278" cy="186" r="28" fill="#000000" />
            <path d="M232 340 L244 218 Q278 206 312 218 L322 340 Z" fill="#000000" />
            <circle cx="358" cy="196" r="25" fill="#000000" />
            <path d="M318 340 L328 224 Q358 214 388 224 L402 340 Z" fill="#000000" />
            {/* Trumpet case resting in corner */}
            <rect x="524" y="246" width="84" height="120" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Rain streaks across glass */}
            <g stroke="#FFFFFF" strokeWidth="2">
              <line x1="200" y1="42" x2="150" y2="328" />
              <line x1="450" y1="42" x2="400" y2="328" />
            </g>
          </>
        )}

        {art === 'nira_interlude' && (
          <>
            {/* Dark filing desk and rain-streaked glass */}
            <rect x="0" y="0" width="640" height="384" fill="#000000" />
            <rect x="38" y="34" width="236" height="210" fill="url(#wp-stipple-ink)" stroke="#FFFFFF" strokeWidth="3" />
            <g stroke="#FFFFFF" strokeWidth="2">
              <line x1="120" y1="34" x2="60" y2="244" />
              <line x1="210" y1="34" x2="150" y2="244" />
              <line x1="264" y1="34" x2="204" y2="244" />
            </g>
            {/* Open filing sheet on desk */}
            <polygon points="310,126 576,94 606,330 330,362" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
            <text x="352" y="168" fill="#000000" fontFamily="ui-monospace, monospace" fontSize="20" fontWeight="900">1. studio</text>
            <text x="358" y="206" fill="#000000" fontFamily="ui-monospace, monospace" fontSize="20" fontWeight="900">2. mural</text>
            <text x="364" y="244" fill="#000000" fontFamily="ui-monospace, monospace" fontSize="20" fontWeight="900">3. sober</text>
            <text x="370" y="282" fill="#000000" fontFamily="ui-monospace, monospace" fontSize="22" fontWeight="900">4. brother</text>
            {/* Signature red underline under "brother" */}
            <line x1="368" y1="292" x2="522" y2="286" stroke="#E01616" strokeWidth="5" />
          </>
        )}

        {art === 'lodger_seawall' && (
          <>
            {/* Sea wall & monsoon horizon */}
            <rect x="0" y="250" width="640" height="134" fill="#000000" />
            <line x1="0" y1="250" x2="640" y2="250" stroke="#FFFFFF" strokeWidth="4" />
            {/* Exact change coins on concrete */}
            <circle cx="320" cy="242" r="6" fill="#FFFFFF" />
            <circle cx="338" cy="242" r="5" fill="#FFFFFF" />
            {/* Two silhouettes facing the bay */}
            <circle cx="248" cy="186" r="18" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M222 250 L232 208 L266 208 L274 250 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="390" cy="182" r="18" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M366 250 L372 204 L408 204 L414 250 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Thin white sea horizon */}
            <line x1="0" y1="164" x2="640" y2="164" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="10 6" />
          </>
        )}
        <ChapterSceneSvg art={art} />
        {/* Profile-driven diagonal monsoon rain streaks (pure white, compositor-only motion) */}
        {rainIntensity > 0.18 && (
          <g
            className={rainIntensity >= 0.72 ? 'wp-rain-fast' : 'wp-rain-drift'}
            stroke="#FFFFFF"
            strokeWidth={rainIntensity >= 0.75 ? '2' : '1.2'}
            opacity={Math.min(0.85, rainIntensity * 0.8)}
          >
            <line x1="80" y1="-20" x2="10" y2="210" />
            <line x1="210" y1="-20" x2="130" y2="260" />
            <line x1="360" y1="-20" x2="275" y2="300" />
            <line x1="510" y1="-20" x2="420" y2="340" />
            {rainIntensity >= 0.52 && (
              <>
                <line x1="145" y1="60" x2="65" y2="370" />
                <line x1="435" y1="40" x2="355" y2="370" />
                <line x1="605" y1="-10" x2="525" y2="310" />
              </>
            )}
            {rainIntensity >= 0.8 && (
              <>
                <line x1="285" y1="20" x2="195" y2="380" />
                <line x1="570" y1="80" x2="480" y2="380" />
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}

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
