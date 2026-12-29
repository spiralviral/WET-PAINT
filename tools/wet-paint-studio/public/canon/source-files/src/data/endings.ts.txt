import type { GameState } from '../types/game';
import { FIVE_LIES } from './alignmentAndJournal';
import { RUMOURS } from './rumours';

export type EndingId =
  | 'names_read'
  | 'official_truth'
  | 'broken_bell'
  | 'new_registrar'
  | 'better_man';

export interface EndingDef {
  id: EndingId;
  title: string;
  needs: string;
  lastImage: string;
  note?: string;
}

/** Exact order and requirements from story.md ("The endings, in order of checking"). */
export const ENDINGS_IN_ORDER: EndingDef[] = [
  {
    id: 'names_read',
    title: 'Names Read',
    needs: 'Gate order, register, 20+ witnesses, Honesty 3+, Mercy 2+',
    lastImage: 'Residents reading their own names into the rain.',
  },
  {
    id: 'official_truth',
    title: 'Official Truth',
    needs: 'Gate order, register, Law 2+',
    lastImage: 'A judge’s stamp over half a page.',
  },
  {
    id: 'broken_bell',
    title: 'Broken Bell',
    needs: 'Always available',
    lastImage: 'Deeds and records bleaching blank across the city.',
  },
  {
    id: 'new_registrar',
    title: 'New Registrar',
    needs: 'Register, Greed 3+',
    lastImage: 'Milo offering someone tea.',
  },
  {
    id: 'better_man',
    title: 'The Better Man',
    needs: 'Forced when unconfessed lies (+1 if Debt ≥ 5) total 3 or more',
    lastImage: 'The double at Aoife’s door, Milo’s reflection shouting.',
    note: 'Includes one final Truth card scene: played, Milo gets his body back, but the night’s proof is lost.',
  },
];

export interface EndingEvaluation {
  unconfessedLies: number;
  debtPenalty: number;
  totalEffectiveLies: number;
  forcedEnding: EndingId | null;
  availableEndings: EndingDef[];
  biscuitSurvives: boolean;
  niraFinalLine: string;
  thirtiethNameSceneOpen: boolean;
}

/** Exact story.md ending check order:
 * 1. Count unconfessed lies, adding 1 if Debt is 5 or more.
 * 2. Three or more forces The Better Man.
 * 3. Otherwise choose among earned endings in table order.
 */
export function evaluateEndings(state: GameState): EndingEvaluation {
  const baseUnconfessed = FIVE_LIES.filter((l) => !state.flags[l.flag]).length;
  const rumourUnconfessed = RUMOURS.filter(
    (r) => Boolean(state.rumourTrueFlags?.[r.id]) && !Boolean(state.rumourConfessed?.[r.id])
  ).length;
  const unconfessedLies = baseUnconfessed + rumourUnconfessed;
  const debtPenalty = state.debt >= 5 ? 1 : 0;
  const totalEffectiveLies = unconfessedLies + debtPenalty;
  const biscuitSurvives = state.trust.biscuit >= 7;
  const niraFinalLine = getAoifeFinalLine(state.trust.nira);
  const nameRestored = Boolean(state.flags.thirtieth_name_restored);

  if (totalEffectiveLies >= 3) {
    return {
      unconfessedLies,
      debtPenalty,
      totalEffectiveLies,
      forcedEnding: 'better_man',
      availableEndings: [ENDINGS_IN_ORDER.find((e) => e.id === 'better_man')!],
      biscuitSurvives,
      niraFinalLine,
      thirtiethNameSceneOpen: false, // Explicitly excluded in The Better Man
    };
  }

  const hasGateOrder = Boolean(state.flags.proof_order);
  const hasRegister = state.flags.register === 'whole' || state.flags.register === 'damaged';
  const earned: EndingDef[] = [];

  if (hasGateOrder && hasRegister && state.witnesses >= 20 && state.traits.honesty >= 3 && state.traits.mercy >= 2) {
    earned.push(ENDINGS_IN_ORDER[0]); // Names Read
  }
  if (hasGateOrder && hasRegister && state.traits.law >= 2) {
    earned.push(ENDINGS_IN_ORDER[1]); // Official Truth
  }
  earned.push(ENDINGS_IN_ORDER[2]); // Broken Bell — always available
  if (hasRegister && state.traits.greed >= 3) {
    earned.push(ENDINGS_IN_ORDER[3]); // New Registrar
  }

  return {
    unconfessedLies,
    debtPenalty,
    totalEffectiveLies,
    forcedEnding: null,
    availableEndings: earned,
    biscuitSurvives,
    niraFinalLine,
    thirtiethNameSceneOpen: nameRestored,
  };
}

export function getAoifeFinalLine(niraTrust: number): string {
  if (niraTrust >= 7) {
    return 'She sits down beside him on the sea wall.';
  }
  if (niraTrust >= 3) {
    return '“I’ll call,” she says, and means maybe.';
  }
  return 'She folds his shirt neatly and hands it back without a note.';
}

/** Exact Lodger's question from story.md ("The Lodger's question"). */
export const LODGER_QUESTION = {
  setting: 'After every ending, one Lodger sits beside Milo on the sea wall.',
  question: '“When you told her you were not the kind who disappears. Did you mean it?”',
  answers: [
    {
      id: 'yes',
      label: '“Yes.”',
      reply: '“That was not true,” it says kindly. “It may become so.”',
    },
    {
      id: 'no',
      label: '“No.”',
      reply: 'It nods, and pays him exact change.',
    },
    {
      id: 'dont_know',
      label: '“I don’t know yet.”',
      reply: 'It has never heard anything so accurate. It stays for the sunrise.',
    },
  ],
} as const;
