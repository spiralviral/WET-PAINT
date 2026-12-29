import type { DrainResidentId } from '../types/drainRescue';
import type { ResidentSetId } from '../types/seedVariations';

export type ResidentStatus = 'saved' | 'lost';
export type ResidentResponse = 'supported' | 'set_aside';

export interface SaltlineResidentProfile {
  id: string;
  slot: DrainResidentId;
  name: string;
  role: string;
  label: string;
  requestTitle: string;
  request: string;
  supportReaction: string;
  setAsideReaction: string;
  stairsSupported: string;
  stairsSetAside: string;
  stairsUnanswered: string;
}

export interface SaltlineResidentOutcome {
  profile: SaltlineResidentProfile;
  status: ResidentStatus;
  response: ResidentResponse | null;
}

const SETS: Record<ResidentSetId, readonly SaltlineResidentProfile[]> = {
  west_gate: [
    {
      id: 'amara_bell', slot: 'left', name: 'Amara Bell', role: 'pump operator',
      label: 'Amara Bell · pump operator',
      requestTitle: 'Test the residential pump before reopening it',
      request: '“Do not promise the whole district water. Let me test the pressure line and find which rooms the pump can actually serve.”',
      supportReaction: 'Amara puts the brass impeller key on the table. “Good. We test it before anyone signs for it.”',
      setAsideReaction: 'Amara closes her hand around the key. “Then do not tell anyone the water is safe.”',
      stairsSupported: 'Amara checks the pressure line beside the landing and helps keep the stair clear.',
      stairsSetAside: 'Amara is present, but keeps the pump key in her pocket and does not volunteer to help.',
      stairsUnanswered: 'Amara listens to the pipes behind the wall, waiting to see whether anyone will ask her.',
    },
    {
      id: 'tomas_imani', slot: 'middle', name: 'Tomas Imani', role: 'tram porter',
      label: 'Tomas Imani · tram porter',
      requestTitle: 'Test the escape route before sending people through',
      request: '“Show me the route first. I will not lead anyone down a stair you have not checked just because you need me to know the way.”',
      supportReaction: 'Tomas walks the route himself, counting each landing before he agrees to guide anyone.',
      setAsideReaction: 'Tomas steps away from the map. “Then find another person to lead them.”',
      stairsSupported: 'Tomas checks the stair edges and quietly directs people around the broken landing.',
      stairsSetAside: 'Tomas stays with the crowd but leaves the route-clearing to someone else.',
      stairsUnanswered: 'Tomas counts the steps from the bottom landing without offering to lead.',
    },
    {
      id: 'nadiya_costa', slot: 'right', name: 'Nadiya Costa', role: 'shopkeeper',
      label: 'Nadiya Costa · shopkeeper',
      requestTitle: 'Do not promise to erase everyone’s debts',
      request: '“Do not announce that every debt is forgiven. Ask what people can afford, and let us decide what is fair between us.”',
      supportReaction: 'Nadiya turns the brass change tray upright. “Then we can start with the real numbers.”',
      setAsideReaction: 'Nadiya turns the tray face down. “I will keep my own accounts. Do not speak for my customers.”',
      stairsSupported: 'Nadiya brings her change tray to the steps and asks each family what they actually need.',
      stairsSetAside: 'Nadiya stands apart from the public statements and keeps her own accounts closed.',
      stairsUnanswered: 'Nadiya watches the people on the landing, change tray tucked under one arm.',
    },
  ],
  pump_house: [
    {
      id: 'ren_ito', slot: 'left', name: 'Ren Ito', role: 'boiler fitter',
      label: 'Ren Ito · boiler fitter',
      requestTitle: 'Inspect the boiler before restarting it',
      request: '“Keep the boiler off until I check the joint. A warm room is no good if the old pipe bursts over the people sleeping in it.”',
      supportReaction: 'Ren takes the spanner back out. “I will inspect the joint before we turn anything on.”',
      setAsideReaction: 'Ren leaves the spanner on the floor. “Then the boiler stays off. I will not put my name on it.”',
      stairsSupported: 'Ren checks the exposed pipe above the landing and points out the unsafe joint.',
      stairsSetAside: 'Ren stays near the wall but refuses to certify any repair.',
      stairsUnanswered: 'Ren listens for the boiler knock from the far end of the stairs.',
    },
    {
      id: 'sana_baptiste', slot: 'middle', name: 'Sana Baptiste', role: 'laundry worker',
      label: 'Sana Baptiste · laundry worker',
      requestTitle: 'Ask before showing anyone’s belongings',
      request: '“The things we carried out are not exhibits. Ask their owners before you lay a coat, a letter or a child’s shirt in front of a camera.”',
      supportReaction: 'Sana folds the mending gauge into her cloth. “I will bring what its owner agrees to show.”',
      setAsideReaction: 'Sana takes the bag of clothing away from the table. “Then none of it is for your photographs.”',
      stairsSupported: 'Sana keeps the residents’ belongings together and asks each owner before anything is shown.',
      stairsSetAside: 'Sana keeps the clothing bags close and turns them away from the cameras.',
      stairsUnanswered: 'Sana checks the labels on each bundle, keeping the owners’ things together.',
    },
    {
      id: 'elias_mensah', slot: 'right', name: 'Elias Mensah', role: 'night clerk',
      label: 'Elias Mensah · night clerk',
      requestTitle: 'Know who will receive his statement',
      request: '“Tell me who will read my account and what they will do with it. I will not hand my name to another desk just because you say it is safe.”',
      supportReaction: 'Elias keeps the shift token on the table. “Write down who gets the statement. Then I will decide.”',
      setAsideReaction: 'Elias pockets the token. “Then you do not get my account.”',
      stairsSupported: 'Elias gives his account only after the receiving clerk and the use of it are named.',
      stairsSetAside: 'Elias remains with the witnesses but does not give the crowd his shift account.',
      stairsUnanswered: 'Elias holds his shift token and waits for someone to explain where the statement will go.',
    },
  ],
  mill_steps: [
    {
      id: 'mina_park', slot: 'left', name: 'Mina Park', role: 'porter',
      label: 'Mina Park · porter',
      requestTitle: 'Put people before furniture and official equipment',
      request: '“Give the stairs to the people who need them. We can move the crates after; we cannot ask a person to wait while a desk gets carried up.”',
      supportReaction: 'Mina tightens the shoulder pad and takes the front of the line. “People first. Keep the landing clear.”',
      setAsideReaction: 'Mina steps out of the route. “Then do not ask me to carry the order you chose.”',
      stairsSupported: 'Mina Park clears a lane for the residents who cannot manage the steps alone.',
      stairsSetAside: 'Mina Park stays back from the route and lets the officials organise the queue.',
      stairsUnanswered: 'Mina Park watches the stairwell, ready to move whoever is in immediate danger.',
    },
    {
      id: 'dara_okafor', slot: 'middle', name: 'Dara Okafor', role: 'sign painter',
      label: 'Dara Okafor · sign painter',
      requestTitle: 'Let residents choose the names displayed in public',
      request: '“If we put names back on walls, let the people choose the spelling and the place. Do not paint a slogan over somebody’s door.”',
      supportReaction: 'Dara turns the lettering brush in their fingers. “The words belong to the people who live here.”',
      setAsideReaction: 'Dara wraps the brush. “Then I will not paint your message on their walls.”',
      stairsSupported: 'Dara asks the residents which names they want read and writes only what they approve.',
      stairsSetAside: 'Dara keeps the brush wrapped and leaves the public lettering to the officials.',
      stairsUnanswered: 'Dara watches the blank boards, waiting for residents to choose the words.',
    },
    {
      id: 'oren_diallo', slot: 'right', name: 'Oren Diallo', role: 'dock tally clerk',
      label: 'Oren Diallo · dock tally clerk',
      requestTitle: 'Count the work and wages, not just the residents',
      request: '“Do not settle this with one round number. Count the shifts, the work and the wages people lost when the address disappeared.”',
      supportReaction: 'Oren clicks the tally counter once. “Then we count the work properly.”',
      setAsideReaction: 'Oren closes his hand around the counter. “I will keep the figures. They will not be in your statement.”',
      stairsSupported: 'Oren begins a separate tally of names, shifts and unpaid work beside the stair.',
      stairsSetAside: 'Oren keeps his tally private and does not lend his figures to the public account.',
      stairsUnanswered: 'Oren counts the people reaching the landing, leaving the wage figures in his pocket.',
    },
  ],
};

const SLOT_ORDER: readonly DrainResidentId[] = ['left', 'middle', 'right'];

export function getSaltlineResidentProfiles(set: ResidentSetId): SaltlineResidentProfile[] {
  return [...SETS[set]];
}

export function isResidentSetId(value: unknown): value is ResidentSetId {
  return value === 'west_gate' || value === 'pump_house' || value === 'mill_steps';
}

export function buildSaltlineResidentOutcomeFlags(
  set: ResidentSetId,
  outcomes: readonly { id: DrainResidentId; status: ResidentStatus }[],
): Record<string, string | boolean> {
  const bySlot = new Map(outcomes.map((outcome) => [outcome.id, outcome.status]));
  const flags: Record<string, string | boolean> = { ch2_resident_set: set };
  for (const profile of SETS[set]) {
    const status = bySlot.get(profile.slot) ?? 'lost';
    flags[`ch2_resident_${profile.slot}_profile`] = profile.id;
    flags[`ch2_resident_${profile.slot}_name`] = profile.name;
    flags[`ch2_resident_${profile.slot}_role`] = profile.role;
    flags[`ch2_resident_${profile.slot}_status`] = status;
    if (status === 'saved') flags[`ch2_resident_${profile.id}_relationship`] = '0';
  }
  return flags;
}

export function readSaltlineResidentOutcomes(
  flags: Readonly<Record<string, boolean | string>>,
  fallbackSet?: ResidentSetId,
): SaltlineResidentOutcome[] {
  const setValue = flags.ch2_resident_set;
  const set = isResidentSetId(setValue) ? setValue : fallbackSet;
  if (!set) return [];
  if (!isResidentSetId(setValue)) {
    const allSaved = flags.ch2_residents_saved === true || flags.ch2_residents_saved_count === '3';
    return allSaved
      ? SETS[set].map((profile) => ({ profile, status: 'saved' as const, response: null }))
      : [];
  }
  return SETS[set].filter((profile) => (
    flags[`ch2_resident_${profile.slot}_profile`] === profile.id
    && flags[`ch2_resident_${profile.slot}_name`] === profile.name
  )).flatMap((profile) => {
    const status = flags[`ch2_resident_${profile.slot}_status`];
    if (status !== 'saved' && status !== 'lost') return [];
    const response = flags[`ch2_resident_${profile.id}_response`];
    return [{
      profile,
      status,
      response: response === 'supported' || response === 'set_aside' ? response : null,
    }];
  }).sort((a, b) => SLOT_ORDER.indexOf(a.profile.slot) - SLOT_ORDER.indexOf(b.profile.slot));
}
