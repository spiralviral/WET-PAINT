import type { Skills, TrustMap } from '../types/game';

export interface ProtagonistDef {
  id: 'milo';
  name: string;
  age: number;
  role: string;
  city: string;
  summary: string;
  wants: string;
  needs: string;
  skills: Skills;
  maxComposure: number;
  initialTrust: TrustMap;
}

export const PROTAGONIST: ProtagonistDef = {
  id: 'milo',
  name: 'Milo D’Souza',
  age: 34,
  role: 'Painter and sometime sign-writer',
  city: 'Kajal Bunder',
  summary: 'Sees what has been painted over. Cannot say a plain thing when a better one is available.',
  wants: 'Last night erased.',
  needs: 'To become someone whose word holds.',
  skills: {
    eye: 4,
    mouth: 3,
    hands: 1,
    legs: 0,
  },
  maxComposure: 10,
  initialTrust: {
    nira: 4,
    kale: 4,
    philo: 4,
    latch: 4,
    asha: 4,
    biscuit: 4,
  },
};

export interface CastProfile {
  id: string;
  name: string;
  role: string;
  note: string;
  trustKey?: keyof TrustMap;
  inOpeningSlice: boolean;
}

export const CAST: CastProfile[] = [
  {
    id: 'nira',
    name: 'Nira Sawant',
    role: 'Legal claims worker, 32',
    note: 'Works claims for flood families. Her brother Kabir is officially twelve years dead. Joins scripted scenes and takes no party slot.',
    trustKey: 'nira',
    inOpeningSlice: true,
  },
  {
    id: 'kamat',
    name: 'Harish Kamat',
    role: 'Night clerk (deceased)',
    note: 'Found the original register. Dead on the bare floor of 19 Tank Bunder in pale foundry mud.',
    inOpeningSlice: true,
  },
  {
    id: 'more',
    name: 'Constable More',
    role: 'Tank Bunder beat',
    note: 'Senior officer at the door. Follows Deputy Brant’s stamp unless someone gives him a reason not to.',
    inOpeningSlice: true,
  },
  {
    id: 'jadhav',
    name: 'Constable Jadhav',
    role: 'Junior constable',
    note: 'Sweating through his khakis. Watches the stairs and counts months to his transfer.',
    inOpeningSlice: true,
  },
  {
    id: 'anu',
    name: 'Dr. Anu',
    role: 'Milo’s doctor',
    note: 'Not a fighter. Her missed call sits on the cracked phone screen at 7:00 AM.',
    inOpeningSlice: true,
  },
  {
    id: 'kale',
    name: 'Inspector Irawati Kale',
    role: 'Companion (Chapter 1)',
    note: 'Dry and exact. Values evidence and law. Notices if the ledger page goes missing.',
    trustKey: 'kale',
    inOpeningSlice: false,
  },
  {
    id: 'philo',
    name: 'Aunty Philo',
    role: 'Permit room owner (Chapter 1)',
    note: 'Runs a permit room and every argument in it. Values honesty.',
    trustKey: 'philo',
    inOpeningSlice: false,
  },
  {
    id: 'latch',
    name: 'Latch',
    role: 'Smuggler (Chapter 2)',
    note: 'Talks too fast. Values loyalty and freedom.',
    trustKey: 'latch',
    inOpeningSlice: false,
  },
  {
    id: 'asha',
    name: 'Asha Gawde',
    role: 'Former pump operator (Chapter 2)',
    note: 'Values solidarity.',
    trustKey: 'asha',
    inOpeningSlice: false,
  },
  {
    id: 'biscuit',
    name: 'Biscuit',
    role: 'Talking stray (Chapter 2)',
    note: 'Born from a child’s lie. Values kindness and promises.',
    trustKey: 'biscuit',
    inOpeningSlice: false,
  },
];
