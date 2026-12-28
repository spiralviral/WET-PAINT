import { X } from 'lucide-react';
import type { Chapter1JumpTarget } from '../game/chapterFixtures';

export type { Chapter1JumpTarget };

interface ChapterSelectModalProps {
  seedInput: string;
  onJump: (target: Chapter1JumpTarget) => void;
  onClose: () => void;
}

const CH1_SCENES: Array<{ id: Chapter1JumpTarget; title: string; note: string }> = [
  { id: 'ch1_flat', title: '1. Flat 4B — Morning Wake-up', note: 'Opening clues, receipt, nails, Nira’s message.' },
  { id: 'ch1_room19', title: '2. Room 19 — Crime Scene', note: 'Red silt, fresh ledger, erased stamp, dead clerk.' },
  { id: 'ch1_police_fight', title: '3. Room 19 — Police Fight', note: 'Menu combat vs More & Jadhav.' },
  { id: 'ch1_philos_bar', title: '4. Philo’s Permit Room', note: 'Full evidence initialized for hand-ins.' },
  { id: 'ch1_zoya_rooftop', title: '5. Zoya’s Rooftop', note: 'Acid-yellow night OR sober clue.' },
  { id: 'ch1_confession', title: '6. Room 19 Confession', note: 'Optional confession (door fades tonight).' },
  { id: 'ch1_interlude_nira', title: '7. Nira’s Interlude', note: 'Lie #1 confessed; advances to Ch. 2.' },
  { id: 'ch1_summary', title: '8. Chapter 1 Summary', note: 'Ending order preview & run stamp.' },
];

const LATER_CHAPTERS: Array<{
  title: string;
  scenes: Array<{ id: Chapter1JumpTarget; title: string; note: string }>;
}> = [
  {
    title: 'Chapter 2: He Looked Fine',
    scenes: [
      { id: 'ch2_station', title: '1. 8:10 Local Platform', note: 'Smiling false Kabir & Sable’s camera.' },
      { id: 'ch2_pillai', title: '2. Above the Chemist', note: 'Mr. Pillai, Latch, and Biscuit.' },
      { id: 'ch2_orchard_mushrooms', title: '3. Flooded Orchard (Mushrooms)', note: 'Moss-green night OR sober chart.' },
      { id: 'ch2_grid_chase', title: '4. Storm Drain Chase', note: 'Rising tide + 3 resident escort setup.' },
      { id: 'ch2_refuge', title: '5. The Refuge', note: 'Real Kabir, Asha Gawde, and Confession.' },
    ],
  },
  {
    title: 'Chapter 3: Ninety Days',
    scenes: [
      { id: 'ch3_breakfast', title: '1. Nira’s Breakfast', note: 'Meet the Better Milo.' },
      { id: 'ch3_clinic', title: '2. Dr. Anu’s Clinic', note: 'Rest, plain truth & burden clear.' },
      { id: 'ch3_party_mdma', title: '3. Lodgers’ Party (MDMA)', note: 'Rose night OR sober clue + Nira consent.' },
      { id: 'ch3_duel_choice', title: '4. Card Duel vs Double', note: '10v10 Resolve duel & Ch. 3 Confession.' },
    ],
  },
  {
    title: 'Chapter 4: Underpainting',
    scenes: [
      { id: 'ch4_safehouse', title: '1. Safehouse & Bellhouse Entry', note: 'Trust 7+ & ch3_slept initialized.' },
      { id: 'ch4_sluice_archive', title: '2. Sluice Archive', note: 'Gate order & Asha’s secret.' },
      { id: 'ch4_records_lsd', title: '3. Records Hall (LSD)', note: 'Electric blue OR sober low lamp.' },
      { id: 'ch4_mural_confession', title: '4. Mural Confession', note: 'Whole vs damaged register choice.' },
      { id: 'ch4_brant_gallery', title: '5. Brant’s Display Gallery', note: 'Custom 8×8 grid & arrest option.' },
      { id: 'ch4_sable_offer', title: '6. Sable’s Offer', note: 'Tea, clean record & Sable’s interlude.' },
    ],
  },
  {
    title: 'Chapter 5: Roll Call & Endings',
    scenes: [
      { id: 'ch5_betrayals', title: '1. Bellhouse Steps', note: 'Lies 1–4 confessed; clean Ch. 5 entry.' },
      { id: 'ch5_dmt_pillai', title: '2. Behind the Bell (DMT)', note: 'Every colour OR sober tea with Pillai.' },
      { id: 'ch5_final_fights', title: '3. Sable’s Final Duel', note: '7 Resolve if ink secret learned.' },
      { id: 'ch5_last_confession', title: '4. Last Confession', note: 'Confess Lie #5 cleanly.' },
      { id: 'ch5_choose_ending', title: '5. Midnight Ending Check', note: 'All 5 lies confessed — open ending check.' },
      { id: 'end_lodger_question', title: '6. The Lodger’s Question', note: 'Seawall sunrise finale with Line 30.' },
    ],
  },
];

const QA_PRESETS: Array<{ id: Chapter1JumpTarget; title: string; note: string }> = [
  { id: 'preset_drain_chase_direct', title: 'Fight: Ch. 2 Drain Chase', note: 'Rising tide every 2 turns + 3 residents to escort.' },
  { id: 'preset_brant_gallery_direct', title: 'Fight: Ch. 4 Brant Gallery', note: 'Brant + 4 guards with evidence leverage.' },
  { id: 'preset_sable_weakened', title: 'Duel: Sable (7 Resolve)', note: 'Ink secret learned, proof-backed Truth ready.' },
  { id: 'preset_betrayal_check', title: 'QA: Low-Trust Betrayals', note: '5 companions at Trust 1–2 with win-back rolls.' },
  { id: 'preset_names_read', title: 'Ending: Names Read Ready', note: '29 witnesses, Honesty 5, Mercy 4, all lies cleared.' },
  { id: 'preset_official_truth', title: 'Ending: Official Truth Ready', note: 'Gate order + register, Law 4, all lies cleared.' },
  { id: 'preset_broken_bell', title: 'Ending: Broken Bell Ready', note: 'Always-open ending with missing register.' },
  { id: 'preset_new_registrar', title: 'Ending: New Registrar Ready', note: 'Whole register + Greed 4, all lies cleared.' },
  { id: 'preset_better_man', title: 'Ending: Forced Better Man', note: '3 unconfessed lies + Debt 5; Line 30 excluded.' },
  { id: 'preset_line30', title: 'Ending: Line 30 Restored', note: 'All 3 clues found + name restored.' },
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
              Chapter Select & QA Fixtures
            </h2>
            <p className="mt-1 font-mono text-xs">
              Isolated test states starting at line 1 · Seed: {seedInput || 'MONSOON-19'}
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
          <div className="border-2 border-[#E01616] bg-[#000000] p-4">
            <h3 className="font-display text-xl font-black text-[#FFFFFF] mb-2.5">
              Isolated Combat & Independent Ending Presets
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {QA_PRESETS.map((scene) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => onJump(scene.id)}
                  className="noir-btn border-2 border-[#FFFFFF] bg-[#000000] p-3 text-left hover:bg-[#FFFFFF] hover:text-[#000000]"
                >
                  <div className="text-sm font-black">{scene.title}</div>
                  <div className="mt-0.5 text-xs font-mono leading-snug">{scene.note}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-xl font-black mb-2.5">
              Chapter 1: Room 19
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
                {group.title}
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
