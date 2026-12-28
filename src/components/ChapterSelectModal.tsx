import { X } from 'lucide-react';

export type Chapter1JumpTarget =
  | 'ch1_flat'
  | 'ch1_room19'
  | 'ch1_police_fight'
  | 'ch1_philos_bar'
  | 'ch1_zoya_rooftop'
  | 'ch1_confession'
  | 'ch1_interlude_nira'
  | 'ch1_summary'
  | 'ch2_station'
  | 'ch2_pillai'
  | 'ch2_orchard_mushrooms'
  | 'ch2_refuge'
  | 'ch3_breakfast'
  | 'ch3_clinic'
  | 'ch3_party_mdma'
  | 'ch3_duel_choice'
  | 'ch4_safehouse'
  | 'ch4_sluice_archive'
  | 'ch4_records_lsd'
  | 'ch4_mural_confession'
  | 'ch4_sable_offer'
  | 'ch5_betrayals'
  | 'ch5_dmt_pillai'
  | 'ch5_final_fights'
  | 'ch5_last_confession'
  | 'ch5_choose_ending';

interface ChapterSelectModalProps {
  seedInput: string;
  onJump: (target: Chapter1JumpTarget) => void;
  onClose: () => void;
}

const CH1_SCENES: Array<{ id: Chapter1JumpTarget; title: string; note: string }> = [
  { id: 'ch1_flat', title: '1. Flat 4B — Morning Wake-up', note: 'Opening clues, receipt, nails, Nira’s message.' },
  { id: 'ch1_room19', title: '2. Room 19 — Crime Scene', note: 'Red silt, fresh ledger, erased stamp, dead clerk.' },
  { id: 'ch1_police_fight', title: '3. Room 19 — Police Fight', note: 'Menu combat vs More & Jadhav.' },
  { id: 'ch1_philos_bar', title: '4. The Lattice Room', note: 'Kale, Philo, ledger & photo hand-ins.' },
  { id: 'ch1_zoya_rooftop', title: '5. Zoya Rahman-Silva’s Rooftop', note: 'Acid-yellow night option OR zero-penalty sober clue.' },
  { id: 'ch1_confession', title: '6. Room 19 Confession', note: 'Optional confession (door fades tonight).' },
  { id: 'ch1_interlude_nira', title: '7. Nira’s Interlude', note: 'Continue to Ch. 2 or review Ch. 1 summary.' },
  { id: 'ch1_summary', title: '8. Chapter 1 Summary', note: 'Ending order preview & run stamp.' },
];

const LATER_CHAPTERS: Array<{
  title: string;
  scenes: Array<{ id: Chapter1JumpTarget; title: string; note: string }>;
}> = [
  {
    title: 'Chapter 2: He Looked Fine',
    scenes: [
      { id: 'ch2_station', title: '1. Aster Station · 8:10 Loop Line', note: 'Smiling false Kabir & Sable’s camera.' },
      { id: 'ch2_pillai', title: '2. Above the Night Pharmacy', note: 'Ilyan Pillai-Nguyen, Latch, and Biscuit.' },
      { id: 'ch2_orchard_mushrooms', title: '3. Mistral Orchard (Mushrooms)', note: 'Moss-green night OR sober chart.' },
      { id: 'ch2_refuge', title: '4. The Refuge', note: 'Real Kabir, Asha Gawde-Diallo, and Confession.' },
    ],
  },
  {
    title: 'Chapter 3: Ninety Days',
    scenes: [
      { id: 'ch3_breakfast', title: '1. Nira’s Breakfast', note: 'Meet the Better Milo.' },
      { id: 'ch3_clinic', title: '2. Dr. Anu Alvarez-Patel’s Clinic', note: 'Rest, plain truth & burden clear.' },
      { id: 'ch3_party_mdma', title: '3. Lodgers’ Party (MDMA)', note: 'Rose night OR sober clue + Nira consent.' },
      { id: 'ch3_duel_choice', title: '4. Card Duel vs Double', note: '10v10 Resolve duel & Ch. 3 Confession.' },
    ],
  },
  {
    title: 'Chapter 4: Underpainting',
    scenes: [
      { id: 'ch4_safehouse', title: '1. Safehouse & Koru Bellhouse Entry', note: 'Consent-first Nira scene (Trust 7+ & rested).' },
      { id: 'ch4_sluice_archive', title: '2. Nacre Sluice Archive', note: 'Gate order & Asha’s secret.' },
      { id: 'ch4_records_lsd', title: '3. Aster Records Hall (LSD)', note: 'Electric blue OR sober low lamp.' },
      { id: 'ch4_mural_confession', title: '4. Mural Confession & Brant', note: 'Whole vs damaged register + 8×8 grid.' },
      { id: 'ch4_sable_offer', title: '5. Sable’s Offer', note: 'Tea, clean record & Sable’s interlude.' },
    ],
  },
  {
    title: 'Chapter 5: Roll Call & Full Endings',
    scenes: [
      { id: 'ch5_betrayals', title: '1. Koru Bellhouse Steps', note: 'Trust betrayals & crowd on the stairs.' },
      { id: 'ch5_dmt_pillai', title: '2. Behind the Bell (DMT)', note: 'Every colour OR sober tea with Pillai.' },
      { id: 'ch5_final_fights', title: '3. Sable’s Final Duel', note: '7 Resolve if ink secret learned.' },
      { id: 'ch5_last_confession', title: '4. Last Confession', note: 'Confess Lie #5 & any earlier lies.' },
      { id: 'ch5_choose_ending', title: '5. Midnight Ending Check', note: 'All 5 playable endings + Line 30 + Lodger.' },
    ],
  },
];

export function ChapterSelectModal({ seedInput, onJump, onClose }: ChapterSelectModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 dither-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-select-title"
    >
      <div className="panel-frame flex max-h-[92vh] w-full max-w-4xl flex-col text-[#FFFFFF]">
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#FFFFFF] p-5">
          <div>
            <h2 id="chapter-select-title" className="font-display text-3xl font-black tracking-tight">
              Chapter Select (Testing)
            </h2>
            <p className="mt-1 font-mono text-xs">
              Starts a fresh run at any chapter or playable ending using seed: {seedInput || 'MONSOON-19'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="noir-btn flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
            aria-label="Close chapter select"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6">
          <div>
            <h3 className="font-display text-xl font-black mb-2.5">
              Chapter 1: Room 19 (Playable)
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {CH1_SCENES.map((scene) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => onJump(scene.id)}
                  className="noir-btn border-2 border-[#FFFFFF] bg-[#000000] p-3.5 text-left hover:bg-[#FFFFFF] hover:text-[#000000]"
                >
                  <div className="text-sm font-black">{scene.title}</div>
                  <div className="mt-0.5 text-xs font-mono leading-snug">{scene.note}</div>
                </button>
              ))}
            </div>
          </div>

          {LATER_CHAPTERS.map((group) => (
            <div key={group.title} className="border-t-2 border-[#FFFFFF] pt-4">
              <h3 className="font-display text-xl font-black mb-2.5">
                {group.title} (Playable)
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {group.scenes.map((scene) => (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => onJump(scene.id)}
                    className="noir-btn border-2 border-[#FFFFFF] bg-[#000000] p-3.5 text-left hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    <div className="text-sm font-black">{scene.title}</div>
                    <div className="mt-0.5 text-xs font-mono leading-snug">{scene.note}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
