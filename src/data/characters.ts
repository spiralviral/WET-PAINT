import type { Skills, TrustMap } from '../types/game';

export interface ProtagonistDef {
  id: 'milo';
  name: string;
  age: number;
  role: string;
  city: string;
  summary: string;
  heritageNote: string;
  wants: string;
  needs: string;
  skills: Skills;
  maxComposure: number;
  initialTrust: TrustMap;
}

export const PROTAGONIST: ProtagonistDef = {
  id: 'milo',
  name: 'Milo Okafor',
  age: 34,
  role: 'Painter and sometime sign-writer',
  city: 'Veyra Quay',
  heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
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
  heritageNote: string;
  trustKey?: keyof TrustMap;
  inOpeningSlice: boolean;
}

export const CAST: CastProfile[] = [
  {
    id: 'nira',
    name: 'Aoife Mensah',
    role: 'Legal claims worker, 32',
    note: 'Works claims for flood families. Her brother Idris is officially twelve years dead. Joins scripted scenes and takes no party slot.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    trustKey: 'nira',
    inOpeningSlice: true,
  },
  {
    id: 'kamat',
    name: 'Pavel Costa',
    role: 'Night clerk (deceased)',
    note: 'Found the original register. Dead on the bare floor of 19 Orison Quay in pale foundry mud.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: true,
  },
  {
    id: 'more',
    name: 'Civic Warden Rafael Zhang',
    role: 'Orison Quay beat',
    note: 'Senior officer at the door. Follows Deputy Registrar Elias Ndlovu’s stamp unless someone gives him a reason not to.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: true,
  },
  {
    id: 'jadhav',
    name: 'Civic Warden Samir Petrov',
    role: 'Junior Civic Warden',
    note: 'Sweating through the dark composite weave of his Civic Police uniform. Watches the stairs and counts months to his transfer.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: true,
  },
  {
    id: 'anu',
    name: 'Dr. Noor Oliveira',
    role: 'Milo’s doctor',
    note: 'Not a fighter. Her missed call sits on the cracked phone screen at 7:00 AM.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: true,
  },
  {
    id: 'kale',
    name: 'Inspector Sofia Diallo',
    role: 'Companion (Chapter 1)',
    note: 'Dry and exact. Values evidence and law. Notices if the ledger page goes missing.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    trustKey: 'kale',
    inOpeningSlice: false,
  },
  {
    id: 'philo',
    name: 'Aunty Mina Alvarez',
    role: 'Licensed night-room owner (Chapter 1)',
    note: 'Runs The Lattice Room and every argument in it. Values honesty.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    trustKey: 'philo',
    inOpeningSlice: false,
  },
  {
    id: 'latch',
    name: 'Kofi Sokolov (Latch)',
    role: 'Smuggler (Chapter 2)',
    note: 'Talks too fast. Values loyalty and freedom.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    trustKey: 'latch',
    inOpeningSlice: false,
  },
  {
    id: 'asha',
    name: 'Yuki Baptiste',
    role: 'Former pump operator (Chapter 2)',
    note: 'Values solidarity.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    trustKey: 'asha',
    inOpeningSlice: false,
  },
  {
    id: 'biscuit',
    name: 'Biscuit',
    role: 'Talking stray (Chapter 2)',
    note: 'Born from a child’s lie. Values kindness and promises.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    trustKey: 'biscuit',
    inOpeningSlice: false,
  },
  {
    id: 'zoya',
    name: 'Lena Haddad',
    role: 'Trumpeter and eyewitness, 29',
    note: 'Saw Deputy Registrar Ndlovu carrying something heavy on the roofline.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: true,
  },
  {
    id: 'pillai',
    name: 'Bastian Nguyen',
    role: 'Lodger and tenant above the Night Pharmacy Arcade',
    note: 'Cannot say anything untrue. Pays in exact change.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: false,
  },
  {
    id: 'kabir',
    name: 'Idris Mensah',
    role: 'Map surveyor; Aoife’s brother',
    note: 'Officially twelve years dead. In truth, hiding with the Saltline Terraces survivors.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: false,
  },
  {
    id: 'sable',
    name: 'Regional Registrar Marek Okoye',
    role: 'Regional Registrar, Global Civic Registry',
    note: 'Signed the false resident list and uses the Compact’s global record system to make it appear true.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: false,
  },
  {
    id: 'brant',
    name: 'Deputy Registrar Elias Ndlovu',
    role: 'Deputy Registrar and Civic Police liaison',
    note: 'Killed Pavel Costa and controls the local enforcement team.',
    heritageNote: 'Mixed-ancestry family history with multiple migration routes; the public name does not define the person’s full lineage.',
    inOpeningSlice: false,
  },
];