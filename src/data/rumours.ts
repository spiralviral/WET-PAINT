export type RumourId =
  | 'brant_diary'
  | 'tram_platform_badge'
  | 'sable_register_ash'
  | 'philos_back_ledger';

export interface RumourDef {
  id: RumourId;
  title: string;
  source: string;
  gossip: string;
  startsTrue: boolean;
  threshold: number;
  crookedTruth: string;
  burdenId: string;
  burdenName: string;
  confessLabel: string;
  effectOnManifest: string;
  witnessDelta?: number;
}

/**
 * Exact Part 3 Rumours system from story.md ("Rumours"):
 * "This is the player's own magic. Every bar and platform offers gossip, some of it false.
 * Repeat a rumour to enough people and it starts to come true. Say Brant-Sato keeps a diary,
 * and by night there is one. It always comes true crookedly, adds 1 Debt, and must be
 * confessed like any lie."
 */
export const RUMOURS: RumourDef[] = [
  {
    id: 'brant_diary',
    title: 'Brant-Sato’s diary',
    source: 'The Lattice Room',
    gossip: '“Deputy Registrar Elias Brant-Sato keeps a private diary of bribes behind the Records desk.”',
    startsTrue: false,
    threshold: 3,
    crookedTruth:
      'By night, there really is a black-bound diary locked in Brant-Sato’s desk — except half the entries are written in Milo’s handwriting.',
    burdenId: 'lie_rumour_brant_diary',
    burdenName: 'Rumour-lie: Brant-Sato’s diary',
    confessLabel: 'Confess you started the Brant-Sato diary rumour',
    effectOnManifest: 'Debt +1 · Witnesses +1 · Adds 1 unconfessed lie burden.',
    witnessDelta: 1,
  },
  {
    id: 'tram_platform_badge',
    title: 'Jadhav’s gate key',
    source: 'Orison Quay tram platform',
    gossip: '“Civic Warden Amara Jadhav-Rossi traded a spare Orison Quay gate key on the wet platform.”',
    startsTrue: false,
    threshold: 3,
    crookedTruth:
      'By night, a brass key turns up inside Jadhav’s rain slicker — stamped for Room 19, which still isn’t on any city map.',
    burdenId: 'lie_rumour_tram_platform_badge',
    burdenName: 'Rumour-lie: Jadhav’s gate key',
    confessLabel: 'Confess you spread the gate key story',
    effectOnManifest: 'Debt +1 · Adds 1 unconfessed lie burden.',
  },
  {
    id: 'sable_register_ash',
    title: 'Kerosene on the register',
    source: 'Records Hall steps',
    gossip: '“Sable-Ng already soaked the witness register in kerosene before dawn.”',
    startsTrue: true,
    threshold: 3,
    crookedTruth:
      'It reeks of kerosene by night — except only the blank line scraped past witness twenty-nine caught fire.',
    burdenId: 'lie_rumour_sable_register_ash',
    burdenName: 'Rumour-lie: Sable-Ng’s kerosene',
    confessLabel: 'Confess you fanned panic over the register',
    effectOnManifest: 'Debt +1 · Witnesses −1 · Adds 1 unconfessed lie burden.',
    witnessDelta: -1,
  },
  {
    id: 'philos_back_ledger',
    title: 'Philo Mensah-Lobo’s ice-tray ledger',
    source: 'The Lattice Room',
    gossip: '“Philo hides an older rent ledger under the melting ice for every Saltline Terraces tenant.”',
    startsTrue: false,
    threshold: 3,
    crookedTruth:
      'By night, an oilcloth ledger really sits under the ice — listing every tab Milo swore he never ran.',
    burdenId: 'lie_rumour_philos_back_ledger',
    burdenName: 'Rumour-lie: Philo Mensah-Lobo’s ice ledger',
    confessLabel: 'Confess you started the ledger rumour at Philo Mensah-Lobo’s',
    effectOnManifest: 'Debt +1 · Adds 1 unconfessed lie burden.',
  },
];

export const RUMOUR_AUDIENCES = [
  'The Lattice Room counter',
  'Tram platform crowd',
  'Records Hall steps',
] as const;
