import type { ArtId } from '../types/game';
import type { NightBleedId } from '../game/nightBleed';
import { DitherCanvas, type DitherSceneMode } from './DitherCanvas';
import { LegacySceneArt } from './LegacySceneArt';
import { MistralOrchardArt } from './sceneArt/MistralOrchardArt';
import { SaltlineUnderdrainsArt } from './sceneArt/SaltlineUnderdrainsArt';
import { NacreClinicArt } from './sceneArt/NacreClinicArt';
import { SereinCinemaArt } from './sceneArt/SereinCinemaArt';
import { NacreSluiceArchiveArt } from './sceneArt/NacreSluiceArchiveArt';
import { KoruBellTowerArt } from './sceneArt/KoruBellTowerArt';

interface SceneArtProps {
  art: ArtId;
  bleed?: NightBleedId;
  bleedIntensity?: number;
  className?: string;
  label?: string;
}

const LOCATION_LABELS: Partial<Record<ArtId, string>> = {
  mistral_orchard: 'Mistral Orchard: flooded tree rows, high-water marks and the drain route',
  saltline_underdrains: 'Saltline Underdrains: culvert, rising water, sluice, rescue stairs and three residents',
  nacre_clinic: 'Nacre Civic Health Clinic: examination bed, chart, water glass and private consultation corner',
  serein_cinema: 'Serein Cinema: dead screen, seat rows, speakers, hot bulbs and gathering Lodgers',
  nacre_sluice_archive: 'Nacre Sluice Archive: flooded filing aisles and the signed gate order',
  koru_bell_tower: 'Koru Bell Tower: vertical stairs, landings, bell mechanism, rope and city windows',
};

function isLocationArt(art: ArtId): boolean {
  return Object.prototype.hasOwnProperty.call(LOCATION_LABELS, art);
}

function modeForLocation(art: ArtId): DitherSceneMode {
  if (art === 'koru_bell_tower') return 'sky';
  if (art === 'nacre_clinic') return 'room_blinds';
  if (art === 'serein_cinema') return 'fan_light';
  if (art === 'mistral_orchard') return 'aftermath_rain';
  return 'doorway_rain';
}

function LocationArtwork({ art }: { art: ArtId }) {
  switch (art) {
    case 'mistral_orchard': return <MistralOrchardArt />;
    case 'saltline_underdrains': return <SaltlineUnderdrainsArt />;
    case 'nacre_clinic': return <NacreClinicArt />;
    case 'serein_cinema': return <SereinCinemaArt />;
    case 'nacre_sluice_archive': return <NacreSluiceArchiveArt />;
    case 'koru_bell_tower': return <KoruBellTowerArt />;
    default: return null;
  }
}

export function SceneArt({ art, bleed = 'none', bleedIntensity = 0, className = '', label }: SceneArtProps) {
  if (!isLocationArt(art)) {
    return <LegacySceneArt art={art} bleed={bleed} bleedIntensity={bleedIntensity} className={className} label={label} />;
  }

  return (
    <div
      className={`relative overflow-hidden border-[3px] border-[#FFFFFF] bg-[#000000] ${className}`}
      role="img"
      aria-label={label ?? LOCATION_LABELS[art]}
    >
      <DitherCanvas
        mode={modeForLocation(art)}
        width={180}
        height={108}
        bleed={bleed}
        bleedIntensity={bleedIntensity}
        className="absolute inset-0 h-full w-full"
      />
      <LocationArtwork art={art} />
    </div>
  );
}
