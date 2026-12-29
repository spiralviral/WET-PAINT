import type { SystemConfig } from '../types/wetpaint';
export const DEFAULT_SYSTEM: SystemConfig = {
  "gameTitle": "WET-PAINT",
  "tagline": "Noir narrative investigation and tactical encounters in Veyra Quay.",
  "coreRoll": "d20 + skill vs 8 / 12 / 16; 2d6 stranger mood; d6 Scar checks.",
  "attributes": [
    "Law",
    "Good",
    "Honesty",
    "Mercy",
    "Greed",
    "Self",
    "Eye",
    "Mouth",
    "Hands",
    "Legs"
  ],
  "pools": [
    {
      "name": "Composure",
      "base": 10,
      "maxLabel": "Composure"
    },
    {
      "name": "Witnesses",
      "base": 29,
      "maxLabel": "Witnesses"
    },
    {
      "name": "Pockets",
      "base": 10,
      "maxLabel": "Slots"
    },
    {
      "name": "Debt",
      "base": 0,
      "maxLabel": "Debt"
    }
  ],
  "pigments": [
    {
      "name": "Black",
      "hex": "#000000",
      "domain": "Ink and shadow"
    },
    {
      "name": "Paper White",
      "hex": "#FFFFFF",
      "domain": "Paper and exposed evidence"
    },
    {
      "name": "Signal Red",
      "hex": "#E01616",
      "domain": "Blood, magic, Aoife and lies"
    }
  ],
  "callings": [
    "Painter and sometime sign-writer",
    "Legal claims worker, 32",
    "Night clerk (deceased)",
    "Orison Quay beat",
    "Junior Civic Warden",
    "Milo’s doctor",
    "Companion (Chapter 1)",
    "Licensed night-room owner (Chapter 1)",
    "Smuggler (Chapter 2)",
    "Former pump operator (Chapter 2)",
    "Talking stray (Chapter 2)",
    "Trumpeter and eyewitness, 29",
    "Lodger and tenant above the Night Pharmacy Arcade",
    "Map surveyor; Aoife’s brother",
    "Regional Registrar, Global Civic Registry",
    "Deputy Registrar and Civic Police liaison"
  ],
  "factions": [
    "Regional Registrar Marek Okoye",
    "Deputy Registrar Elias Ndlovu",
    "The Lodgers",
    "Saltline Terraces Residents"
  ],
  "rulesNotes": "A lie that someone believes starts to come true.\n\nThe more it is believed, the more solid it gets.\n\nThe Meridian Compact’s Global Register is the single worldwide civic record; Okoye turns one forged Veyra entry into an official lie that the whole system repeats.\n\nA lie ends when its teller confesses to those who believed it.\n\nConfession undoes the magic, not the hurt.\n\nTen pockets hold objects and burdens together: each unconfessed lie, a hangover, and every 5 Debt. If all ten fill, Composure drops to 0.\n\nNo levels or XP. At 0 Composure, roll d6 for a Scar. Hit again at 0 and you go down — Aoife steps in to pull you out.\n\nStrangers roll 2d6 for mood. Enemies check nerve at first fall and half strength, and may flee or bargain.\n\nA clever use of the scene works without a roll. Danger is shown before every choice.\n\nDon’t say it if you can’t pay for it.",
  "sourceUrl": "https://github.com/spiralviral/WET-PAINT"
};
