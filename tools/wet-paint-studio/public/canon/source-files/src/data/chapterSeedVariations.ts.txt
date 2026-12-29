import type { CompanionId } from './companions';
import type { GameState } from '../types/game';

/**
 * Pure hash-derived Chapter 2–4 seed variations so existing RNG streams remain untouched
 * while delivering deterministic narrative variation across seeds.
 */
export function getSeededChapterVariations(seedHash: number) {
  const pick = <T,>(arr: readonly T[], offset: number): T =>
    arr[Math.abs(seedHash + offset * 37) % arr.length];

  return {
    pillaiActivity: pick(
      [
        'polishing four exact brass coins beside cough drops',
        'folding dry newspapers into sharp paper triangles',
        'counting rain drips into an enamel saucer',
      ],
      1
    ),
    drainResidentLead: pick(
      ['Meera Joshi, Raju Kulkarni, and Tani Parab', 'Meera Joshi, Devendra Naik, and Sunita Rao', 'Raju Kulkarni, Tani Parab, and Old Master Pinto'],
      2
    ),
    doubleSpot: pick(
      ['the tea stall beneath the awning', 'the ticket bridge steps', 'the chemist corner mirror'],
      3
    ),
    partyVenue: pick(
      ['closed cinema above the chemist', 'empty printshop above the baker', 'shuttered textile hall beside the siding'],
      4
    ),
    clinicLight: pick(
      ['sharp afternoon daylight', 'buzzing fluorescent night tube'],
      5
    ),
    brantGuardState: pick(
      ['checking dry lock seals with tense whispers', 'arguing over who gets the early clock-out'],
      6
    ),
    loopingClockMinute: pick(['11:14', '11:27', '11:38', '11:42'], 7),
  };
}

export interface BetrayalVignette {
  companionId: CompanionId;
  name: string;
  headline: string;
  line: string;
  truthPrompt: string;
  winBackNote: string;
}

export const CH5_BETRAYAL_VIGNETTES: Record<Exclude<CompanionId, 'nira'>, BetrayalVignette> = {
  kale: {
    companionId: 'kale',
    name: 'Kale',
    headline: 'Kale steps toward Sable’s clerk',
    line: '“You broke the docket one too many times, Milo. I’m taking the clean badge.”',
    truthPrompt: 'Tell him plainly you cut corners because you were scared, not above him (Mouth vs 12).',
    winBackNote: 'Kale hesitates, drops his hand off the cuffs, and steps back into the wet lane.',
  },
  philo: {
    companionId: 'philo',
    name: 'Aunty Philo',
    headline: 'Aunty Philo slides a folded slip across the bar',
    line: '“My licence feeds six people. Keep lying to me and I trade your names to stay open.”',
    truthPrompt: 'Admit every half-truth you owed her out loud (Mouth vs 12).',
    winBackNote: 'Philo burns the slip in her saucer and keeps the shutters down for you.',
  },
  latch: {
    companionId: 'latch',
    name: 'Latch',
    headline: 'Latch unlocks the side drain',
    line: '“I told you where my stairs went and you ran your mouth. I’m selling the route.”',
    truthPrompt: 'Own that you risked their hiding spot without asking (Mouth vs 12).',
    winBackNote: 'Latch pocketed the key again and grunts: “Last chance.”',
  },
  asha: {
    companionId: 'asha',
    name: 'Asha Gawde',
    headline: 'Asha turns the Salt Chawl residents back',
    line: '“If you won’t tell them the whole truth, they don’t climb those stairs for you.”',
    truthPrompt: 'Put the full gate order in her hands, no excuses (Mouth vs 12).',
    winBackNote: 'Asha steadies the lantern and waves the residents back onto the steps.',
  },
  biscuit: {
    companionId: 'biscuit',
    name: 'Biscuit',
    headline: 'Biscuit backs into the dark alley',
    line: '“You don’t mean half of what you say, boss. Why should I stick around to thin out?”',
    truthPrompt: 'Kneel in the rain and say plainly that you need him (Mouth vs 12).',
    winBackNote: 'Biscuit sneezes at your coat, mutters once, and trots back to your boot.',
  },
};

export function getActiveCh5Betrayals(state: GameState): BetrayalVignette[] {
  const keys: Array<Exclude<CompanionId, 'nira'>> = ['kale', 'philo', 'latch', 'asha', 'biscuit'];
  return keys
    .filter((id) => (state.trust[id] ?? 4) <= 2 && state.companionStatus[id] !== 'left')
    .map((id) => CH5_BETRAYAL_VIGNETTES[id]);
}

/** Dynamic narrative injection for Ch. 2–4 seed variations. */
export function getDynamicChapterLineText(state: GameState, lineId: string, baseText: string): string {
  const v = getSeededChapterVariations(state.rng.seedHash);
  if (lineId === 'c2p_nar_1') {
    return baseText.replace('sets four exact coins beside a tin of cough drops', `is ${v.pillaiActivity}`);
  }
  if (lineId === 'c2g_nar_1') {
    return `Three residents (${v.drainResidentLead}) sit trapped behind a rusted sluice grate while Deputy Brant’s men seal the upper lane. Fight it out on the 8×8 grid — or drop the dry plank across the culvert and pull everyone up before the surge lands.`;
  }
  if (lineId === 'c3p_cap_1') {
    return `Warm speakers, paper cups, and exact-change tickets by the ${v.partyVenue}.`;
  }
  if (lineId === 'c3cl_cap_1') {
    return `Real help under ${v.clinicLight}, and it is dull: water, food, sleep, an honest list.`;
  }
  if (lineId === 'c4bg_nar_1') {
    return `Deputy Registrar Brant holds the gallery with four guards (${v.brantGuardState}) behind glass display cases. Foundry mud, the early stamp, the ledger page, and Biscuit’s memory of his hair oil all point straight at Harish Kamat’s killer.`;
  }
  if (lineId === 'c4l_cap_1') {
    return `The wall clock sticks at ${v.loopingClockMinute} and argues with itself. Beneath the official flood mural sit three older layers of paint.`;
  }
  if (lineId === 'c3b_nar_1') {
    return `The Better Milo was seen earlier near ${v.doubleSpot}. Now he sits beside Nira’s kettle with marigolds and steady hands, having signed Registrar Sable’s statement claiming nobody lived in the Salt Chawls.`;
  }
  return baseText;
}
