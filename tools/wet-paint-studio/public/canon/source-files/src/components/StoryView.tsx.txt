import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getDynamicChapter1LineText } from '../data/chapter1Extended';
import {
  getActiveCh5Betrayals,
  getDynamicChapterLineText,
} from '../data/chapterSeedVariations';
import type { CompanionId } from '../data/companions';
import { evaluateEndings } from '../data/endings';
import { DRY_MONTH_BLOCKED_CHOICES, PLAIN_SPEECH_BLOCKED_CHOICES } from '../data/replayModes';
import { THIRTIETH_NAME_SCENE } from '../data/thirtiethName';
import { getDynamicAoifeSubtitle } from '../game/alignmentLogic';
import type { NightBleedId } from '../game/nightBleed';
import { getSceneAtmosphereProfile } from '../game/sceneProfiles';
import type { GameState, StoryChoice, StoryNode } from '../types/game';
import { DiceStrip } from './DiceToast';
import { Portrait, resolvePortraitWho, type MiloExpression, type NiraExpression } from './Portraits';
import { ClueInsetPanel } from './ClueInsetPanel';
import { SceneArt } from './SceneArt';

interface StoryViewProps {
  state: GameState;
  node: StoryNode;
  bleed: NightBleedId;
  bleedIntensity: number;
  onAdvanceLine: () => void;
  onRevealAllLines?: () => void;
  onChoose: (choice: StoryChoice) => void;
  onBetrayalWinBack?: (companionId: CompanionId) => void;
}

function miloExprForState(state: GameState): MiloExpression {
  if (state.composure <= 3 || state.scars.length > 0) return 'hurt';
  if (state.traits.honesty < 0) return 'lying';
  if (state.currentNodeId === 'ch1_room19') return 'alert';
  if (state.traits.self > 0) return 'steady';
  return 'hungover';
}

function niraExprForState(state: GameState): NiraExpression {
  if (state.flags.ledger_page) return 'angry';
  if (state.flags.room_photos || state.flags.shirt_used_on_body) return 'soft';
  if (state.currentNodeId === 'ch1_room19') return 'searching';
  return 'guarded';
}

function choiceMarksLieOrBlood(choice: StoryChoice): boolean {
  const txt = `${choice.dangerNote} ${choice.effectSummary}`.toLowerCase();
  return (
    txt.includes('burden') ||
    txt.includes('honesty −1') ||
    txt.includes('law −1') ||
    txt.includes('red paint')
  );
}

export function StoryView({
  state,
  node,
  bleed,
  bleedIntensity,
  onAdvanceLine,
  onRevealAllLines,
  onChoose,
  onBetrayalWinBack,
}: StoryViewProps) {
  const [focusIdx, setFocusIdx] = useState(0);
  const allLinesVisible = state.seenLineCount >= node.lines.length;
  const visibleLines = node.lines.slice(0, Math.min(state.seenLineCount, node.lines.length));

  const availableChoices = node.choices.filter((c) => {
    if (c.hideIfFlag && state.flags[c.hideIfFlag]) return false;
    if (c.requiresFlag && !state.flags[c.requiresFlag]) return false;
    if (c.isInspect && state.inspectedChoiceIds.includes(c.id)) return false;
    return true;
  });

  const endingEval = node.id === 'ch5_choose_ending' || node.id === 'end_lodger_question'
    ? evaluateEndings(state)
    : null;

  const getLockReason = (choice: StoryChoice): string | null => {
    if (state.replayMode === 'plain_speech' && PLAIN_SPEECH_BLOCKED_CHOICES.has(choice.id)) {
      return 'Locked by Plain Speech';
    }
    if (state.replayMode === 'dry_month' && DRY_MONTH_BLOCKED_CHOICES.has(choice.id)) {
      return 'Locked by Dry Month';
    }
    if (choice.id === 'ch4_stay_with_nira') {
      if (state.trust.nira < 7) return `Needs Nira Trust 7+ (currently ${state.trust.nira}/10)`;
      if (!state.flags.ch3_slept) return 'Needs rest at Dr. Anu’s clinic in Ch. 3';
    }
    if (node.id === 'ch5_choose_ending' && endingEval) {
      const map: Record<string, string> = {
        pick_names_read: 'names_read',
        pick_official_truth: 'official_truth',
        pick_broken_bell: 'broken_bell',
        pick_new_registrar: 'new_registrar',
        pick_better_man: 'better_man',
      };
      const eid = map[choice.id];
      if (eid) {
        if (endingEval.forcedEnding === 'better_man') {
          if (eid !== 'better_man') return 'Forced into The Better Man (3+ effective lies)';
        } else {
          if (eid === 'better_man') return 'Not forced (under 3 effective lies)';
          if (!endingEval.availableEndings.some((e) => e.id === eid)) {
            return 'Requirements not met yet';
          }
        }
      }
    }
    return null;
  };

  const getLineText = (lineId: string, baseText: string): string => {
    if (node.id === 'end_lodger_question' && endingEval) {
      if (lineId === 'elq_line30') {
        const forcedBM = state.flags.selected_ending === 'better_man' || endingEval.forcedEnding === 'better_man';
        if (state.flags.thirtieth_name_restored && !forcedBM) {
          return `${THIRTIETH_NAME_SCENE.heading}: ${THIRTIETH_NAME_SCENE.text}`;
        }
        if (state.flags.thirtieth_name_restored && forcedBM) {
          return THIRTIETH_NAME_SCENE.excludedNote;
        }
        return 'Line 30 stays scraped blank beneath twenty-nine dry signatures.';
      }
      if (lineId === 'elq_nira') {
        return `Nira Sawant (Trust ${state.trust.nira}/10): ${endingEval.niraFinalLine}`;
      }
      if (lineId === 'elq_biscuit') {
        return endingEval.biscuitSurvives
          ? 'Biscuit (Trust 7+): Someone chooses to believe him on purpose, knowing what he is. He stays alive beside Milo’s dry boot.'
          : 'Biscuit (Trust under 7): As the old lie thins, the stray dog steps back into the rain and vanishes before sunrise.';
      }
    }
    return getDynamicChapterLineText(state, lineId, getDynamicChapter1LineText(state, lineId, baseText));
  };

  const profile = getSceneAtmosphereProfile(node.id, node.chapter);
  const betrayals = node.id === 'ch5_betrayals' ? getActiveCh5Betrayals(state) : [];

  const miloExp = miloExprForState(state);
  const niraExp = niraExprForState(state);

  useEffect(() => {
    setFocusIdx(0);
  }, [node.id, availableChoices.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (!allLinesVisible) {
        if (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'c') {
          e.preventDefault();
          onAdvanceLine();
        }
        return;
      }

      if (e.key === 'ArrowDown' || (e.key.toLowerCase() === 's' && e.shiftKey)) {
        e.preventDefault();
        setFocusIdx((i) => (i + 1) % Math.max(1, availableChoices.length));
        return;
      }
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        setFocusIdx(
          (i) => (i - 1 + Math.max(1, availableChoices.length)) % Math.max(1, availableChoices.length)
        );
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        const picked = availableChoices[focusIdx];
        if (picked && !getLockReason(picked)) {
          e.preventDefault();
          onChoose(picked);
        }
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= availableChoices.length) {
        const picked = availableChoices[num - 1];
        if (picked && !getLockReason(picked)) {
          e.preventDefault();
          onChoose(picked);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [allLinesVisible, availableChoices, focusIdx, onAdvanceLine, onChoose]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-5 py-6">
      {/* Comic page grid */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left comic tier: wide establishing panel + clue inset strip + Milo portrait reaction */}
        <div className="lg:col-span-5 space-y-4">
          <SceneArt
            art={node.art}
            bleed={bleed}
            bleedIntensity={bleedIntensity}
            rainIntensity={profile.rainIntensity}
            label={`${node.location} comic panel`}
            className="aspect-[16/10] w-full wp-panel-reveal"
          />

          {/* Paired chapter-matched detail inset comic panels */}
          <div className="grid grid-cols-2 gap-3">
            <ClueInsetPanel kind={profile.insetPair[0].kind} label={profile.insetPair[0].label} />
            <ClueInsetPanel kind={profile.insetPair[1].kind} label={profile.insetPair[1].label} />
          </div>

          {/* Milo inner voice status panel */}
          <div className="panel-frame p-4 flex items-center gap-4">
            <Portrait
              who="milo"
              expression={miloExp}
              size="md"
              bleed={bleed}
              bleedIntensity={bleedIntensity}
            />
            <div className="min-w-0 space-y-1">
              <div className="font-mono text-xs font-bold uppercase tracking-wide">
                {node.location} · {node.clockLabel}
              </div>
              <p className="font-display text-base font-bold leading-snug">
                Milo D’Souza ({miloExp})
              </p>
              <p className="text-sm leading-snug">
                {node.id === 'ch1_flat'
                  ? 'Inspect the room or answer Dr. Anu’s call.'
                  : 'Read the clues before the uniforms hit the door.'}
              </p>
            </div>
          </div>

          {state.lastReaction && (
            <div className="caption-box p-4 space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-black uppercase tracking-wide">
                  {state.lastReaction.title}
                </span>
                {state.lastReaction.effectLine && (
                  <span className="font-mono text-[11px] font-bold">
                    {state.lastReaction.effectLine}
                  </span>
                )}
              </div>
              <p className="font-display text-base leading-relaxed">
                {state.lastReaction.text}
              </p>
            </div>
          )}

          {state.recentComments.length > 0 && (
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-2.5">
              <div className="font-mono text-xs font-black uppercase border-b border-[#FFFFFF] pb-1">
                Companions react
              </div>
              {state.recentComments.map((c) => (
                <div
                  key={`${c.companionId}-${c.text.slice(0, 12)}`}
                  className={`border-l-4 pl-3 text-sm leading-snug ${
                    c.tone === 'clash' ? 'border-[#E01616]' : 'border-[#FFFFFF]'
                  }`}
                >
                  <strong className="font-mono text-xs uppercase mr-1.5">{c.name}:</strong>
                  <span>{c.text}</span>
                </div>
              ))}
            </div>
          )}

          {state.objectionNote && (
            <div className="border-[3px] border-[#E01616] bg-[#000000] p-4 space-y-1">
              <div className="font-mono text-xs font-black uppercase text-[#E01616]">
                Party of four objection
              </div>
              <p className="text-sm font-bold text-[#FFFFFF]">{state.objectionNote}</p>
            </div>
          )}
        </div>

        {/* Right comic tier: stacked caption boxes, dialogue panels, and choice cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-4">
            {visibleLines.map((line) => {
              const displayText = getLineText(line.id, line.text);
              if (line.kind === 'caption') {
                return (
                  <div key={line.id} className="caption-box p-5">
                    <p className="font-display text-[19px] leading-[1.58] font-medium">
                      {displayText}
                    </p>
                  </div>
                );
              }
              if (line.kind === 'message') {
                return (
                  <div
                    key={line.id}
                    className="panel-frame-red p-4 flex items-start gap-4"
                  >
                    <Portrait
                      who="nira"
                      expression={niraExp}
                      size="md"
                      bleed={bleed}
                      bleedIntensity={bleedIntensity}
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold uppercase tracking-wide">
                        Message · {line.speaker}
                      </p>
                      <p className="mt-1.5 font-display text-[18px] leading-relaxed font-bold">
                        “{displayText}”
                      </p>
                    </div>
                  </div>
                );
              }
              if (line.kind === 'dialogue') {
                const isNira = (line.speaker ?? '').includes('Aoife') || (line.speaker ?? '').includes('Nira');
                const who = resolvePortraitWho(line.speaker);
                return (
                  <div
                    key={line.id}
                    className={`wp-panel-reveal p-4 flex items-start gap-4 ${isNira ? 'panel-frame-red' : 'panel-frame'}`}
                  >
                    <Portrait
                      who={who}
                      expression={isNira ? niraExp : 'guarded'}
                      size="md"
                      bleed={bleed}
                      bleedIntensity={bleedIntensity}
                      label={`${line.speaker ?? who} portrait`}
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold uppercase tracking-wide">
                        {line.speaker}
                        {isNira ? ` (${niraExp}) · ${getDynamicAoifeSubtitle(state)}` : ''}
                      </p>
                      <p className="mt-1.5 font-display text-[18px] leading-relaxed font-bold">
                        {displayText}
                      </p>
                    </div>
                  </div>
                );
              }
              return (
                <div key={line.id} className="wp-panel-reveal border-2 border-[#FFFFFF] bg-[#000000] px-5 py-4">
                  <p className="text-[16px] leading-[1.68] text-[#FFFFFF] max-w-[66ch]">
                    {displayText}
                  </p>
                </div>
              );
            })}
          </div>

          {betrayals.length > 0 && (
            <div className="panel-frame-red p-4 space-y-3 wp-panel-reveal">
              <div className="font-mono text-xs font-black uppercase text-[#E01616]">
                Low-Trust Betrayal Vignettes ({betrayals.length})
              </div>
              {betrayals.map((b) => (
                <div key={b.companionId} className="border-2 border-[#FFFFFF] bg-[#000000] p-3 flex flex-col sm:flex-row sm:items-center gap-3">
                  <Portrait who={b.companionId} expression="shaken" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-sm font-black">{b.headline}</div>
                    <p className="text-xs leading-snug">{b.line}</p>
                    <p className="font-mono text-[11px] opacity-90">{b.truthPrompt}</p>
                  </div>
                  {onBetrayalWinBack && (
                    <button
                      type="button"
                      onClick={() => onBetrayalWinBack(b.companionId)}
                      className="noir-btn shrink-0 min-h-[40px] border-2 border-[#FFFFFF] bg-[#FFFFFF] px-3 py-1.5 text-xs font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                    >
                      Plain Truth (Mouth vs 12)
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {!allLinesVisible ? (
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onAdvanceLine}
                className="noir-btn min-h-[48px] inline-flex items-center gap-2 border-[3px] border-[#FFFFFF] bg-[#FFFFFF] px-7 py-2.5 text-base font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
              >
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              {onRevealAllLines && (
                <button
                  type="button"
                  onClick={onRevealAllLines}
                  className="noir-btn min-h-[40px] border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1.5 font-mono text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                >
                  Reveal all lines
                </button>
              )}
              <span className="font-mono text-xs font-bold">
                Enter / Space · Panel {state.seenLineCount}/{node.lines.length}
              </span>
            </div>
          ) : (
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between border-b-2 border-[#FFFFFF] pb-1.5 text-sm">
                <span className="font-bold">Next beat</span>
                <span className="font-mono text-xs font-bold">Keys 1–{availableChoices.length} or Enter</span>
              </div>

              {availableChoices.map((choice, idx) => {
                const isFocused = idx === focusIdx;
                const redMark = choiceMarksLieOrBlood(choice);
                const lockReason = getLockReason(choice);
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={Boolean(lockReason)}
                    onMouseEnter={() => setFocusIdx(idx)}
                    onClick={() => {
                      if (!lockReason) onChoose(choice);
                    }}
                    className={`noir-btn w-full text-left border-[3px] px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF] ${
                      lockReason
                        ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] opacity-45 cursor-not-allowed'
                        : isFocused
                          ? redMark
                            ? 'border-[#E01616] bg-[#FFFFFF] text-[#000000]'
                            : 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                          : redMark
                            ? 'border-[#E01616] bg-[#000000] text-[#FFFFFF]'
                            : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-sm font-black">{idx + 1}.</span>
                          <span className="text-base font-bold leading-snug">
                            {redMark && (
                              <span
                                className="inline-block h-2.5 w-2.5 mr-2 bg-[#E01616] align-middle"
                                aria-hidden="true"
                              />
                            )}
                            {choice.label}
                          </span>
                        </div>
                        <p className="mt-1 pl-6 text-sm leading-relaxed">
                          {choice.detail}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold pt-0.5 uppercase">
                        {lockReason
                          ? 'Locked'
                          : choice.isInspect
                            ? 'Inspect'
                            : choice.startCombat
                              ? 'Fight'
                              : 'Act'}
                      </span>
                    </div>
                    <div className="mt-2 pl-6 flex flex-wrap items-center gap-x-2 text-xs font-mono font-bold">
                      <span>{lockReason ?? choice.dangerNote}</span>
                      <span aria-hidden="true">·</span>
                      <span>{choice.effectSummary}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <DiceStrip roll={state.latestRoll} seed={state.seed} rollCount={state.rng.rollCount} />
    </div>
  );
}
