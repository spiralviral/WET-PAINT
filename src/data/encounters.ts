import type { EnemyState } from '../types/game';

export interface SceneTrickDef {
  id: string;
  label: string;
  detail: string;
  dangerNote: string;
  effectText: string;
  requiresRoute?: 'stairs' | 'roof' | 'both';
}

export interface TalkOptionDef {
  id: string;
  label: string;
  detail: string;
  dangerNote: string;
  baseTarget: number;
  requiresFlag?: 'room_photos' | 'ledger_page' | 'room_stamp_seen' | 'anu_called';
  bonusText?: string;
}

export interface NiraRescueChoiceDef {
  id: string;
  label: string;
  detail: string;
  effectText: string;
  outcome: 'nira_pulled_out' | 'bargained';
  trustDelta: number;
  lawDelta: number;
  debtDelta: number;
}

export const POLICE_ENEMIES: () => EnemyState[] = () => [
  {
    id: 'more',
    name: 'Civic Warden Teo More-Li',
    role: 'Senior beat officer',
    hp: 8,
    maxHp: 8,
    nerve: 6,
    maxNerve: 6,
    damageMin: 2,
    damageMax: 4,
    status: 'active',
    weaknessRevealed: false,
    weaknessText: 'He noticed Brant-Sato’s stamp hour is impossible. Press the paperwork and his nerve cracks.',
    firstFallChecked: false,
    halfStrengthChecked: false,
    offBalance: false,
  },
  {
    id: 'jadhav',
    name: 'Civic Warden Amara Jadhav-Rossi',
    role: 'Junior Civic Warden',
    hp: 6,
    maxHp: 6,
    nerve: 5,
    maxNerve: 5,
    damageMin: 1,
    damageMax: 3,
    status: 'active',
    weaknessRevealed: false,
    weaknessText: 'Doesn’t want his shift logged on a murder with no complaint number. Crowd pressure shakes him.',
    firstFallChecked: false,
    halfStrengthChecked: false,
    offBalance: false,
  },
];

/** Part 3: Clever uses of the scene work WITHOUT a roll. */
export const SCENE_TRICKS: SceneTrickDef[] = [
  {
    id: 'wet_floor',
    label: 'Kick the rain bucket across the sill',
    detail: 'Slop stale monsoon water and turpentine over the threshold boards.',
    dangerNote: 'No roll. Clever scene use.',
    effectText: 'Throws lead Civic Warden off balance (−2 nerve) and gives +2 to Run.',
  },
  {
    id: 'door_latch',
    label: 'Jam the painted studio door',
    detail: 'Wedge the swollen frame until the iron latch catches crooked.',
    dangerNote: 'No roll. Clever scene use.',
    effectText: 'Blocks enemy strikes this round. Buys breathing room.',
  },
  {
    id: 'wake_neighbours',
    label: 'Bang the pipe and shout for the floor',
    detail: 'Bring terrace block ears to the landing. Nobody hides a body with ten doors open.',
    dangerNote: 'No roll. Clever scene use.',
    effectText: 'Drops nerve of every active Civic Warden by 2.',
  },
];

export const TALK_OPTIONS: TalkOptionDef[] = [
  {
    id: 'talk_stamp',
    label: 'Point out Brant-Sato’s early Civic Police stamp',
    detail: '“This file was stamped before anyone dialled. Want your name under it?”',
    dangerNote: 'Roll: d20 + Mouth vs 12. Failure costs enemy swing.',
    baseTarget: 12,
    bonusText: '+2 bonus if you spotted the stamp or photographed the room.',
  },
  {
    id: 'talk_shift',
    label: 'Remind them this room isn’t on any map',
    detail: '“Check the Compact civic ledger. No 19 Orison Quay. You can’t log a body in nowhere.”',
    dangerNote: 'Roll: d20 + Mouth vs 12. Failure leaves you exposed.',
    baseTarget: 12,
  },
  {
    id: 'talk_photos',
    label: 'Show the phone photos straight out',
    detail: 'Hold up the 4% screen before either reaches for handcuffs.',
    dangerNote: 'Roll: d20 + Mouth vs 10 (evidence in hand).',
    baseTarget: 10,
    requiresFlag: 'room_photos',
  },
  {
    id: 'talk_ledger',
    label: 'Flash a corner of the red-ink ledger page',
    detail: 'Show just enough for More to know this goes above a beat arrest.',
    dangerNote: 'Roll: d20 + Mouth vs 10. Danger: marks you as holding evidence.',
    baseTarget: 10,
    requiresFlag: 'ledger_page',
  },
];

/** Part 3: If Milo is hit again at 0 Composure, run a short playable scene as Nira. No game over. */
export const NIRA_RESCUE_CHOICES: NiraRescueChoiceDef[] = [
  {
    id: 'nira_bluff_claim',
    label: 'Hold up her legal claims badge and demand a witness list',
    detail: 'Nira steps squarely in front of Milo. “He’s my client. You log him, you log the dead man’s file too.”',
    effectText: 'Pulls Milo out cleanly. Nira +1 · Law +0.',
    outcome: 'nira_pulled_out',
    trustDelta: 1,
    lawDelta: 0,
    debtDelta: 0,
  },
  {
    id: 'nira_cut_deal',
    label: 'Promise More he never saw Milo’s face for a week',
    detail: 'Nira steers Milo past the dripping landing while More turns toward the dry wall.',
    effectText: 'Safe escape, but creates a promise. Debt +1 · Law −1.',
    outcome: 'bargained',
    trustDelta: 0,
    lawDelta: -1,
    debtDelta: 1,
  },
];

export const OUTCOME_COPY: Record<
  'talked_down' | 'escaped' | 'enemies_fled' | 'fought_through' | 'bargained' | 'nira_pulled_out',
  { headline: string; caption: string; note: string }
> = {
  talked_down: {
    headline: 'They lowered their hands',
    caption: 'More shut the folder twice, like he could trap the wet ink inside. “Out. Back stairs. I’m going to say the room was empty when I looked.”',
    note: 'You talked past the uniform without spilling another drop.',
  },
  escaped: {
    headline: 'Rain on the landing',
    caption: 'We hit the iron stairs two at a time while someone’s kettle whistled upstairs. Nobody chased past the wet step.',
    note: 'Clean getaway down into Veyra Quay.',
  },
  enemies_fled: {
    headline: 'Their nerve gave out first',
    caption: 'Jadhav looked at the doors cracking open down the corridor, then at More’s pale face. Both backed out faster than they came in.',
    note: 'Part 3 nerve check broke their resolve.',
  },
  fought_through: {
    headline: 'Split knuckles and open air',
    caption: 'They went down ugly in a room that shouldn’t exist. Nira stepped over More’s baton without looking at my hands.',
    note: 'You forced your way out. The city notices violence.',
  },
  bargained: {
    headline: 'A crooked truce',
    caption: 'More took a step aside and kept his eyes on the floor. “Nobody’s name goes in my book until noon. Move.”',
    note: 'You bought time on credit.',
  },
  nira_pulled_out: {
    headline: 'Nira dragged you clear',
    caption: 'My knees met the wet boards. Nira didn’t ask if I was brave. She shoved her claims card under More’s nose, hoisted my arm, and got us into the rain.',
    note: 'You went down at 0 Composure, and Nira carried the scene. No game over.',
  },
};
