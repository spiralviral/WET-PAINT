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
  name: 'Milo D’Souza-Kim',
  age: 34,
  role: 'Painter and sometime sign-writer',
  city: 'Veyra Quay',
  heritageNote: 'D’Souza and Kim family lines; one of many interwoven multi-ancestry lineages in Veyra Quay.',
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
    name: 'Nira Sawant-Bello',
    role: 'Legal claims worker, 32',
    note: 'Works claims for flood families. Her brother Kabir is officially twelve years dead. Joins scripted scenes and takes no party slot.',
    heritageNote: 'Sawant and Bello family lines; Nira’s family history crosses multiple migration routes.',
    trustKey: 'nira',
    inOpeningSlice: true,
  },
  {
    id: 'kamat',
    name: 'Harish Kamat-Morales',
    role: 'Night clerk (deceased)',
    note: 'Found the original register. Dead on the bare floor of 19 Orison Quay in pale foundry mud.',
    heritageNote: 'Kamat and Morales family lines; a multi-ancestry Veyran resident.',
    inOpeningSlice: true,
  },
  {
    id: 'more',
    name: 'Civic Warden Teo More-Li',
    role: 'Orison Quay beat',
    note: 'Senior officer at the door. Follows Deputy Registrar Elias Brant-Sato’s stamp unless someone gives him a reason not to.',
    heritageNote: 'More and Li family lines; a multi-ancestry Veyran resident.',
    inOpeningSlice: true,
  },
  {
    id: 'jadhav',
    name: 'Civic Warden Amara Jadhav-Rossi',
    role: 'Junior Civic Warden',
    note: 'Sweating through the dark composite weave of his Civic Police uniform. Watches the stairs and counts months to his transfer.',
    heritageNote: 'Jadhav and Rossi family lines; a multi-ancestry Veyran resident.',
    inOpeningSlice: true,
  },
  {
    id: 'anu',
    name: 'Dr. Anu Alvarez-Patel',
    role: 'Milo’s doctor',
    note: 'Not a fighter. Her missed call sits on the cracked phone screen at 7:00 AM.',
    heritageNote: 'Alvarez and Patel family lines; a multi-ancestry Veyran resident.',
    inOpeningSlice: true,
  },
  {
    id: 'kale',
    name: 'Inspector Irawati Kale-Mbaye',
    role: 'Companion (Chapter 1)',
    note: 'Dry and exact. Values evidence and law. Notices if the ledger page goes missing.',
    heritageNote: 'Kale and Mbaye family lines; a multi-ancestry Veyran resident.',
    trustKey: 'kale',
    inOpeningSlice: false,
  },
  {
    id: 'philo',
    name: 'Aunty Philo Mensah-Lobo',
    role: 'Licensed night-room owner (Chapter 1)',
    note: 'Runs The Lattice Room and every argument in it. Values honesty.',
    heritageNote: 'Mensah and Lobo family lines; a multi-ancestry Veyran resident.',
    trustKey: 'philo',
    inOpeningSlice: false,
  },
  {
    id: 'latch',
    name: 'Ren Ito-Khan (Latch)',
    role: 'Smuggler (Chapter 2)',
    note: 'Talks too fast. Values loyalty and freedom.',
    heritageNote: 'Ito and Khan family lines; known publicly by the chosen name Latch.',
    trustKey: 'latch',
    inOpeningSlice: false,
  },
  {
    id: 'asha',
    name: 'Asha Gawde-Diallo',
    role: 'Former pump operator (Chapter 2)',
    note: 'Values solidarity.',
    heritageNote: 'Gawde and Diallo family lines; a multi-ancestry Veyran resident.',
    trustKey: 'asha',
    inOpeningSlice: false,
  },
  {
    id: 'biscuit',
    name: 'Biscuit',
    role: 'Talking stray (Chapter 2)',
    note: 'Born from a child’s lie. Values kindness and promises.',
    heritageNote: 'Not human: a talking stray created by a child’s lie.',
    trustKey: 'biscuit',
    inOpeningSlice: false,
  },
  {
    id: 'zoya',
    name: 'Zoya Rahman-Silva',
    role: 'Trumpeter and eyewitness, 29',
    note: 'Saw Deputy Registrar Brant-Sato carrying something heavy on the roofline.',
    heritageNote: 'Rahman and Silva family lines; a multi-ancestry Veyran resident.',
    inOpeningSlice: true,
  },
  {
    id: 'pillai',
    name: 'Ilyan Pillai-Nguyen',
    role: 'Lodger and tenant above the Night Pharmacy Arcade',
    note: 'Cannot say anything untrue. Pays in exact change.',
    heritageNote: 'Pillai and Nguyen family lines; an interwoven family identity within the global population.',
    inOpeningSlice: false,
  },
  {
    id: 'kabir',
    name: 'Kabir Sawant-Bello',
    role: 'Map surveyor; Nira’s brother',
    note: 'Officially twelve years dead. In truth, hiding with the Saltline Terraces survivors.',
    heritageNote: 'Sawant and Bello family lines; shares Nira’s multi-ancestry family history.',
    inOpeningSlice: false,
  },
  {
    id: 'sable',
    name: 'Regional Registrar Prakash Sable-Ng',
    role: 'Regional Registrar, Global Civic Registry',
    note: 'Signed the false resident list and uses the Compact’s global record system to make it appear true.',
    heritageNote: 'Sable and Ng family lines; a multi-ancestry Veyran resident.',
    inOpeningSlice: false,
  },
  {
    id: 'brant',
    name: 'Deputy Registrar Elias Brant-Sato',
    role: 'Deputy Registrar and Civic Police liaison',
    note: 'Killed Harish Kamat-Morales and controls the local enforcement team.',
    heritageNote: 'Brant and Sato family lines; a multi-ancestry Veyran resident.',
    inOpeningSlice: false,
  },
];