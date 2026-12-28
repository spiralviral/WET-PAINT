export type ThirtiethClueId = 'school_photo' | 'flood_mark' | 'childhood_name';

export interface ThirtiethClueDef {
  id: ThirtiethClueId;
  title: string;
  whereFound: string;
  text: string;
}

/**
 * Exact Part 3 "The thirtieth name" from story.md:
 * "The register lists 29 witnesses. Below them one line has been scraped off.
 * Three optional clues (a school photo, a flood mark on an old sketch, Philo
 * calling him by a childhood name) reveal it was Milo. He grew up in the Salt
 * Saltline Terraces and lied about it for so long that it stopped being true. Restoring
 * his own name opens a last scene in every ending except The Better Man."
 */
export const THIRTIETH_CLUES: ThirtiethClueDef[] = [
  {
    id: 'school_photo',
    title: 'A school photo',
    whereFound: 'Saltline Terraces drains, Records Hall, or Kabir’s pencil',
    text: 'A curling class photograph from Veyra Civic School. Bottom row, second from the left — a quiet boy with paint on both cuffs.',
  },
  {
    id: 'flood_mark',
    title: 'A flood mark on an old sketch',
    whereFound: 'Room 19 wall stamp or Nira’s solvent swab',
    text: 'Under the fresh coat sits a charcoal waterline marked June ’98 — Saltline Terraces — Block 3. Someone painted out the room number after the flood.',
  },
  {
    id: 'childhood_name',
    title: 'Philo calling him by a childhood name',
    whereFound: 'The Lattice Room',
    text: 'Philo forgets herself while sliding a cold glass across the zinc: “Stop pacing like that, Mili.” Nobody outside the Saltline Terraces ever used that name.',
  },
];

export const THIRTIETH_NAME_SCENE = {
  heading: 'Line 30 — Restored',
  text: 'Beneath twenty-nine dry signatures, Milo writes his own name over the scraped groove in wet black ink. The Saltline Terraces stop feeling like someone else’s rain. When dawn clears tank water off the steps, one extra line stays legible.',
  excludedNote:
    'The Better Man ending leaves line 30 blank — the double keeps Milo’s coat and leaves his childhood off the page.',
} as const;
