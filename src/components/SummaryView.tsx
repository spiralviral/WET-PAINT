import { useState } from 'react';
import { OUTCOME_COPY } from '../data/encounters';
import { ENDINGS_IN_ORDER, LODGER_QUESTION, evaluateEndings } from '../data/endings';
import { REPLAY_MODES, SECOND_DRAFT_LIE_COPY } from '../data/replayModes';
import { THIRTIETH_NAME_SCENE } from '../data/thirtiethName';
import { getPocketSlotsUsed } from '../game/engine';
import type { NightBleedId } from '../game/nightBleed';
import type { GameState } from '../types/game';
import { Portrait } from './Portraits';
import { SceneArt } from './SceneArt';

interface SummaryViewProps {
  state: GameState;
  bleed: NightBleedId;
  bleedIntensity: number;
  onSave: () => void;
  onReplaySameSeed: () => void;
  onNewGame: () => void;
  onTitle: () => void;
}

export function SummaryView({
  state,
  bleed,
  bleedIntensity,
  onSave,
  onReplaySameSeed,
  onNewGame,
  onTitle,
}: SummaryViewProps) {
  const [lodgerChoiceId, setLodgerChoiceId] = useState<'yes' | 'no' | 'dont_know' | null>(null);
  const outcomeKey = state.lastOutcome ?? state.combat?.outcome ?? 'escaped';
  const copy = OUTCOME_COPY[outcomeKey];
  const pocketsUsed = getPocketSlotsUsed(state.pockets);
  const ch1Complete = Boolean(state.flags.ch1_complete);
  const gameComplete = Boolean(state.flags.game_complete);
  const selectedEndingDef = ENDINGS_IN_ORDER.find((e) => e.id === state.flags.selected_ending) ?? null;
  const endingEval = evaluateEndings(state);
  const chosenLodger = LODGER_QUESTION.answers.find((a) => a.id === (lodgerChoiceId ?? state.flags.lodger_answer)) ?? null;
  const activeReplayDef =
    REPLAY_MODES.find((r) => r.id === (state.replayMode ?? 'standard')) ?? REPLAY_MODES[0];
  const line30Restored = Boolean(state.flags.thirtieth_name_restored);
  const stampText = `${state.seed} | ${activeReplayDef.label} | ${selectedEndingDef ? selectedEndingDef.title : endingEval.forcedEnding === 'better_man' ? 'The Better Man' : 'Open'} | W:${state.witnesses} D:${state.debt} S:${state.scars.length} | L30:${endingEval.thirtiethNameSceneOpen ? 'OPEN' : 'BLANK'}`;

  const miloEndExp =
    outcomeKey === 'nira_pulled_out' || state.scars.length > 0
      ? 'hurt'
      : state.flags.room_confessed
        ? 'steady'
        : outcomeKey === 'bargained'
          ? 'lying'
          : 'alert';

  const niraEndExp =
    state.trust.nira >= 5
      ? 'soft'
      : state.trust.nira <= 2
        ? 'angry'
        : 'guarded';

  const flagEntries: Array<[string, string]> = [
    ['anu_called', state.flags.anu_called ? 'Yes' : 'No'],
    ['room_photos', state.flags.room_photos ? 'Yes' : 'No'],
    ['ledger_page', state.flags.ledger_page ? 'Yes' : 'No'],
    ['philo_tab_truth', state.flags.philo_tab_truth ? 'Yes' : 'No'],
    ['kale_got_ledger', state.flags.kale_got_ledger ? 'Yes' : 'No'],
    ['recruited_philo', state.flags.recruited_philo ? 'Yes' : 'No'],
    ['recruited_kale', state.flags.recruited_kale ? 'Yes' : 'No'],
    ['cocaine_night', state.flags.zoya_took_drug ? 'Taken (acid yellow)' : 'Declined (sober)'],
    ['zoya_downstairs', state.flags.zoya_went_downstairs ? 'Yes (clear-headed)' : 'No'],
    ['room_confessed', state.flags.room_confessed ? 'Yes (faded)' : 'No (lie kept)'],
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8">
      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <SceneArt
            art={ch1Complete ? 'lodger_seawall' : 'aftermath'}
            bleed={bleed}
            bleedIntensity={bleedIntensity}
            label={ch1Complete ? 'Milo and a Lodger seated on the Veyra Quay seawall' : 'Milo and Nira stepping into Veyra Quay monsoon rain'}
            className="flex-1 min-h-[280px]"
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="panel-frame p-3 flex items-center gap-3">
              <Portrait who="milo" expression={miloEndExp} size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
              <div className="font-mono text-xs font-bold">
                <div>Milo</div>
                <div className="uppercase">{miloEndExp}</div>
              </div>
            </div>
            <div className="panel-frame-red p-3 flex items-center gap-3">
              <Portrait who="nira" expression={niraEndExp} size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
              <div className="font-mono text-xs font-bold">
                <div>Nira</div>
                <div className="uppercase">{niraEndExp}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 panel-frame p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="font-mono text-xs font-bold tabular-nums">
              {gameComplete
                ? 'Story Complete — All 5 Chapters & Ending Reached'
                : ch1Complete
                  ? 'Chapter 1 Complete'
                  : 'Encounter Complete'} · Seed {state.seed} · {state.rng.rollCount} rolls
            </p>
            <h2 className="font-display text-4xl font-black tracking-tight">
              {gameComplete && selectedEndingDef
                ? `Ending: ${selectedEndingDef.title}`
                : ch1Complete
                  ? 'Chapter 1: Room 19 Complete'
                  : copy.headline}
            </h2>
            <div className="caption-box p-5">
              <p className="font-display text-lg font-medium leading-relaxed">
                {gameComplete && selectedEndingDef
                  ? selectedEndingDef.lastImage
                  : ch1Complete
                    ? state.flags.room_confessed
                      ? 'You told Nira there was never a studio. Door 19 thins under the monsoon. One red pocket opens.'
                      : 'Door 19 stays stubbornly real behind you. The first lie keeps its slot in your coat.'
                    : copy.caption}
              </p>
            </div>
            <p className="text-base">{state.summaryNote || copy.note}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 font-mono text-sm font-bold tabular-nums">
              <div className="border-2 border-[#FFFFFF] p-3">
                <div className="text-xs">Composure</div>
                <div className="mt-1 text-lg">{state.composure}/{state.maxComposure}</div>
              </div>
              <div className="border-2 border-[#FFFFFF] p-3">
                <div className="text-xs">Pockets</div>
                <div className="mt-1 text-lg">{pocketsUsed}/{state.maxPockets}</div>
              </div>
              <div className="border-2 border-[#FFFFFF] p-3">
                <div className="text-xs">Witnesses</div>
                <div className="mt-1 text-lg">{state.witnesses}</div>
              </div>
              <div className="border-2 border-[#FFFFFF] p-3">
                <div className="text-xs">Debt</div>
                <div className="mt-1 text-lg">{state.debt}</div>
              </div>
            </div>

            {/* Carried flags readout */}
            <div className="border-t-2 border-[#FFFFFF] pt-3 space-y-2">
              <div className="font-mono text-xs font-black uppercase">Flags carried forward</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-mono">
                {flagEntries.map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-[#FFFFFF] pb-0.5">
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
              <div className="text-xs font-mono pt-1">
                Seed variations: Zoya Rahman-Silva’s <strong>{state.variations.zoyaParty}</strong> · police route <strong>{state.variations.policeRoute}</strong> · receipt <strong>{state.variations.receiptDrink}</strong> ({state.variations.receiptPartner})
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t-2 border-[#FFFFFF] pt-5">
            <button
              type="button"
              onClick={onSave}
              className="noir-btn min-h-[44px] border-[3px] border-[#FFFFFF] bg-[#FFFFFF] px-5 py-2 text-sm font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] whitespace-nowrap shrink-0"
            >
              Save to Slot
            </button>
            <button
              type="button"
              onClick={onReplaySameSeed}
              className="noir-btn min-h-[44px] border-2 border-[#FFFFFF] bg-[#000000] px-5 py-2 text-sm font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
            >
              Replay Same Seed
            </button>
            <button
              type="button"
              onClick={onNewGame}
              className="noir-btn min-h-[44px] border-2 border-[#FFFFFF] bg-[#000000] px-5 py-2 text-sm font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
            >
              New Seed
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="noir-btn min-h-[44px] border-2 border-[#FFFFFF] bg-[#000000] px-5 py-2 text-sm font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
            >
              Title
            </button>
          </div>
        </div>
      </div>

      {/* Exact ending check order & Lodger's question preview (per story.md) */}
      {ch1Complete && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="panel-frame p-5 space-y-3">
              <h3 className="font-display text-xl font-black border-b-2 border-[#FFFFFF] pb-2">
                Ending check order (preview)
              </h3>
              <p className="font-mono text-xs tabular-nums">
                Unconfessed lies: {endingEval.unconfessedLies} + Debt penalty (≥5): {endingEval.debtPenalty} = <strong>{endingEval.totalEffectiveLies}</strong> effective lies.
              </p>
              <p className="text-sm font-bold">
                {endingEval.forcedEnding === 'better_man'
                  ? 'Right now (3+ effective lies), the final check would force: The Better Man.'
                  : `Earned options open so far: ${endingEval.availableEndings.map((e) => e.title).join(', ')}.`}
              </p>
              <p className="text-xs font-mono">
                Nira’s ending line (Trust {state.trust.nira}/10): {endingEval.niraFinalLine}
              </p>
              <p className="text-xs font-mono">
                Biscuit survives (Trust {state.trust.biscuit}/10, needs 7+): {endingEval.biscuitSurvives ? 'Yes' : 'Not yet'}
              </p>
            </div>

            <div className="panel-frame-red p-5 space-y-3">
              <h3 className="font-display text-xl font-black border-b-2 border-[#E01616] pb-2">
                The Lodger’s question (preview)
              </h3>
              <p className="text-sm">{LODGER_QUESTION.setting}</p>
              <div className="caption-box p-3">
                <p className="font-display text-base font-bold text-[#000000]">{LODGER_QUESTION.question}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {LODGER_QUESTION.answers.map((ans) => (
                  <button
                    key={ans.id}
                    type="button"
                    onClick={() => setLodgerChoiceId(ans.id)}
                    className={`noir-btn border-2 px-3 py-1.5 text-xs font-bold ${
                      lodgerChoiceId === ans.id
                        ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                        : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
                    }`}
                  >
                    {ans.label}
                  </button>
                ))}
              </div>
              {chosenLodger && (
                <p className="font-display text-base font-bold border-l-4 border-[#E01616] pl-3">
                  {chosenLodger.reply}
                </p>
              )}
            </div>
          </div>

          {/* Part 3: Line 30 final scene & Today's Rain / Second Draft stamp */}
          <div className="grid gap-5 lg:grid-cols-2">
            {endingEval.thirtiethNameSceneOpen ? (
              <div className="caption-box p-5 space-y-2">
                <div className="font-mono text-xs font-black uppercase text-[#E01616]">
                  {THIRTIETH_NAME_SCENE.heading}
                </div>
                <p className="font-display text-base font-bold leading-relaxed text-[#000000]">
                  {THIRTIETH_NAME_SCENE.text}
                </p>
              </div>
            ) : (
              <div className="panel-frame p-5 space-y-2">
                <div className="font-mono text-xs font-black uppercase">
                  Line 30 · Witness Register
                </div>
                <p className="text-sm leading-relaxed">
                  {line30Restored && endingEval.forcedEnding === 'better_man'
                    ? THIRTIETH_NAME_SCENE.excludedNote
                    : 'Find all 3 optional clues (school photo, flood mark, childhood name) in the Journal’s Name #30 tab and restore Milo’s name to unlock this final scene.'}
                </p>
              </div>
            )}

            <div className="panel-frame p-5 space-y-2.5">
              <div className="flex items-center justify-between border-b-2 border-[#FFFFFF] pb-1.5">
                <span className="font-mono text-xs font-black uppercase">
                  Run comparison stamp
                </span>
                <span className="font-mono text-xs font-bold">{activeReplayDef.label}</span>
              </div>
              <p className="border-2 border-[#FFFFFF] bg-[#000000] px-3 py-2 font-mono text-xs font-bold break-all">
                {stampText}
              </p>
              {state.secondDraftLie && state.secondDraftLie in SECOND_DRAFT_LIE_COPY && (
                <p className="font-mono text-xs text-[#E01616] font-bold">
                  Second Draft started true: “{SECOND_DRAFT_LIE_COPY[state.secondDraftLie as keyof typeof SECOND_DRAFT_LIE_COPY].title}”
                </p>
              )}
              <p className="text-xs leading-relaxed">
                This ending has been recorded for your next <strong>Second Draft</strong> run.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
