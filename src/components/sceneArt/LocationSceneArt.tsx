import type { ArtId } from '../../types/game';
import type { NightBleedId } from '../../game/nightBleed';
import { DitherCanvas, type DitherSceneMode } from '../DitherCanvas';
import { MistralOrchardArt } from './MistralOrchardArt';
import { NacreClinicArt } from './NacreClinicArt';
import { SereinCinemaArt } from './SereinCinemaArt';

interface Props {
  art: ArtId;
  bleed?: NightBleedId;
  bleedIntensity?: number;
  className?: string;
  label?: string;
}

const LABELS: Partial<Record<ArtId, string>> = {
  mistral_orchard: 'Mistral Orchard: flooded tree rows, high-water marks and the drain route',
  saltline_underdrains: 'Saltline Underdrains: culvert, rising water, sluice, rescue stairs and three residents',
  nacre_clinic: 'Nacre Civic Health Clinic: examination bed, chart, water glass and private consultation corner',
  serein_cinema: 'Serein Cinema: dead screen, seat rows, speakers, hot bulbs and gathering Lodgers',
  nacre_sluice_archive: 'Nacre Sluice Archive: flooded filing aisles and the signed gate order',
  koru_bell_tower: 'Koru Bell Tower: vertical stairs, landings, bell mechanism, rope and city windows',
};

function modeForLocation(art: ArtId): DitherSceneMode {
  if (art === 'koru_bell_tower') return 'sky';
  if (art === 'nacre_clinic') return 'room_blinds';
  if (art === 'serein_cinema') return 'fan_light';
  if (art === 'mistral_orchard') return 'aftermath_rain';
  return 'doorway_rain';
}

function Artwork({ art }: { art: ArtId }) {
  switch (art) {
    case 'mistral_orchard': return <MistralOrchardArt />;
    case 'saltline_underdrains': return <img src="/assets/phase2-proofs/saltline-underdrains.svg" alt="" aria-hidden="true" className="absolute inset-0 block h-full w-full object-cover" />;
    case 'nacre_clinic': return <NacreClinicArt />;
    case 'serein_cinema': return <SereinCinemaArt />;
    case 'nacre_sluice_archive': return <img src="/assets/phase2-proofs/nacre-sluice-archive.svg" alt="" aria-hidden="true" className="absolute inset-0 block h-full w-full object-cover" />;
    case 'koru_bell_tower': return <img src="/assets/phase2-proofs/koru-bell-tower.svg" alt="" aria-hidden="true" className="absolute inset-0 block h-full w-full object-cover" />;
    default: return null;
  }
}

export function LocationSceneArt({ art, bleed = 'none', bleedIntensity = 0, className = '', label }: Props) {
  return (
    <div
      className={`relative overflow-hidden border-[3px] border-[#FFFFFF] bg-[#000000] ${className}`}
      role="img"
      aria-label={label ?? LABELS[art] ?? `1-bit location panel: ${art}`}
    >
      <Artwork art={art} />
      {bleed !== 'none' && bleedIntensity > 0 && (
        <div
          className="pointer-events-none absolute inset-0 z-20 mix-blend-screen"
          style={{ opacity: Math.min(0.58, Math.max(0, bleedIntensity) * 0.58) }}
          aria-hidden="true"
        >
          <DitherCanvas
            mode={modeForLocation(art)}
            width={180}
            height={108}
            bleed={bleed}
            bleedIntensity={bleedIntensity}
            className="block h-full w-full"
          />
        </div>
      )}
    </div>
  );
}
