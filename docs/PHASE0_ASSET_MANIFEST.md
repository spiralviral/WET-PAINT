# Phase 0 — Complete Scene-to-Art & Audio Asset Manifest

Generated directly from the live `OPENING_NODES` (`src/data/story.ts` + `src/data/chapter1Extended.ts` + `src/data/chapters2to5.ts`), `COMPANION_PROFILES` (`src/data/companions.ts`), and `getSceneAtmosphereProfile` (`src/game/sceneProfiles.ts`).

**Status:** Phase 0 Baseline Freeze — **41 story nodes · 32 unique `ArtId`s · 16 `PortraitWho` sets · 14 clue insets · 5 encounter packages · 5 endings + Lodger epilogue.**

> **Do not generate renamed assets before resolving Section 5 (Canon & Naming Reconciliation).**

---

## 1. Story Nodes → Art, Weather & Audio Manifest (All 41 Nodes)

### Chapter 1 — Room 19 (7 nodes)

| Node ID | Current `ArtId` | Location & Time | Size | Speakers | Weather (Rain) | Sound / Entry Foley | Clue Insets | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ch1_flat` | `flat_fan` | Milo’s flat · Morning 7:00 AM | 4L / 6C | Nira Sawant | `drizzle` (0.30) | `room_tram` / none | `receipt` + `nails` | Opening panel |
| `ch1_room19` | `room19_inside` | 19 Tank Bunder · Morning 7:40 AM | 4L / 6C | Nira Sawant | `drizzle` (0.44) | `room_tram` / `shutter` | `mud` + `stamp` | Links to Police fight |
| `ch1_philos_bar` | `philos_bar` | Philo’s permit room · Afternoon 1:15 PM | 4L / 7C | Aunty Philo, Inspector Kale | `drizzle` (0.35) | `room_tram` / none | `mud` + `stamp` | Core hub |
| `ch1_zoya_rooftop` | `zoya_rooftop` | Terrace above Tank Bunder · Night 11:20 PM | 4L / 2C | Zoya | `downpour` (0.56) | `room_tram` / none | `mud` + `stamp` | Night 1 (`cocaine` bleed) |
| `ch1_zoya_after` | `zoya_silhouette` | Terrace landing · Night 12:40 AM | 3L / 2C | Zoya | `drizzle` (0.38) | `room_tram` / none | `mud` + `stamp` | Aftermath |
| `ch1_confession` | `room19_door` | Tank Bunder stair · Morning 6:30 AM | 3L / 4C | Nira Sawant | `downpour` (0.58) | `room_tram` / none | `mud` + `stamp` | Lie 1 confession |
| `ch1_interlude_nira` | `nira_interlude` | Nira’s desk · Morning 7:10 AM | 3L / 2C | — | `drizzle` (0.28) | `room_tram` / `stamp` | `mud` + `stamp` | Ch. 1 interlude |

### Chapter 2 — He Looked Fine / The Refuge (7 nodes)

| Node ID | Current `ArtId` | Location & Time | Size | Speakers | Weather (Rain) | Sound / Entry Foley | Clue Insets | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ch2_station` | `ch2_station` | Kajal Bunder local platform · Morning 8:10 AM | 3L / 3C | Nira Sawant | `downpour` (0.58) | `rail_sluice` / `train_horn` | `ticket` + `camera` | New Ch. 2 art |
| `ch2_pillai` | `ch2_pillai` | Mr. Pillai’s landing · Afternoon 12:20 PM | 3L / 3C | Mr. Pillai | `drizzle` (0.42) | `rail_sluice` / `coins` | `ticket` + `camera` | New Ch. 2 art |
| `ch2_orchard_mushrooms` | `ch2_orchard` | Orchard behind dead mills · Night 10:45 PM | 2L / 2C | — | `downpour` (0.72) | `rail_sluice` / `frogs` | `ticket` + `camera` | Night 2 (`mushrooms` bleed) |
| `ch2_grid_chase` | `ch2_drains` | Salt Chawl storm drains · Night 11:40 PM | 2L / 3C | — | `gale` (0.85) | `rail_sluice` / `water_slosh` | `ticket` + `camera` | **Phase 2 Proof #1**; launches `ch2_drain_chase` |
| `ch2_refuge` | `ch2_refuge` | Dry cistern behind Salt Chawls · Night 12:30 AM | 3L / 4C | Kabir Sawant | `archive_drip` (0.48) | `rail_sluice` / `water_slosh` | `ticket` + `camera` | New Ch. 2 art |
| `ch2_confession` | `room19_door` | Footbridge over flooded siding · Morning 6:15 AM | 2L / 2C | — | `downpour` (0.62) | `rail_sluice` / `water_slosh` | `ticket` + `camera` | **REUSES Ch. 1 art — upgrade target** |
| `ch2_interlude_philo` | `philos_bar` | Philo’s bar · Before opening · Morning 7:00 AM | 2L / 1C | — | `downpour` (0.62) | `rail_sluice` / `water_slosh` | `ticket` + `camera` | **REUSES Ch. 1 art — upgrade target** |

### Chapter 3 — Ninety Days (7 nodes)

| Node ID | Current `ArtId` | Location & Time | Size | Speakers | Weather (Rain) | Sound / Entry Foley | Clue Insets | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ch3_breakfast` | `ch3_breakfast` | Nira’s breakfast table · Morning 8:30 AM | 3L / 3C | The Better Milo | `tin_roof` (0.52) | `clinic_cinema` / none | `coffee` + `collar` | New Ch. 3 art |
| `ch3_clinic` | `ch3_clinic` | Municipal clinic · Afternoon 2:15 PM | 2L / 3C | Dr. Anu | `drizzle` (0.25) | `clinic_cinema` / `clinic_hum` | `coffee` + `collar` | New Ch. 3 art |
| `ch3_party_mdma` | `ch3_cinema` | Closed cinema above chemist · Night 11:10 PM | 2L / 2C | — | `tin_roof` (0.65) | `clinic_cinema` / none | `coffee` + `collar` | Night 3 (`mdma` rose bleed) |
| `ch3_nira_moment` | `ch3_cinema` | Closed cinema landing · Night 12:05 AM | 2L / 2C | Nira Sawant | `tin_roof` (0.52) | `clinic_cinema` / none | `coffee` + `collar` | Shared with cinema |
| `ch3_duel_choice` | `ch3_duel` | Stairwell below cinema · Night 12:40 AM | 2L / 3C | — | `tin_roof` (0.62) | `clinic_cinema` / none | `coffee` + `collar` | Launches `test_card_better_milo` |
| `ch3_confession` | `room19_door` | Chemist awning · Dawn · Morning 6:00 AM | 2L / 2C | — | `tin_roof` (0.52) | `clinic_cinema` / none | `coffee` + `collar` | **REUSES Ch. 1 art — upgrade target** |
| `ch3_interlude_better_milo` | `lodger_seawall` | Empty doorway · Morning 6:15 AM | 2L / 1C | — | `tin_roof` (0.52) | `clinic_cinema` / none | `coffee` + `collar` | **REUSES Ch. 5 art — upgrade target** |

### Chapter 4 — Underpainting (7 nodes)

| Node ID | Current `ArtId` | Location & Time | Size | Speakers | Weather (Rain) | Sound / Entry Foley | Clue Insets | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ch4_safehouse` | `ch4_safehouse` | Upper loft above dry pump · Morning 9:00 AM | 3L / 3C | Nira Sawant | `archive_drip` (0.78) | `archive_gallery` / `bolt` | `gate_key` + `mural_tear` | New Ch. 4 art |
| `ch4_sluice_archive` | `ch4_sluice` | Flooded archive · Afternoon 3:00 PM | 2L / 3C | Asha Gawde | `archive_drip` (0.80) | `archive_gallery` / `water_slosh` | `gate_key` + `mural_tear` | **Phase 2 Proof #2** |
| `ch4_records_lsd` | `ch4_records` | Bellhouse Records Hall · Night 11:00 PM | 2L / 2C | — | `archive_drip` (0.76) | `archive_gallery` / `brush_tear` | `gate_key` + `mural_tear` | Night 4 (`lsd` bleed) |
| `ch4_mural_confession` | `ch4_mural` | Gallery mural frame · Night 12:15 AM | 1L / 2C | — | `archive_drip` (0.74) | `archive_gallery` / `brush_tear` | `gate_key` + `mural_tear` | Lie 4 confession |
| `ch4_brant_gallery` | `ch4_gallery` | Bellhouse display gallery · Night 12:55 AM | 1L / 2C | — | `downpour` (0.78) | `archive_gallery` / `bolt` | `gate_key` + `mural_tear` | Launches `ch4_brant_gallery` |
| `ch4_sable_offer` | `ch4_sable_veranda` | Registrar’s veranda · Morning 5:45 AM | 2L / 3C | Registrar Sable | `drizzle` (0.34) | `archive_gallery` / `teacup` | `gate_key` + `mural_tear` | Tea offer |
| `ch4_interlude_sable` | `nira_interlude` | Registrar’s desk · Morning 6:10 AM | 2L / 1C | — | `archive_drip` (0.78) | `archive_gallery` / `bolt` | `gate_key` + `mural_tear` | **REUSES Ch. 1 art — upgrade target** |

### Chapter 5 — Roll Call & Endings (13 nodes)

| Node ID | Current `ArtId` | Location & Time | Size | Speakers | Weather (Rain) | Sound / Entry Foley | Clue Insets | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ch5_betrayals` | `ch5_steps` | Bellhouse steps · Night 11:40 PM | 2L / 2C | — | `gale` (0.96) | `belfry_seawall` / `bell_toll` | `bell_clapper` + `line30` | Hosts betrayal vignettes |
| `ch5_stairs` | `ch5_steps` | Bellhouse stone stairway · Night 11:46 PM | 1L / 2C | — | `gale` (0.96) | `belfry_seawall` / `bell_toll` | `bell_clapper` + `line30` | Shared with steps |
| `ch5_dmt_pillai` | `ch5_belfry` | Belfry ledge · Night 11:51 PM | 2L / 4C | Mr. Pillai, The Lodger | `gale` (1.00) | `belfry_seawall` / `coins` | `bell_clapper` + `line30` | Night 5 (`dmt` bleed); **Phase 2 Proof #3** |
| `ch5_final_fights` | `ch5_bell_roll` | Bell tower gallery · Night 11:56 PM | 2L / 2C | Registrar Sable | `gale` (0.98) | `belfry_seawall` / `bell_toll` | `bell_clapper` + `line30` | Launches `ch5_sable_duel` |
| `ch5_last_confession` | `ch5_bell_roll` | Belfry rail · Night 11:59 PM | 2L / 3C | — | `gale` (0.88) | `belfry_seawall` / `bell_toll` | `bell_clapper` + `line30` | Lie 5 confession |
| `ch5_interlude_biscuit` | `aftermath` | Bellhouse bottom step · Night 12:00 AM | 2L / 1C | — | `gale` (0.96) | `belfry_seawall` / `bell_toll` | `bell_clapper` + `line30` | **REUSES Ch. 1 art — upgrade target** |
| `ch5_choose_ending` | `lodger_seawall` | Bellhouse roof · Night 12:01 AM | 1L / 5C | — | `gale` (0.96) | `belfry_seawall` / `bell_toll` | `bell_clapper` + `line30` | **REUSES epilogue art — upgrade target** |
| `end_names_read` | `end_names_read` | Bellhouse steps · Morning 5:30 AM | 2L / 1C | — | `sunrise_calm` (0.24) | `belfry_seawall` / `bell_toll` | `dry_boot` + `bay_water` | Ending 1 |
| `end_official_truth` | `end_official_truth` | Sessions court · Morning 9:00 AM | 2L / 1C | — | `sunrise_calm` (0.20) | `belfry_seawall` / `stamp` | `stamp` + `bay_water` | Ending 2 |
| `end_broken_bell` | `end_broken_bell` | Over Kajal Bunder · Morning 5:15 AM | 2L / 1C | — | `sunrise_calm` (0.22) | `belfry_seawall` / `bell_toll` | `bell_clapper` + `bay_water` | Ending 3 |
| `end_new_registrar` | `end_new_registrar` | Registrar’s desk · Morning 8:00 AM | 2L / 1C | — | `drizzle` (0.30) | `belfry_seawall` / `teacup` | `coffee` + `stamp` | Ending 4 |
| `end_better_man` | `end_better_man` | Nira’s doorway · Morning 7:30 AM | 2L / 2C | — | `drizzle` (0.42) | `belfry_seawall` / `bell_toll` | `collar` + `line30` | Ending 5 (forced) |
| `end_lodger_question` | `lodger_seawall` | Kajal Bunder seawall · Morning 6:20 AM | 4L / 3C | The Lodger | `sunrise_calm` (0.14) | `belfry_seawall` / `coins` | `dry_boot` + `bay_water` | Universal epilogue |

---

## 2. Encounter Visual Packages (4 Tactical / Duel Sets + Ch. 1 Menu Fight)

| Encounter ID | Screen | Variant / Opponent | Trigger Node | Key Visual States |
| --- | --- | --- | --- | --- |
| `ch1_police_fight` | `COMBAT` | Constables More & Jadhav | `ch1_room19` | Menu fight, mood roll, Nira rescue (`nira_rescue`), bargain banner |
| `ch2_drain_chase` | `GRID_COMBAT` | `drain_chase` | `ch2_grid_chase` | 8×8 flooded grid, rising `waterRow`, 3 `CIV` residents |
| `test_card_better_milo` | `CARD_DUEL` | `better_milo` | `ch3_duel_choice` | 10 vs 10 Resolve, 5 Milo cards, ashamed truths, bargain |
| `ch4_brant_gallery` | `GRID_COMBAT` | `brant_gallery` | `ch4_brant_gallery` | 8×8 display cases, Brant + 4 guards, evidence leverage, Kale arrest |
| `ch5_sable_duel` | `CARD_DUEL` | `sable` | `ch5_final_fights` | Weakened 7-Resolve start, Proof Truth (6 dmg), `sableHolds` X/3 |

---

## 3. Character Portrait Roster (`PortraitWho`, 16 Total)

- **Core (6):** `milo` (5 expr), `nira` (4), `more` (4), `jadhav` (4), `biscuit` (4), `better_milo` (4).
- **Supporting Cast (8 from plan):** `kabir`, `pillai`, `latch`, `asha`, `anu`, `zoya`, `sable`, `lodger` (4 expr each = 32 expressions).
- **Additional Companions (2):** `kale`, `philo` (4 expr each, used in Ch. 1 bar and Ch. 5 betrayal panel).

---

## 4. Forensic Clue Inset Roster (`ClueInsetKind`, 14 Total)

`nails`, `receipt`, `mud`, `stamp`, `ticket`, `camera`, `coffee`, `collar`, `gate_key`, `mural_tear`, `bell_clapper`, `line30`, `dry_boot`, `bay_water`.

---

## 5. Canon & Naming Reconciliation Table (MUST Confirm Before Phase 2/3)

| Item Type | Production Plan Draft Name | Live Codebase & Bundled Story Bible v3 | Status |
| --- | --- | --- | --- |
| Story Bible | Version 3.3 | `Wet_Paint_story_bible_3e81b42c.md` (`Version 3`) | **Needs confirmation** |
| Ch. 2 Location | Saltline Underdrains | Salt Chawl storm drains (`ch2_drains`) | **Locked to code ID until approved** |
| Ch. 4 Location | Nacre Sluice Archive | Flooded archive (`ch4_sluice`) | **Locked to code ID until approved** |
| Ch. 5 Location | Koru Bell Tower | Bellhouse / Belfry (`ch5_belfry`, `ch5_bell_roll`) | **Locked to code ID until approved** |
| Portrait #1 | Idris | Kabir Sawant (`kabir`) | **Locked to code ID until approved** |
| Portrait #2 | Bastian | Mr. Pillai (`pillai`) | **Locked to code ID until approved** |
| Portrait #3 | Latch | Latch (`latch`) | Matches |
| Portrait #4 | Yuki | Asha Gawde (`asha`) | **Locked to code ID until approved** |
| Portrait #5 | Dr Noor | Dr. Anu (`anu`) | **Locked to code ID until approved** |
| Portrait #6 | Lena | Zoya (`zoya`) | **Locked to code ID until approved** |
| Portrait #7 | Okoye | Registrar Prakash Sable (`sable`) | **Locked to code ID until approved** |
| Portrait #8 | The Lodger | The Lodger (`lodger`) | Matches |
