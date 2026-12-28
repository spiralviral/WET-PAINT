import type {
  Chapter5BetrayalCompanionId,
  Chapter5BetrayalResponse,
} from '../types/chapter5Betrayals';

export interface Chapter5BetrayalChoiceDef {
  id: Chapter5BetrayalResponse;
  label: string;
  response: string;
}

export interface Chapter5BetrayalDef {
  companionId: Chapter5BetrayalCompanionId;
  flag: string;
  title: string;
  location: string;
  staging: string;
  dialogue: string;
  consequence: string;
  choices: [Chapter5BetrayalChoiceDef, Chapter5BetrayalChoiceDef];
}

export const CHAPTER5_BETRAYAL_ORDER: Chapter5BetrayalCompanionId[] = [
  'kale',
  'philo',
  'latch',
  'asha',
  'biscuit',
];

export const CHAPTER5_BETRAYALS: Record<Chapter5BetrayalCompanionId, Chapter5BetrayalDef> = {
  kale: {
    companionId: 'kale',
    flag: 'ch5_kale_betrayed',
    title: 'The Docket Changes Hands',
    location: 'Koru Bellhouse · Clerk’s arch',
    staging: 'Sofia Diallo keeps one hand on the case file while an Okoye clerk waits beneath the arch with a dry docket and a coat folded over one arm.',
    dialogue: '“I signed the list. I know exactly what is on it. But if I stay beside you, I lose the badge, the file and the only protection I have left. Registrar Okoye will keep the case intact.” She gives the file to the clerk.',
    consequence: 'The case and Diallo’s signed statement pass into Okoye’s custody. She leaves the active party.',
    choices: [
      { id: 'call_after', label: 'Tell her the file belongs to the people named in it', response: '“Then put their names in the record,” you call. Diallo does not turn.' },
      { id: 'stay_silent', label: 'Let the docket pass without another plea', response: 'You watch the clerk close the docket around her statement.' },
    ],
  },
  philo: {
    companionId: 'philo',
    flag: 'ch5_philo_betrayed',
    title: 'The Licence on the Table',
    location: 'Koru Bellhouse · Licensed-room stair',
    staging: 'Aunty Mina Alvarez stands beside a licensing envelope. The clerk has brought a renewal form; the names from your coat are written on its reverse.',
    dialogue: '“I kept that room open for people who had nowhere else. They can close it tomorrow. I can give them names tonight and keep the licence. I know what that makes me.” She slides the list across.',
    consequence: 'The resident names are traded for Mina’s licence protection. She leaves the active party.',
    choices: [
      { id: 'call_after', label: 'Ask her to leave the residents out of the bargain', response: '“They trusted your door,” you say. Mina folds the licence into her coat.' },
      { id: 'stay_silent', label: 'Do not ask her to risk the room again', response: 'The envelope disappears under Mina’s arm. The names remain on the clerk’s copy.' },
    ],
  },
  latch: {
    companionId: 'latch',
    flag: 'ch5_latch_betrayed',
    title: 'The Route for Sale',
    location: 'Koru Bellhouse · Service stair',
    staging: 'Kofi Sokolov waits at the service stair with rainwater running from his cuffs. An Okoye runner holds a folded plan of the underdrain route.',
    dialogue: '“There was money on the table and the route was already in my head. I told myself it was only a way through. They wanted the way in.” Latch hands over the route.',
    consequence: 'The storm-drain route is exposed to Okoye’s people. Latch leaves the active party.',
    choices: [
      { id: 'call_after', label: 'Ask him which part of the route he sold', response: '“The part you showed me,” Latch says. He keeps walking.' },
      { id: 'stay_silent', label: 'Keep the refuge names out of the argument', response: 'You let the folded plan leave with him.' },
    ],
  },
  asha: {
    companionId: 'asha',
    flag: 'ch5_asha_betrayed',
    title: 'The Doors Close',
    location: 'Koru Bellhouse · Saltline steps',
    staging: 'Yuki Baptiste stands between the residents and the last open stair. She is not shouting. The people behind her have stopped moving.',
    dialogue: '“They already waited twelve years for people who said they knew what was best. I made one private decision once. I will not let you make another one for them.” She turns the residents away from Milo.',
    consequence: 'The Saltline residents refuse Milo’s approach at the steps. Yuki leaves the active party.',
    choices: [
      { id: 'call_after', label: 'Tell the residents the decision is theirs', response: '“You do not owe me a door,” you say. Yuki keeps the line closed.' },
      { id: 'stay_silent', label: 'Let the residents decide without another speech', response: 'You stop at the bottom step as the crowd turns away.' },
    ],
  },
  biscuit: {
    companionId: 'biscuit',
    flag: 'ch5_biscuit_betrayed',
    title: 'The Clerk Has Biscuits',
    location: 'Koru Bellhouse · Clerk’s entrance',
    staging: 'Biscuit stands beside two Registry clerks. One has put a damp biscuit on the stone and is waiting without raising his voice.',
    dialogue: '“They don’t shout. They don’t tell me I’m only a lie. They said there’s a name on their list for the kid who made me.” Biscuit takes the biscuit and follows them.',
    consequence: 'Biscuit runs to Okoye’s clerks. He is no longer beside Milo when the roll is read.',
    choices: [
      { id: 'call_after', label: 'Call his name once and apologise', response: '“I should have listened,” you call. Biscuit looks back, then follows the clerk.' },
      { id: 'stay_silent', label: 'Let him go without frightening him again', response: 'You do not whistle. Biscuit disappears through the clerk’s entrance.' },
    ],
  },
};
