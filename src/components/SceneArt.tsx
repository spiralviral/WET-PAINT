import type { ArtId } from '../types/game';
import type { NightBleedId } from '../game/nightBleed';
import { LegacySceneArt } from './LegacySceneArt';
import { LocationSceneArt } from './sceneArt/LocationSceneArt';

export { ClueInsetPanel } from './LegacySceneArt';

interface SceneArtProps {
  art: ArtId;
  bleed?: NightBleedId;
  bleedIntensity?: number;
  className?: string;
  label?: string;
}

const LOCATION_ART: readonly ArtId[] = [
  'mistral_orchard',
  'saltline_underdrains',
  'nacre_clinic',
  'serein_cinema',
  'nacre_sluice_archive',
  'koru_bell_tower',
];

export function SceneArt(props: SceneArtProps) {
  if (LOCATION_ART.includes(props.art)) return <LocationSceneArt {...props} />;
  return <LegacySceneArt {...props} />;
}
