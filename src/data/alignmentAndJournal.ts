import type { CompanionId } from './companions';
import type { CompanionStatus, Flags, PartyMode, PocketItem, SkillKey, TraitKey } from '../types/game';

export interface FiveLieDef {
  id: 'room19' | 'brother' | 'sober' | 'mural' | 'disappear';
  chapter: number;
  pocketId: string;
  flag: keyof Flags;
  shortTitle: string;
  lieQuote: string;
  effectText: string;
  confessLabel: string;
  confessOutcomeText: string;
  honestyDelta: number;
  mercyDelta?: number;
  selfDelta?: number;
  trustDelta?: Partial<Record<CompanionId, number>>;
}

/** Exact five lies and confessions from story.md (Parts 1, 2, 3). */
export const FIVE_LIES: FiveLieDef[] = [
  {
    id: 'room19',
    chapter: 1,
    pocketId: 'lie_room19',
    flag: 'room_confessed',
    shortTitle: 'Studio at 19 Orison Quay',
    lieQuote: '“I’ve got a studio at 19 Orison Quay.”',
    effectText: 'The room exists, with a dead clerk in it.',
    confessLabel: 'Tell Nira there was never a studio',
    confessOutcomeText: 'Honesty +2 · Nira +2 · Room fades tonight with any clue still inside.',
    honestyDelta: 2,
    trustDelta: { nira: 2 },
  },
  {
    id: 'brother',
    chapter: 2,
    pocketId: 'lie_brother',
    flag: 'brother_confessed',
    shortTitle: 'Kabir looked fine',
    lieQuote: '“I saw your brother. He looked fine.”',
    effectText: 'A smiling, unblinking Kabir appears in the city.',
    confessLabel: 'Tell Nira you never saw Kabir',
    confessOutcomeText: 'Honesty +2 · Mercy +1 · The false Kabir runs like wet paint.',
    honestyDelta: 2,
    mercyDelta: 1,
    trustDelta: { nira: 1 },
  },
  {
    id: 'sober',
    chapter: 3,
    pocketId: 'lie_sober',
    flag: 'drink_confessed',
    shortTitle: 'Ninety days off drink',
    lieQuote: '“I’ve been off the drink for months.”',
    effectText: 'A rested, charming Better Milo arrives.',
    confessLabel: 'Admit you haven’t been off it at all',
    confessOutcomeText: 'Honesty +2 · Self +1 · The double loses his outline. It does not make Milo sober.',
    honestyDelta: 2,
    selfDelta: 1,
  },
  {
    id: 'mural',
    chapter: 4,
    pocketId: 'lie_mural',
    flag: 'mural_confessed',
    shortTitle: 'Restored the flood mural',
    lieQuote: '“I restored the flood mural.”',
    effectText: 'The official version gains Milo’s brushwork.',
    confessLabel: 'Admit you never touched that wall',
    confessOutcomeText: 'Honesty +2 · Nira +1 · The true register comes out whole.',
    honestyDelta: 2,
    trustDelta: { nira: 1 },
  },
  {
    id: 'disappear',
    chapter: 5,
    pocketId: 'lie_disappear',
    flag: 'disappear_confessed',
    shortTitle: 'Not the type who disappears',
    lieQuote: '“I’m not the type who disappears.”',
    effectText: 'Milo’s own name joins the erased list.',
    confessLabel: 'Tell Nira you wanted to disappear all along',
    confessOutcomeText: 'Honesty +2 · Frees the last lie slot. Confession undoes the magic, not the hurt.',
    honestyDelta: 2,
    trustDelta: { nira: 1 },
  },
];

export interface NightComedownDef {
  nightId: 'cocaine' | 'mushrooms' | 'mdma' | 'lsd' | 'dmt';
  label: string;
  colourLabel: string;
  skillPenalty: SkillKey;
  burden: PocketItem;
}

/** Exact five nights and comedown burdens (Part 2 + Part 3 Ten Pockets). */
export const COMEDOWN_BURDENS: NightComedownDef[] = [
  {
    nightId: 'cocaine',
    label: 'Ch. 1 Night: Cocaine',
    colourLabel: 'Acid yellow',
    skillPenalty: 'mouth',
    burden: {
      id: 'burden_comedown_cocaine',
      name: 'Comedown: Mean flat dawn',
      kind: 'burden',
      description: 'Clenched jaw, numb gums, raw nerves. Fills 1 pocket until food and rest. (Self −1, Mouth −2 next fight.)',
      droppable: false,
      slots: 1,
      source: 'Cocaine night',
    },
  },
  {
    nightId: 'mushrooms',
    label: 'Ch. 2 Night: Mushrooms',
    colourLabel: 'Moss green',
    skillPenalty: 'legs',
    burden: {
      id: 'burden_comedown_mushrooms',
      name: 'Comedown: Heavy limbs',
      kind: 'burden',
      description: 'Breathing walls and a turning stomach. Fills 1 pocket until rest. (Self −1, Legs −2 next fight.)',
      droppable: false,
      slots: 1,
      source: 'Mushrooms night',
    },
  },
  {
    nightId: 'mdma',
    label: 'Ch. 3 Night: MDMA',
    colourLabel: 'Rose',
    skillPenalty: 'hands',
    burden: {
      id: 'burden_comedown_mdma',
      name: 'Comedown: Hollow Tuesday',
      kind: 'burden',
      description: 'Warmth drained out, teeth sore from grinding. Fills 1 pocket until rest. (Self −1, Hands −2 next fight.)',
      droppable: false,
      slots: 1,
      source: 'MDMA night',
    },
  },
  {
    nightId: 'lsd',
    label: 'Ch. 4 Night: LSD',
    colourLabel: 'Electric blue',
    skillPenalty: 'eye',
    burden: {
      id: 'burden_comedown_lsd',
      name: 'Comedown: No sleep, looping walls',
      kind: 'burden',
      description: 'Hours refuse to settle and paint layers bleed through plaster. Fills 1 pocket until rest. (Self −1, Eye −2 next fight.)',
      droppable: false,
      slots: 1,
      source: 'LSD night',
    },
  },
  {
    nightId: 'dmt',
    label: 'Ch. 5 Night: DMT',
    colourLabel: 'Every colour',
    skillPenalty: 'mouth',
    burden: {
      id: 'burden_comedown_dmt',
      name: 'Comedown: No good words left',
      kind: 'burden',
      description: 'Geometry still hangs behind closed eyes. Fills 1 pocket until rest. (Self −1, Mouth −2 next fight.)',
      droppable: false,
      slots: 1,
      source: 'DMT night',
    },
  },
];

export const PARTY_MODE_META: Record<
  PartyMode,
  {
    label: string;
    shortRule: string;
    detail: string;
    maxSlots: number;
  }
> = {
  two: {
    label: 'Two companions (Trio)',
    shortRule: '2× trust gains & losses',
    detail: 'Closer bonds, sharper quarrels. Nira joins scripted scenes and takes no slot.',
    maxSlots: 2,
  },
  three: {
    label: 'Three companions (Party of four)',
    shortRule: 'Extra action · 1 objects (−1 trust)',
    detail: 'More combat options and more conflict. After each major choice, one companion objects and loses 1 trust.',
    maxSlots: 3,
  },
  rotating: {
    label: 'Rotating recruits',
    shortRule: 'Benched companions −1 trust/chapter',
    detail: 'Swap freely between chapters, but anyone left out notices and drops 1 trust.',
    maxSlots: 2,
  },
};

export const RECRUITABLE_COMPANIONS: CompanionId[] = ['kale', 'philo', 'latch', 'asha', 'biscuit'];

/** Plain-word attitude summary for Milo's six traits (−10 to +10). */
export function getTraitAttitudeWords(key: TraitKey, value: number): string {
  switch (key) {
    case 'law':
      if (value >= 5) return 'By the stamped book';
      if (value >= 2) return 'Favours clean procedure';
      if (value >= 0) return 'Cautious around uniforms';
      if (value >= -2) return 'Bending rules (Chaos)';
      if (value >= -5) return 'Cutting corners (Chaos)';
      return 'Wrecking the system (Chaos)';
    case 'good':
      if (value >= 5) return 'Protects strangers first';
      if (value >= 2) return 'Leaning decent';
      if (value >= 0) return 'Unsettled, undecided';
      if (value >= -2) return 'Selfish streak (Evil)';
      if (value >= -5) return 'Cold when it pays (Evil)';
      return 'Cruel without excuse (Evil)';
    case 'honesty':
      if (value >= 5) return 'Plain speech, paid in full';
      if (value >= 2) return 'Trying to tell it straight';
      if (value >= 0) return 'Still hedging corners';
      if (value >= -2) return 'Polishing small lies';
      if (value >= -5) return 'Inventing stories to survive';
      return 'Buried under his own ink';
    case 'mercy':
      if (value >= 5) return 'Leaves people a way home';
      if (value >= 2) return 'Slow to finish someone off';
      if (value >= 0) return 'Even-handed so far';
      if (value >= -2) return 'Hard-edged when cornered';
      if (value >= -5) return 'Unforgiving';
      return 'No soft exits left';
    case 'greed':
      if (value >= 5) return 'Eyes on the Registrar’s chair';
      if (value >= 2) return 'Counts what a favour buys';
      if (value >= 0) return 'Broke, not grasping';
      if (value >= -2) return 'Travels light';
      if (value >= -5) return 'Turns down dirty payouts';
      return 'Gives away what he needs';
    case 'self':
      if (value >= 5) return 'Steady hands, clear morning';
      if (value >= 2) return 'Holding the line';
      if (value >= 0) return 'Tired, still upright';
      if (value >= -2) return 'Slipping toward last night';
      if (value >= -5) return 'Chasing the spin';
      return 'Out on the ledge';
  }
}

export function getTrustBandLabel(score: number): string {
  if (score === 0) return 'Broken (0)';
  if (score === 1) return 'Warning (1)';
  if (score === 2) return 'Shaky · May refuse (2)';
  if (score <= 6) return 'Usually obeys (3–6)';
  return 'Shared move (7+)';
}

export function getCharacterAttitudeWords(
  id: CompanionId,
  trust: number,
  status: CompanionStatus,
  inParty: boolean
): string {
  if (status === 'betrayed') {
    const map: Record<CompanionId, string> = {
      nira: 'Closed her file on him. Returned his shirt without a note.',
      kale: 'Took the case straight to Sable for protection.',
      philo: 'Traded names to keep her licensed-room licence.',
      latch: 'Sold the storm-drain route before sunrise.',
      asha: 'Turned the Saltline Terraces residents against Milo.',
      biscuit: 'Frightened off — ran straight toward Sable’s steps.',
    };
    return map[id];
  }
  if (status === 'left') {
    const map: Record<CompanionId, string> = {
      nira: 'Stepped back from the room. Refuses to sign under Milo’s name.',
      kale: 'Walked out over dirty evidence. Wants no part of this.',
      philo: 'Shut the licensed-room door after too many lies.',
      latch: 'Vanished down the service lane. Won’t be anyone’s bait.',
      asha: 'Left to speak to the residents without Milo.',
      biscuit: 'Sat by the gutter and refused to follow him.',
    };
    return map[id];
  }
  if (status === 'warned' || trust === 1) {
    const map: Record<CompanionId, string> = {
      nira: 'One sentence away from returning his shirt and cutting him loose.',
      kale: 'On edge. One more fabricated line and she files with Sable.',
      philo: 'Hand on the bolt. One more lie and the bar door shuts.',
      latch: 'Checking exits behind Milo’s back. Ready to sell the route.',
      asha: 'Quiet and furious. Ready to tell the residents to shut him out.',
      biscuit: 'Tail tucked, ears flat. Looking for a way out the alley.',
    };
    return map[id];
  }

  const benchTag = !inParty && id !== 'nira' ? ' (Left behind — watching closely.)' : '';
  if (trust >= 7) {
    const map: Record<CompanionId, string> = {
      nira: 'Stays by the stuck window. Still skeptical, still beside him.',
      kale: 'Backs him with badge and warrant. Shared move unlocked.',
      philo: 'Pours straight tea and guards his name. Shared move unlocked.',
      latch: 'Shares his bolt holes freely. Shared move unlocked.',
      asha: 'Stands square with Milo in the rain. Shared move unlocked.',
      biscuit: 'Believes Milo means what he says. Shared move unlocked.',
    };
    return map[id] + benchTag;
  }
  if (trust >= 5) {
    const map: Record<CompanionId, string> = {
      nira: 'Warming slowly, still checks every timestamp twice.',
      kale: 'Respects clean work. Keeps her notes tight beside his.',
      philo: 'Lets him sit past closing. Watches if his hands shake.',
      latch: 'Talks fast, shares half his exits, likes Milo’s nerve.',
      asha: 'Plainspoken ally. Wants the residents asked before deals.',
      biscuit: 'Trots close by his heels. Expects promises kept.',
    };
    return map[id] + benchTag;
  }
  if (trust >= 3) {
    const map: Record<CompanionId, string> = {
      nira: 'Guarded. Working the case together, not trusting the man.',
      kale: 'Dry and exact. Follows clean orders, watches for shortcuts.',
      philo: 'Blunt. Keeps a mental tab on every excuse he drops.',
      latch: 'Cautious smuggler. Plays along while the exit looks clear.',
      asha: 'Measuring whether Milo listens or just orders.',
      biscuit: 'Curious and filthy. Staying for scraps and fair tone.',
    };
    return map[id] + benchTag;
  }
  const map: Record<CompanionId, string> = {
    nira: 'Cold and watchful. Won’t vouch for his story.',
    kale: 'Unimpressed. Refuses anything that smudges evidence.',
    philo: 'Wary. Doesn’t believe the sober talk.',
    latch: 'Restless. Won’t play bait for a stranger.',
    asha: 'Suspicious of quiet side deals behind her back.',
    biscuit: 'Keeps a safe metre away. Watches his hands.',
  };
  return map[id] + benchTag;
}

export interface CompanionWarningDef {
  companionId: CompanionId;
  kind: 'leave' | 'betray';
  title: string;
  line: string;
  secretHint: string;
  promiseLabel: string;
  dismissLabel: string;
}

/** Mandatory warning scenes fired at Trust 1 before anyone leaves or betrays. */
export const COMPANION_WARNING_SCENES: Record<CompanionId, CompanionWarningDef> = {
  nira: {
    companionId: 'nira',
    kind: 'leave',
    title: 'Warning: Nira packs the file',
    line: '“One more story I have to explain away and I’m handing your shirt back on the landing. Don’t waste a clean page pretending.”',
    secretHint: 'Nira keeps her own investigation and is nobody’s reward.',
    promiseLabel: 'Promise straight truth from here (Honesty +1, keep at Trust 2)',
    dismissLabel: 'Brush her off (Nira pulls away)',
  },
  kale: {
    companionId: 'kale',
    kind: 'betray',
    title: 'Warning: Kale closes her notebook',
    line: '“Keep hiding evidence and I stop pretending you’re a witness. One more push and I take the whole file straight to Registrar Sable.”',
    secretHint: 'Secret: Inspector Kale-Mbaye signed the false list years ago.',
    promiseLabel: 'Hand the evidence over clean (Law +1, keep at Trust 2)',
    dismissLabel: 'Tell her to mind her badge (Kale goes to Sable)',
  },
  philo: {
    companionId: 'philo',
    kind: 'betray',
    title: 'Warning: Philo reaches for the shutter',
    line: '“Two cheap lies and my door shuts. Push me once more and I buy my licence back with the names in your coat.”',
    secretHint: 'Secret: Aunty Philo Mensah-Lobo informs to keep her licensed-room licence.',
    promiseLabel: 'Tell her one plain truth (Honesty +1, keep at Trust 2)',
    dismissLabel: 'Talk past her (Philo shuts the door / informs)',
  },
  latch: {
    companionId: 'latch',
    kind: 'betray',
    title: 'Warning: Latch checks the back stairs',
    line: '“Don’t look at me like spare bait, painter. One more shady move and I sell your route before the rain stops.”',
    secretHint: 'Secret: Latch took money to deliver a survivor who never came back.',
    promiseLabel: 'Promise the refuge stays secret (Good +1, keep at Trust 2)',
    dismissLabel: 'Shrug him off (Latch sells the route)',
  },
  asha: {
    companionId: 'asha',
    kind: 'betray',
    title: 'Warning: Asha steps toward the residents',
    line: '“You start cutting quiet deals behind the terrace blocks’ back and I turn every last door shut on you myself.”',
    secretHint: 'Secret: Asha opened the floodgates, believing the terrace blocks were empty.',
    promiseLabel: 'Let the residents decide next time (Mercy +1, keep at Trust 2)',
    dismissLabel: 'Keep it quiet (Asha turns them away)',
  },
  biscuit: {
    companionId: 'biscuit',
    kind: 'betray',
    title: 'Warning: Biscuit backs into the gutter',
    line: '“Keep snapping at me and I’m gone. Sable’s clerks drop wet biscuits and don’t shout. Say something honest or don’t whistle.”',
    secretHint: 'Secret: The child who said Biscuit could talk is on the erased list.',
    promiseLabel: 'Kneel down and apologise plainly (Good +1, keep at Trust 2)',
    dismissLabel: 'Wave him off (Biscuit runs to Sable)',
  },
};

export const COMPANION_CONFRONT_LINES: Record<CompanionId, { prompt: string; winText: string; failText: string }> = {
  nira: {
    prompt: 'Admit one thing she doesn’t want to hear without softening the edges.',
    winText: 'Nira listens without interrupting. She doesn’t smile, but she puts your name back on the margin.',
    failText: '“Still rehearsing your excuses, Milo. Try again when it sounds plain.”',
  },
  kale: {
    prompt: 'State the truth about the stamped page and who really had the key.',
    winText: 'Kale sets her pen straight. “Fine. One clean page at a time.”',
    failText: '“Not enough for a docket. Come back with proof.”',
  },
  philo: {
    prompt: 'Confess the lie you told at her counter in front of the mirror.',
    winText: 'Philo slides a glass of plain water down the bar. “Sit. Don’t waste it.”',
    failText: '“My licence is hanging by thread. Save the theatre.”',
  },
  latch: {
    prompt: 'Own up to leaving him exposed and name the real exit cost.',
    winText: 'Latch exhales through his teeth. “Alright. One bolt hole left.”',
    failText: '“Nice speech. Doesn’t keep Sable’s runners off my stairs.”',
  },
  asha: {
    prompt: 'Say out loud that the decision belongs to the people behind the hoardings.',
    winText: 'Asha nods once. “Then stand where they can see your face.”',
    failText: '“Words don’t lift a pump gate. Prove it.”',
  },
  biscuit: {
    prompt: 'Tell him plain that you’re sorry and you believe he’s real.',
    winText: 'Biscuit sniffs once and curses the rain. He trots back to your cuff.',
    failText: '“Nope. Still sounds like you want a favour.”',
  },
};

export const COMPANION_CHOICE_COMMENTS: Record<
  CompanionId,
  Partial<Record<'law_down' | 'law_up' | 'good_up' | 'good_down' | 'honesty_up' | 'honesty_down' | 'mercy_up' | 'greed_up' | 'self_down', string>>
> = {
  nira: {
    honesty_up: '“That sounded plain for once. Keep doing that.”',
    honesty_down: '“Don’t polish it for my benefit. I read files for a living.”',
    good_up: '“Decent choice. Still doesn’t explain Room 19.”',
    law_down: '“Watch the mess you leave on the landing.”',
    mercy_up: '“Clean of you. He didn’t deserve to lie bare on the boards.”',
  },
  kale: {
    law_up: '“Finally, someone who understands a timestamp.”',
    law_down: '“Off-book shortcuts turn witnesses into suspects, D’Souza.”',
    honesty_up: '“Logged. Straight answers save us both an hour.”',
    honesty_down: '“I can hear a thin story from the stairwell.”',
    greed_up: '“Keep your eyes off anything that belongs in evidence.”',
  },
  philo: {
    honesty_up: '“Good. Cheap lies go sour faster than cheap gin.”',
    honesty_down: '“That’s one mark on the slate, Milo. Don’t make it two.”',
    self_down: '“You’re chasing the spin again. Drink some water.”',
    mercy_up: '“Kindness costs nothing before noon.”',
  },
  latch: {
    law_down: '“Smart. Uniforms only ever slow down the exit.”',
    law_up: '“Careful handing stamps to people who eat names.”',
    good_up: '“Alright, you’ve got a spine under that paint.”',
    good_down: '“Cold move. Just don’t turn it toward my stairs.”',
    greed_up: '“Take too much and someone notices the weight.”',
  },
  asha: {
    mercy_up: '“People remember who left them a dry corner.”',
    good_up: '“Ask the room first next time too. That’s how solidarity works.”',
    good_down: '“Private shortcuts are how the terrace blocks flooded.”',
    law_up: '“Careful whose signature you trust.”',
    honesty_up: '“Say it out in the open where everyone can hear.”',
  },
  biscuit: {
    good_up: '“Good human. Maybe I won’t swear at your shoes today.”',
    good_down: '“Ugh. Smells like Deputy Registrar Elias Brant-Sato’s hair oil.”',
    mercy_up: '“Fair’s fair. Even dead blokes deserve a sheet.”',
    honesty_up: '“Ooh, real words. Heavy ones.”',
    law_down: '“Careful — uniforms kick first and write later.”',
  },
};
