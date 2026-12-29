// Generated read-only encounter reference. Source game files are never changed.
export const ENCOUNTER_MAP_REFERENCE = {
  "gridSize": 8,
  "moveRange": 4,
  "coverDefenseBonus": 3,
  "coverTiles": [
    {
      "x": 2,
      "y": 2,
      "label": "Case"
    },
    {
      "x": 5,
      "y": 2,
      "label": "Case"
    },
    {
      "x": 2,
      "y": 5,
      "label": "Case"
    },
    {
      "x": 5,
      "y": 5,
      "label": "Case"
    },
    {
      "x": 3,
      "y": 4,
      "label": "Plinth"
    },
    {
      "x": 4,
      "y": 3,
      "label": "Plinth"
    }
  ],
  "exitTiles": [
    {
      "x": 3,
      "y": 0
    },
    {
      "x": 4,
      "y": 0
    }
  ],
  "enemyUnits": [
    {
      "id": "brant",
      "name": "Deputy Registrar Elias Ndlovu",
      "team": "enemy",
      "role": "commander",
      "x": 4,
      "y": 1,
      "hp": 9,
      "maxHp": 9,
      "nerve": 6,
      "maxNerve": 6,
      "move": 4,
      "range": 3,
      "damageMin": 2,
      "damageMax": 4
    },
    {
      "id": "guard_a",
      "name": "Guard Tomas Adeyemi",
      "team": "enemy",
      "role": "protector",
      "x": 1,
      "y": 2,
      "hp": 6,
      "maxHp": 6,
      "nerve": 4,
      "maxNerve": 4,
      "move": 4,
      "range": 2,
      "damageMin": 1,
      "damageMax": 3
    },
    {
      "id": "guard_b",
      "name": "Guard Amina Volkov",
      "team": "enemy",
      "role": "flanker",
      "x": 6,
      "y": 2,
      "hp": 6,
      "maxHp": 6,
      "nerve": 4,
      "maxNerve": 4,
      "move": 4,
      "range": 2,
      "damageMin": 1,
      "damageMax": 3
    },
    {
      "id": "guard_c",
      "name": "Guard Ivo Mensah",
      "team": "enemy",
      "role": "interceptor",
      "x": 1,
      "y": 4,
      "hp": 6,
      "maxHp": 6,
      "nerve": 4,
      "maxNerve": 4,
      "move": 4,
      "range": 2,
      "damageMin": 1,
      "damageMax": 3
    },
    {
      "id": "guard_d",
      "name": "Guard Leena Das",
      "team": "enemy",
      "role": "breaker",
      "x": 6,
      "y": 4,
      "hp": 6,
      "maxHp": 6,
      "nerve": 4,
      "maxNerve": 4,
      "move": 4,
      "range": 2,
      "damageMin": 1,
      "damageMax": 3
    }
  ],
  "scenery": [
    {
      "id": "breaker_switch",
      "label": "Kill the gallery light breaker",
      "detail": "Drop half the hall into hard solid shadow.",
      "effectText": "No roll · −2 nerve to all guards & blinds Ndlovu’s next shot."
    },
    {
      "id": "topple_case",
      "label": "Tip the empty display case",
      "detail": "Glass slams across the floorboards loud enough to wake the street.",
      "effectText": "No roll · −2 nerve to the nearest enemy & puts them off balance."
    }
  ],
  "saltlineRescue": {
    "encounterId": "ch2_drain_rescue",
    "gridSize": 8,
    "miloStart": {
      "x": 3,
      "y": 7
    },
    "residents": [
      {
        "id": "left",
        "x": 2,
        "y": 3
      },
      {
        "id": "middle",
        "x": 3,
        "y": 3
      },
      {
        "id": "right",
        "x": 4,
        "y": 3
      }
    ],
    "pursuers": [
      {
        "id": "lantern",
        "label": "Lantern bearer",
        "role": "lantern_bearer",
        "x": 0,
        "y": 1,
        "hp": 4,
        "maxHp": 4,
        "intent": "approach_milo",
        "intentText": "Sweeps the culvert and closes on Milo."
      },
      {
        "id": "blocker",
        "label": "Stair blocker",
        "role": "stair_blocker",
        "x": 6,
        "y": 2,
        "hp": 4,
        "maxHp": 4,
        "intent": "take_stairs",
        "intentText": "Moves to block the north stairs."
      },
      {
        "id": "cutter",
        "label": "Sluice cutter",
        "role": "resident_cutter",
        "x": 7,
        "y": 3,
        "hp": 3,
        "maxHp": 3,
        "intent": "approach_resident",
        "intentText": "Moves to cut off the nearest trapped resident."
      }
    ],
    "rescueGate": {
      "x": 3,
      "y": 4
    },
    "plankPoint": {
      "x": 3,
      "y": 5
    },
    "mainExits": [
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 7,
        "y": 0
      }
    ],
    "backExits": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      }
    ],
    "tide": {
      "initialRow": 7,
      "roundsUntilSurge": 2,
      "intervalTurns": 2,
      "rowsPerSurge": 1
    },
    "movement": {
      "miloMaxManhattanDistance": 3,
      "actionsPerTurn": 1
    },
    "costs": {
      "witnessesPerResidentLost": 2,
      "composurePerFloodedSurge": 1
    },
    "pursuerTurnOrder": [
      "blocker",
      "cutter",
      "lantern"
    ]
  },
  "encounters": [
    {
      "id": "ch1_police_fight",
      "mode": "menu",
      "title": "The Police Arrive",
      "subtitle": "Menu scuffle · 19 Orison Quay",
      "location": "19 Orison Quay · Doorway",
      "clockLabel": "7:48 AM",
      "summary": "Strike (always lands), Talk, Look, Scene / Item, or Run against Civic Wardens More and Petrov.",
      "sceneryTip": "Rain bucket, jammed door latch, and pipe-knocking work without a roll."
    },
    {
      "id": "test_grid_gallery",
      "mode": "grid",
      "title": "Koru Koru Bellhouse Gallery",
      "subtitle": "8×8 grid tactics · Cover +3 defence",
      "location": "Koru Koru Bellhouse Gallery",
      "clockLabel": "11:20 PM",
      "summary": "Test set-piece: 8×8 floor, move 4, display cases grant +3 defence. Deputy Registrar Elias Ndlovu and two guards hold the exits.",
      "sceneryTip": "Cut the gallery breaker or topple a display case with no roll."
    },
    {
      "id": "test_card_better_milo",
      "mode": "cards",
      "title": "The Better Milo",
      "subtitle": "Card duel · 10 Resolve each",
      "location": "Aoife’s Breakfast Table",
      "clockLabel": "9:15 AM",
      "summary": "Argument duel: Truth, Lie, Bluff (d20 vs 12), Threat, and Silence against the rested double.",
      "sceneryTip": "Notice he never sweats — works with no roll to cut his Resolve."
    }
  ],
  "protagonist": {
    "id": "milo",
    "name": "Milo Okafor",
    "role": "Painter and sometime sign-writer",
    "city": "Veyra Quay",
    "maxComposure": 10
  },
  "cast": [
    {
      "id": "nira",
      "name": "Aoife Mensah",
      "role": "Legal claims worker, 32"
    },
    {
      "id": "kamat",
      "name": "Pavel Costa",
      "role": "Night clerk (deceased)"
    },
    {
      "id": "more",
      "name": "Civic Warden Rafael Zhang",
      "role": "Orison Quay beat"
    },
    {
      "id": "jadhav",
      "name": "Civic Warden Samir Petrov",
      "role": "Junior Civic Warden"
    },
    {
      "id": "anu",
      "name": "Dr. Noor Oliveira",
      "role": "Milo’s doctor"
    },
    {
      "id": "kale",
      "name": "Inspector Sofia Diallo",
      "role": "Companion (Chapter 1)"
    },
    {
      "id": "philo",
      "name": "Aunty Mina Alvarez",
      "role": "Licensed night-room owner (Chapter 1)"
    },
    {
      "id": "latch",
      "name": "Kofi Sokolov (Latch)",
      "role": "Smuggler (Chapter 2)"
    },
    {
      "id": "asha",
      "name": "Yuki Baptiste",
      "role": "Former pump operator (Chapter 2)"
    },
    {
      "id": "biscuit",
      "name": "Biscuit",
      "role": "Talking stray (Chapter 2)"
    },
    {
      "id": "zoya",
      "name": "Lena Haddad",
      "role": "Trumpeter and eyewitness, 29"
    },
    {
      "id": "pillai",
      "name": "Bastian Nguyen",
      "role": "Lodger and tenant above the Night Pharmacy Arcade"
    },
    {
      "id": "kabir",
      "name": "Idris Mensah",
      "role": "Map surveyor; Aoife’s brother"
    },
    {
      "id": "sable",
      "name": "Regional Registrar Marek Okoye",
      "role": "Regional Registrar, Global Civic Registry"
    },
    {
      "id": "brant",
      "name": "Deputy Registrar Elias Ndlovu",
      "role": "Deputy Registrar and Civic Police liaison"
    }
  ]
} as const;
