import { COMPANION_PROFILES, type CompanionId, type CompanionOrderDef } from '../data/companions';
import type { CompanionOrderFeedback, GameState } from '../types/game';
import { rollDie } from './rng';

export interface OrderResolution {
  state: GameState;
  feedback: CompanionOrderFeedback;
  nerveDrop: number;
  enemyDamage: number;
  composureGain: number;
  shieldGranted: boolean;
  resolveDrop: number;
}

/**
 * Evaluates whether a companion obeys a direct player order based on story.md Trust thresholds:
 * - 0-2: may refuse orders (and always explains WHY in character)
 * - 3-6: usually obeys (checks roll if order clashes with personality)
 * - 7-10: obeys and unlocks shared move
 */
export function evaluateCompanionOrder(
  input: GameState,
  companionId: CompanionId,
  orderId: string
): OrderResolution {
  const profile = COMPANION_PROFILES[companionId];
  const order: CompanionOrderDef | undefined = profile.orders.find((o) => o.id === orderId);
  const trust = input.trust[companionId];

  if (!order) {
    return {
      state: input,
      feedback: {
        companionId,
        companionName: profile.name,
        orderLabel: 'Unknown order',
        obeyed: false,
        sharedMove: false,
        reason: 'No such order.',
        trustAtTime: trust,
      },
      nerveDrop: 0,
      enemyDamage: 0,
      composureGain: 0,
      shieldGranted: false,
      resolveDrop: 0,
    };
  }

  let state = input;
  const status = state.companionStatus?.[companionId] ?? 'active';
  if (status === 'left' || status === 'betrayed') {
    return {
      state,
      feedback: {
        companionId,
        companionName: profile.name,
        orderLabel: order.label,
        obeyed: false,
        sharedMove: false,
        reason:
          status === 'betrayed'
            ? `${profile.name} broke ties and went to Sable-Ng. Win them back with a costly truth in the Journal.`
            : `${profile.name} walked out earlier. Win them back with a costly truth in the Journal.`,
        trustAtTime: trust,
      },
      nerveDrop: 0,
      enemyDamage: 0,
      composureGain: 0,
      shieldGranted: false,
      resolveDrop: 0,
    };
  }

  // Shared move requires Trust >= 7
  if (order.sharedMove && trust < 7) {
    return {
      state,
      feedback: {
        companionId,
        companionName: profile.name,
        orderLabel: order.label,
        obeyed: false,
        sharedMove: false,
        reason: `Shared move locked: ${profile.name} needs Trust 7+ (currently ${trust}/10).`,
        trustAtTime: trust,
      },
      nerveDrop: 0,
      enemyDamage: 0,
      composureGain: 0,
      shieldGranted: false,
      resolveDrop: 0,
    };
  }

  // Personality clash detection
  const clashes =
    (companionId === 'kale' && (order.tone === 'dirty' || order.tone === 'deceptive' || order.tone === 'aggressive')) ||
    (companionId === 'philo' && (order.tone === 'deceptive' || order.tone === 'dirty')) ||
    (companionId === 'nira' && (order.tone === 'deceptive' || order.tone === 'dirty' || order.tone === 'cruel')) ||
    (companionId === 'latch' && (order.tone === 'dirty' || order.tone === 'lawful')) ||
    (companionId === 'asha' && (order.tone === 'dirty' || order.tone === 'deceptive')) ||
    (companionId === 'biscuit' && (order.tone === 'cruel' || order.tone === 'aggressive'));

  // Low trust (0–2): refuses clashing orders outright, and may refuse even neutral ones via seeded roll
  if (trust <= 2) {
    if (clashes) {
      const line = profile.refusalLines[order.tone] ?? profile.genericRefusal;
      return {
        state,
        feedback: {
          companionId,
          companionName: profile.name,
          orderLabel: order.label,
          obeyed: false,
          sharedMove: false,
          reason: `Trust ${trust}/10 · Values ${profile.values} ${line}`,
          trustAtTime: trust,
        },
        nerveDrop: 0,
        enemyDamage: 0,
        composureGain: 0,
        shieldGranted: false,
        resolveDrop: 0,
      };
    }

    const roll = rollDie(state.rng, 20);
    state = { ...state, rng: roll.rng };
    const total = roll.value + trust;
    const obeyed = total >= 12;
    const fullEntry = {
      id: state.nextRollId,
      label: `Order ${profile.name}: ${order.label}`,
      die: 'd20' as const,
      rolls: [roll.value],
      modifier: trust,
      modifierLabel: 'Trust',
      target: 12,
      total,
      outcome: obeyed ? 'Obeyed' : 'Refused',
      atScene: state.location,
    };
    state = {
      ...state,
      latestRoll: fullEntry,
      rollLog: [fullEntry, ...state.rollLog].slice(0, 40),
      nextRollId: state.nextRollId + 1,
    };

    if (!obeyed) {
      return {
        state,
        feedback: {
          companionId,
          companionName: profile.name,
          orderLabel: order.label,
          obeyed: false,
          sharedMove: false,
          reason: `Trust ${trust}/10 (rolled ${total} vs 12) · ${profile.genericRefusal}`,
          trustAtTime: trust,
        },
        nerveDrop: 0,
        enemyDamage: 0,
        composureGain: 0,
        shieldGranted: false,
        resolveDrop: 0,
      };
    }
  } else if (clashes && trust <= 6) {
    // Mid trust (3–6): usually obeys, except a hard personality clash checks seeded d20 + trust vs 14
    const roll = rollDie(state.rng, 20);
    state = { ...state, rng: roll.rng };
    const total = roll.value + trust;
    const obeyed = total >= 14;
    const fullEntry = {
      id: state.nextRollId,
      label: `Clash order ${profile.name}`,
      die: 'd20' as const,
      rolls: [roll.value],
      modifier: trust,
      modifierLabel: 'Trust',
      target: 14,
      total,
      outcome: obeyed ? 'Reluctant yes' : 'Refused (clash)',
      atScene: state.location,
    };
    state = {
      ...state,
      latestRoll: fullEntry,
      rollLog: [fullEntry, ...state.rollLog].slice(0, 40),
      nextRollId: state.nextRollId + 1,
    };
    if (!obeyed) {
      const line = profile.refusalLines[order.tone] ?? profile.genericRefusal;
      return {
        state,
        feedback: {
          companionId,
          companionName: profile.name,
          orderLabel: order.label,
          obeyed: false,
          sharedMove: false,
          reason: `Trust ${trust}/10 · Clashed with ${profile.values} (rolled ${total} vs 14). ${line}`,
          trustAtTime: trust,
        },
        nerveDrop: 0,
        enemyDamage: 0,
        composureGain: 0,
        shieldGranted: false,
        resolveDrop: 0,
      };
    }
  }

  // Obeyed! Apply effect tuned to companion personality & sharedMove flag.
  let nerveDrop = 0;
  let enemyDamage = 0;
  let composureGain = 0;
  let shieldGranted = false;
  let resolveDrop = 0;
  let reason = `${profile.name} follows the order cleanly.`;

  if (order.sharedMove) {
    nerveDrop = 3;
    resolveDrop = 3;
    if (companionId === 'asha') enemyDamage = 3;
    if (companionId === 'philo') composureGain = 3;
    if (companionId === 'kale' || companionId === 'asha') shieldGranted = true;
    reason = `Shared move unlocked (Trust ${trust}/10): ${order.label}!`;
  } else if (companionId === 'kale') {
    shieldGranted = true;
    composureGain = 1;
    nerveDrop = 1;
    reason = 'Kale-Mbaye sets a clean line and takes the brunt of the push.';
  } else if (companionId === 'philo') {
    composureGain = 2;
    nerveDrop = 1;
    resolveDrop = 1;
    reason = 'Philo lowers her voice until the whole room calms down.';
  } else if (companionId === 'latch') {
    nerveDrop = 2;
    resolveDrop = 1;
    reason = 'Latch wedges the side hinge and throws their spacing off.';
  } else if (companionId === 'asha') {
    enemyDamage = 2;
    shieldGranted = true;
    resolveDrop = 2;
    reason = 'Asha steps forward heavy and flat-footed.';
  } else if (companionId === 'biscuit') {
    nerveDrop = 2;
    resolveDrop = 2;
    reason = 'Biscuit barks three dirty words at exact ankle height.';
  } else if (companionId === 'nira') {
    nerveDrop = 2;
    resolveDrop = 2;
    reason = 'Nira reads the exact line from the stamped file aloud.';
  }

  if (composureGain > 0) {
    state = {
      ...state,
      composure: Math.min(state.maxComposure, state.composure + composureGain),
    };
  }

  return {
    state,
    feedback: {
      companionId,
      companionName: profile.name,
      orderLabel: order.label,
      obeyed: true,
      sharedMove: Boolean(order.sharedMove),
      reason,
      trustAtTime: trust,
    },
    nerveDrop,
    enemyDamage,
    composureGain,
    shieldGranted,
    resolveDrop,
  };
}
