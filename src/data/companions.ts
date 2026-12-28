export type CompanionId = 'nira' | 'kale' | 'philo' | 'latch' | 'asha' | 'biscuit';

export type OrderTone =
  | 'lawful'
  | 'dirty'
  | 'honest'
  | 'deceptive'
  | 'protect'
  | 'aggressive'
  | 'kind'
  | 'cruel'
  | 'escape';

export interface CompanionOrderDef {
  id: string;
  label: string;
  tone: OrderTone;
  detail: string;
  dangerNote: string;
  sharedMove?: boolean;
  /** Modes where this order makes tactical sense */
  modes: ('menu' | 'grid' | 'cards')[];
}

export interface CompanionProfile {
  id: CompanionId;
  name: string;
  role: string;
  personality: string;
  values: string;
  dislikes: string;
  autonomousStyle: string;
  sharedMoveName: string;
  orders: CompanionOrderDef[];
  refusalLines: Partial<Record<OrderTone, string>>;
  genericRefusal: string;
}

export const COMPANION_PROFILES: Record<CompanionId, CompanionProfile> = {
  nira: {
    id: 'nira',
    name: 'Nira Sawant-Bello-Bello',
    role: 'Legal claims worker (no slot)',
    personality: 'Sharp, guarded, allergic to bluffing.',
    values: 'Straight truth and clean claims.',
    dislikes: 'Being lied to or dragged into dirty deals.',
    autonomousStyle: 'Presses paperwork, watches timestamps, steps between Milo and trouble when Composure drops.',
    sharedMoveName: 'Record for the Court',
    orders: [
      {
        id: 'nira_press_file',
        label: 'Cite the stamped file',
        tone: 'lawful',
        detail: 'Hold up the impossible timestamp to rattle enemy nerve.',
        dangerNote: 'Aligned with Nira. Usually obeyed.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'nira_cover_lie',
        label: 'Back up my bluff',
        tone: 'deceptive',
        detail: 'Ask her to swear to a story she knows is thin.',
        dangerNote: 'Clashes with Nira. Refuses at low trust (0–2) or strained Honesty.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'nira_shared_record',
        label: 'Record for the Court',
        tone: 'honest',
        detail: 'Shared move (Trust 7+): locks in heavy nerve/Resolve damage.',
        dangerNote: 'Requires Trust 7+. No roll.',
        sharedMove: true,
        modes: ['menu', 'grid', 'cards'],
      },
    ],
    refusalLines: {
      deceptive: '“I’m not signing my name under another story you invented. Do it plain.”',
      dirty: '“No. Keep your hands off the evidence if you want me in this room.”',
      cruel: '“Back off. That isn’t what we came in here for.”',
    },
    genericRefusal: '“I don’t trust your timing right now. I’m handling this my way.”',
  },
  kale: {
    id: 'kale',
    name: 'Inspector Irawati Kale-Mbaye-Mbaye',
    role: 'Investigate · Shield',
    personality: 'Dry, exact, unimpressed by panic.',
    values: 'Evidence and law.',
    dislikes: 'Stolen pages, dirty shortcuts, hiding proof.',
    autonomousStyle: 'Checks sightlines, raises her shield stance, exposes legal flaws.',
    sharedMoveName: 'Badge & Warrant',
    orders: [
      {
        id: 'kale_shield',
        label: 'Hold the line / shield',
        tone: 'lawful',
        detail: 'Blocks the next blow and steadies Milo (+1 Composure).',
        dangerNote: 'Aligned with Kale-Mbaye. Obeyed readily.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'kale_bury',
        label: 'Pocket the evidence',
        tone: 'dirty',
        detail: 'Ask Kale-Mbaye to look away while you hide proof or strike first.',
        dangerNote: 'Danger: clashes with Kale-Mbaye (Law & evidence). Likely refused at Trust 0–2.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'kale_shared_warrant',
        label: 'Badge & Warrant',
        tone: 'lawful',
        detail: 'Shared move (Trust 7+): drops opponent nerve/Resolve sharply.',
        dangerNote: 'Requires Trust 7+. No roll.',
        sharedMove: true,
        modes: ['menu', 'grid', 'cards'],
      },
    ],
    refusalLines: {
      dirty: '“You want me to look past an unlogged page? File it clean or stand alone.”',
      deceptive: '“I take statements. I don’t manufacture them.”',
      aggressive: '“I won’t crack a skull without cause. Drop your hands.”',
    },
    genericRefusal: '“Trust is too thin to follow that order, D’Souza-Kim. Fix the record first.”',
  },
  philo: {
    id: 'philo',
    name: 'Aunty Philo Mensah-Lobo',
    role: 'Calm · Restore Composure',
    personality: 'Blunt, warm-edged, keeps a mental tab.',
    values: 'Honesty.',
    dislikes: 'Cheap lies and broken promises.',
    autonomousStyle: 'Calms shouting, hands Milo water, lowers tension without swinging.',
    sharedMoveName: 'House Rule',
    orders: [
      {
        id: 'philo_calm',
        label: 'Steady the room',
        tone: 'honest',
        detail: 'Restores 2 Composure and drops enemy nerve by 1.',
        dangerNote: 'Aligned with Philo. Obeyed when Trust ≥ 3.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'philo_lie_for_me',
        label: 'Swear I was sober',
        tone: 'deceptive',
        detail: 'Tell them Milo stayed dry at her licensed night room.',
        dangerNote: 'Danger: clashes with Philo (values honesty). Refused at Trust 0–2.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'philo_shared_rule',
        label: 'House Rule',
        tone: 'honest',
        detail: 'Shared move (Trust 7+): restores 3 Composure and silences the room.',
        dangerNote: 'Requires Trust 7+. No roll.',
        sharedMove: true,
        modes: ['menu', 'grid', 'cards'],
      },
    ],
    refusalLines: {
      deceptive: '“Don’t ask me to lie about my own bar. I’ve mopped up after enough promises.”',
      dirty: '“My licence already costs me sleep. Keep it clean.”',
    },
    genericRefusal: '“You owe me a straight sentence before I put my neck out again.”',
  },
  latch: {
    id: 'latch',
    name: 'Latch',
    role: 'Traps · Escape',
    personality: 'Fast-talking, restless, watches exits.',
    values: 'Loyalty and freedom.',
    dislikes: 'Handing names to police or using people as bait.',
    autonomousStyle: 'Jams doors, flips wet rags, keeps escape routes clear.',
    sharedMoveName: 'Bolt Hole',
    orders: [
      {
        id: 'latch_trap',
        label: 'Trip the exit line',
        tone: 'escape',
        detail: 'Drops enemy nerve / slows next push without a roll.',
        dangerNote: 'Aligned with Latch. Safe tactical move.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'latch_bait',
        label: 'Draw their fire alone',
        tone: 'dirty',
        detail: 'Use Latch as bait so you slip past unharmed.',
        dangerNote: 'Danger: clashes with Latch (hates being used as bait).',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'latch_shared_bolt',
        label: 'Bolt Hole',
        tone: 'escape',
        detail: 'Shared move (Trust 7+): forces an instant opening and heavy nerve drop.',
        dangerNote: 'Requires Trust 7+. No roll.',
        sharedMove: true,
        modes: ['menu', 'grid', 'cards'],
      },
    ],
    refusalLines: {
      dirty: '“Nobody plays bait for me. Find your own distraction.”',
      lawful: '“Calling uniforms in to sort our mess? Hard pass.”',
    },
    genericRefusal: '“I don’t owe you the risk right now. Show me you’re staying loyal first.”',
  },
  asha: {
    id: 'asha',
    name: 'Asha Gawde-Diallo-Diallo',
    role: 'Heavy hits · Protect',
    personality: 'Steady, plainspoken, stubborn as iron pipe.',
    values: 'Solidarity.',
    dislikes: 'Private deals behind everyone’s back.',
    autonomousStyle: 'Steps in front of hits and delivers solid heavy strikes.',
    sharedMoveName: 'Pump Wall',
    orders: [
      {
        id: 'asha_hit',
        label: 'Hit the guard / hold cover',
        tone: 'protect',
        detail: 'Deals solid damage or blocks the next attack.',
        dangerNote: 'Aligned with Asha. Solid backup.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'asha_private_deal',
        label: 'Cut a quiet side deal',
        tone: 'dirty',
        detail: 'Tell them to spare us and ignore the rest.',
        dangerNote: 'Danger: clashes with Asha (values solidarity).',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'asha_shared_wall',
        label: 'Pump Wall',
        tone: 'protect',
        detail: 'Shared move (Trust 7+): heavy blow + blocks incoming damage.',
        dangerNote: 'Requires Trust 7+. No roll.',
        sharedMove: true,
        modes: ['menu', 'grid', 'cards'],
      },
    ],
    refusalLines: {
      dirty: '“I opened those gates once trusting a private order. Never again.”',
      deceptive: '“Say it in front of everyone or don’t say it at all.”',
    },
    genericRefusal: '“I’m not taking orders in the dark from you.”',
  },
  biscuit: {
    id: 'biscuit',
    name: 'Biscuit',
    role: 'Smell · Distract',
    personality: 'Filthy talking stray born from a child’s lie.',
    values: 'Kindness and promises.',
    dislikes: 'Cruelty, shouting, frightening him.',
    autonomousStyle: 'Barks swear words at uniforms, sniffs out hair oil and lies.',
    sharedMoveName: 'Good Boy Alibi',
    orders: [
      {
        id: 'biscuit_distract',
        label: 'Swear at their ankles',
        tone: 'kind',
        detail: 'Distracts the lead target (−2 nerve / off balance).',
        dangerNote: 'Aligned with Biscuit. Loves a fair ask.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'biscuit_bite',
        label: 'Go for the throat',
        tone: 'cruel',
        detail: 'Order Biscuit to snap viciously.',
        dangerNote: 'Danger: clashes with Biscuit (values kindness). Refused at low trust.',
        modes: ['menu', 'grid', 'cards'],
      },
      {
        id: 'biscuit_shared_alibi',
        label: 'Good Boy Alibi',
        tone: 'kind',
        detail: 'Shared move (Trust 7+): steals their composure & restores Milo’s nerve.',
        dangerNote: 'Requires Trust 7+. No roll.',
        sharedMove: true,
        modes: ['menu', 'grid', 'cards'],
      },
    ],
    refusalLines: {
      cruel: '“No. You want someone bitten, chew your own damn knuckles.”',
      aggressive: '“Stop shouting at me. I’m not a stick to throw.”',
    },
    genericRefusal: '“You broke the nice tone, painter. I’m sitting by the door.”',
  },
};

export interface RescueCharacterChoice {
  actor: 'nira' | 'biscuit';
  id: string;
  label: string;
  detail: string;
  effectText: string;
  outcome: 'nira_pulled_out' | 'bargained';
  trustDelta: Partial<Record<CompanionId, number>>;
  lawDelta: number;
  debtDelta: number;
}

/** Part 3: If Milo is hit again at 0 Composure, run a short playable scene as Nira OR Biscuit. */
export const RESCUE_SCENES: RescueCharacterChoice[] = [
  {
    actor: 'nira',
    id: 'nira_bluff_claim',
    label: 'Nira: Flash her legal claims card and demand a witness list',
    detail: 'Nira steps squarely in front of Milo. “He’s my client. You log him, you log the dead man’s file too.”',
    effectText: 'Nira +1 · Pulls Milo clear cleanly.',
    outcome: 'nira_pulled_out',
    trustDelta: { nira: 1 },
    lawDelta: 0,
    debtDelta: 0,
  },
  {
    actor: 'nira',
    id: 'nira_cut_deal',
    label: 'Nira: Promise More he never saw Milo’s face until noon',
    detail: 'Nira steers Milo past the dripping landing while More turns toward the dry wall.',
    effectText: 'Safe exit · Law −1 · Debt +1.',
    outcome: 'bargained',
    trustDelta: { nira: 0 },
    lawDelta: -1,
    debtDelta: 1,
  },
  {
    actor: 'biscuit',
    id: 'biscuit_swear_crowd',
    label: 'Biscuit: Curse out the senior officer in plain human English',
    detail: 'Biscuit drops on his haunches and recites Brant-Sato’s hair-oil smell and three dirty words loud enough to wake the street. Everyone freezes long enough to drag Milo clear.',
    effectText: 'Biscuit +1 · Zero Debt · Pure Veyra Quay.',
    outcome: 'nira_pulled_out',
    trustDelta: { biscuit: 1 },
    lawDelta: 0,
    debtDelta: 0,
  },
  {
    actor: 'biscuit',
    id: 'biscuit_steal_folder',
    label: 'Biscuit: Snatch the loose cap or folder and bolt down the stairs',
    detail: 'Biscuit takes off with the man’s ribboned cap in his teeth. Both uniforms chase the dog halfway down before realizing Milo’s gone.',
    effectText: 'Clean escape · Law −1 · Biscuit +1.',
    outcome: 'bargained',
    trustDelta: { biscuit: 1 },
    lawDelta: -1,
    debtDelta: 0,
  },
];
