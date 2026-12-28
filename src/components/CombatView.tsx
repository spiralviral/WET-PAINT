import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { RESCUE_SCENES, type CompanionId } from '../data/companions';
import { SCENE_TRICKS, TALK_OPTIONS } from '../data/encounters';
import { getEffectiveSkill } from '../game/engine';
import type { NightBleedId } from '../game/nightBleed';
import type { CombatMenuCategory, EnemyState, GameState } from '../types/game';
import { AnimatedDie } from './AnimatedDie';
import { CompanionOrderPanel } from './CompanionOrderPanel';
import {
  Portrait,
  type PetrovExpression,
  type MiloExpression,
  type MoreExpression,
  type AoifeExpression,
} from './Portraits';
import { SceneArt } from './SceneArt';

interface CombatViewProps {
  state: GameState;
  bleed: NightBleedId;
  bleedIntensity: number;
  onSetMenu: (menu: CombatMenuCategory) => void;
  onStrike: (enemyId: 'more' | 'jadhav') => void;
  onTalk: (talkId: string) => void;
  onLook: (enemyId: 'more' | 'jadhav') => void;
  onSceneTrick: (trickId: string) => void;
  onUseItem: (itemId: string) => void;
  onRun: () => void;
  onBargain: (accept: boolean) => void;
  onAoifeRescue: (choiceId: string) => void;
  onOrder: (companionId: CompanionId, orderId: string) => void;
}

function statusWord(enemy: EnemyState): string {
  switch (enemy.status) {
    case 'active':
      return 'Standing';
    case 'shaken':
      return 'Shaken';
    case 'fled':
      return 'Fled';
    case 'stood_down':
      return 'Stood down';
    case 'defeated':
      return 'Down';
  }
}

function moreExpression(e: EnemyState): MoreExpression {
  if (e.status === 'defeated' || e.hp < e.maxHp) return e.status === 'shaken' ? 'shaken' : 'struck';
  if (e.status === 'shaken' || e.status === 'fled' || e.status === 'stood_down' || e.nerve <= 2) return 'shaken';
  if (e.weaknessRevealed || e.offBalance) return 'suspicious';
  return 'stern';
}

function jadhavExpression(e: EnemyState): PetrovExpression {
  if (e.status === 'fled' || e.status === 'stood_down' || e.status === 'defeated') return 'resigned';
  if (e.status === 'shaken' || e.nerve <= 2) return 'shaken';
  if (e.weaknessRevealed || e.offBalance || e.hp < e.maxHp) return 'nervous';
  return 'tense';
}

/** 1-bit discrete pip bar — pure #FFFFFF filled blocks, hollow #000000 bordered blocks, zero grey. */
function PipBar({
  value,
  max,
  accent = 'white',
}: {
  value: number;
  max: number;
  accent?: 'white' | 'red';
}) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: max }).map((_, i) => (
        <div
          key={i}
          className={`h-2.5 flex-1 border ${
            i < value
              ? accent === 'red'
                ? 'border-[#E01616] bg-[#E01616]'
                : 'border-[#FFFFFF] bg-[#FFFFFF]'
              : 'border-[#FFFFFF] bg-[#000000]'
          }`}
        />
      ))}
    </div>
  );
}

export function CombatView({
  state,
  bleed,
  bleedIntensity,
  onSetMenu,
  onStrike,
  onTalk,
  onLook,
  onSceneTrick,
  onUseItem,
  onRun,
  onBargain,
  onAoifeRescue,
  onOrder,
}: CombatViewProps) {
  const combat = state.combat;
  const [focusIdx, setFocusIdx] = useState(0);

  const liveEnemies = combat
    ? combat.enemies.filter((e) => e.status === 'active' || e.status === 'shaken')
    : [];
  const usableItems = combat
    ? state.pockets.filter(
        (p) =>
          (p.id === 'item_room_photos' ||
            p.id === 'item_ledger_page' ||
            p.id === 'item_bar_receipt') &&
          !combat.usedItems.includes(p.id)
      )
    : [];
  const availableTalk = TALK_OPTIONS.filter((t) =>
    t.requiresFlag ? Boolean(state.flags[t.requiresFlag]) : true
  );
  const availableTricks = combat
    ? SCENE_TRICKS.filter((t) => !combat.usedSceneTricks.includes(t.id))
    : [];

  const eye = getEffectiveSkill(state, 'eye');
  const mouth = getEffectiveSkill(state, 'mouth');
  const hands = getEffectiveSkill(state, 'hands');
  const legs = getEffectiveSkill(state, 'legs');
  const runBonus = combat
    ? (combat.usedSceneTricks.includes('wet_floor') ? 2 : 0) +
      (combat.doorBarricaded ? 2 : 0) +
      (combat.enemies.some((e) => e.weaknessRevealed) ? 1 : 0)
    : 0;
  const runTarget = 12 + (combat?.route === 'both' ? 1 : 0);

  const artId =
    combat?.route === 'stairs'
      ? 'police_stairs'
      : combat?.route === 'roof'
        ? 'police_roof'
        : 'police_both';

  useEffect(() => {
    setFocusIdx(0);
  }, [combat?.menu, combat?.turn]);

  useEffect(() => {
    if (!combat) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (combat.busy) return;

      if (combat.bargainOffer?.active) {
        if (e.key === '1') {
          e.preventDefault();
          onBargain(true);
        } else if (e.key === '2' || e.key === 'Escape') {
          e.preventDefault();
          onBargain(false);
        }
        return;
      }

      if (combat.turn === 'nira_rescue') {
        const num = Number(e.key);
        if (num >= 1 && num <= RESCUE_SCENES.length) {
          e.preventDefault();
          onAoifeRescue(RESCUE_SCENES[num - 1].id);
        }
        return;
      }

      if (combat.turn !== 'player') return;

      if (e.key === 'Escape' && combat.menu !== 'root') {
        e.preventDefault();
        onSetMenu('root');
        return;
      }

      if (combat.menu === 'root') {
        if (e.key === '1') { e.preventDefault(); onSetMenu('strike'); }
        else if (e.key === '2') { e.preventDefault(); onSetMenu('talk'); }
        else if (e.key === '3') { e.preventDefault(); onSetMenu('look'); }
        else if (e.key === '4') { e.preventDefault(); onSetMenu('item_scene'); }
        else if (e.key === '5') { e.preventDefault(); onRun(); }
        return;
      }

      const num = Number(e.key);
      if (combat.menu === 'strike' && num >= 1 && num <= liveEnemies.length) {
        e.preventDefault();
        onStrike(liveEnemies[num - 1].id);
      } else if (combat.menu === 'look' && num >= 1 && num <= liveEnemies.length) {
        e.preventDefault();
        onLook(liveEnemies[num - 1].id);
      } else if (combat.menu === 'talk' && num >= 1 && num <= availableTalk.length) {
        e.preventDefault();
        onTalk(availableTalk[num - 1].id);
      } else if (combat.menu === 'item_scene') {
        const combinedCount = availableTricks.length + usableItems.length;
        if (num >= 1 && num <= combinedCount) {
          e.preventDefault();
          if (num <= availableTricks.length) {
            onSceneTrick(availableTricks[num - 1].id);
          } else {
            onUseItem(usableItems[num - 1 - availableTricks.length].id);
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    availableTalk,
    availableTricks,
    combat,
    liveEnemies,
    onBargain,
    onLook,
    onAoifeRescue,
    onRun,
    onSceneTrick,
    onSetMenu,
    onStrike,
    onTalk,
    onUseItem,
    usableItems,
  ]);

  if (!combat) return null;

  const miloExp: MiloExpression =
    combat.miloDowned || state.composure <= 3
      ? 'hurt'
      : combat.menu === 'talk'
        ? 'lying'
        : state.traits.law >= 1
          ? 'steady'
          : 'alert';

  const niraExp: AoifeExpression =
    combat.turn === 'nira_rescue' || combat.turn === 'nira'
      ? 'angry'
      : state.composure <= 3
        ? 'searching'
        : 'guarded';

  const turnLabel =
    combat.turn === 'nira_rescue'
      ? 'Play as Aoife'
      : combat.turn === 'nira'
        ? 'Aoife acting…'
        : combat.turn === 'enemy'
          ? 'Police acting…'
          : 'Milo’s turn';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-5 py-5">
      {/* Header strip */}
      <div className="panel-frame px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5">
          <h2 className="font-display text-2xl font-black">The police arrive</h2>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-sm font-bold tabular-nums">Round {combat.round}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-sm font-bold">{turnLabel}</span>
        </div>
        <div className="font-mono text-xs font-bold tabular-nums">
          Route: {combat.route} · Mood: {combat.mood.mood} (2d6 [{combat.mood.rolls.join(', ')}] = {combat.mood.total})
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left: Action panel + Enemy comic cards */}
        <div className="lg:col-span-5 space-y-4">
          <SceneArt
            art={artId}
            bleed={bleed}
            bleedIntensity={bleedIntensity}
            label="Two Civic Wardens silhouetted in doorway 19"
            className="aspect-[16/10] w-full"
          />

          <div className="space-y-3">
            {combat.enemies.map((enemy) => {
              const isOut =
                enemy.status === 'defeated' ||
                enemy.status === 'fled' ||
                enemy.status === 'stood_down';
              const exp = enemy.id === 'more' ? moreExpression(enemy) : jadhavExpression(enemy);
              return (
                <div
                  key={enemy.id}
                  className={`border-[3px] p-3.5 ${
                    isOut ? 'border-[#FFFFFF] dither-12' : 'border-[#FFFFFF] bg-[#000000]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <Portrait
                      who={enemy.id}
                      expression={exp}
                      size="md"
                      bleed={bleed}
                      bleedIntensity={bleedIntensity}
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-display text-lg font-bold">{enemy.name}</span>
                        <span className="font-mono text-xs font-bold uppercase">
                          {statusWord(enemy)} · {exp}
                        </span>
                      </div>

                      <div className="space-y-1.5 font-mono text-xs font-bold tabular-nums">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span>Health</span>
                            <span>{enemy.hp}/{enemy.maxHp}</span>
                          </div>
                          <PipBar value={enemy.hp} max={enemy.maxHp} />
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span>Nerve</span>
                            <span>{enemy.nerve}/{enemy.maxNerve}</span>
                          </div>
                          <PipBar value={enemy.nerve} max={enemy.maxNerve} accent={enemy.nerve <= 2 ? 'red' : 'white'} />
                        </div>
                      </div>

                      {enemy.weaknessRevealed && (
                        <p className="caption-box-tight px-2.5 py-1.5 text-xs font-bold">
                          Weakness: {enemy.weaknessText}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Hero portraits + Command Panel + Doorway Log */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="panel-frame p-3 flex items-center gap-3.5">
              <Portrait
                who="milo"
                expression={miloExp}
                size="md"
                bleed={bleed}
                bleedIntensity={bleedIntensity}
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex justify-between text-base font-bold">
                  <span>Milo</span>
                  <span className="font-mono text-sm tabular-nums">
                    {state.composure}/{state.maxComposure}
                  </span>
                </div>
                <PipBar
                  value={state.composure}
                  max={state.maxComposure}
                  accent={state.composure <= 3 ? 'red' : 'white'}
                />
                <p className="font-mono text-xs font-bold tabular-nums">
                  {miloExp} · Scars {state.scars.length} · Law {state.traits.law >= 0 ? `+${state.traits.law}` : state.traits.law}
                </p>
              </div>
            </div>

            <div className="panel-frame-red p-3 flex items-center gap-3.5">
              <Portrait
                who="nira"
                expression={niraExp}
                size="md"
                bleed={bleed}
                bleedIntensity={bleedIntensity}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex justify-between text-base font-bold">
                  <span>Aoife</span>
                  <span className="font-mono text-sm tabular-nums">
                    Trust {state.trust.nira}/10
                  </span>
                </div>
                <p className="font-mono text-xs font-bold uppercase">{niraExp}</p>
                <p className="text-xs leading-snug">
                  Scripted ally · takes her turn automatically
                </p>
              </div>
            </div>
          </div>

          {combat.bargainOffer?.active && (
            <div className="caption-box-red p-5 space-y-3">
              <p className="font-mono text-xs font-black uppercase">
                Bargain offered · {combat.bargainOffer.enemyName}
              </p>
              <p className="font-display text-lg font-bold leading-snug">
                {combat.bargainOffer.prompt}
              </p>
              <p className="font-mono text-xs font-bold">{combat.bargainOffer.costText}</p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onBargain(true)}
                  className="noir-btn min-h-[44px] border-2 border-[#000000] bg-[#000000] px-5 py-2 text-sm font-bold text-[#FFFFFF] hover:bg-[#E01616] hover:border-[#E01616]"
                >
                  1. Accept bargain
                </button>
                <button
                  type="button"
                  onClick={() => onBargain(false)}
                  className="noir-btn min-h-[44px] border-2 border-[#000000] bg-[#FFFFFF] px-5 py-2 text-sm font-bold text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                >
                  2. Refuse
                </button>
              </div>
            </div>
          )}

          {combat.turn === 'nira_rescue' && !combat.bargainOffer?.active && (
            <div className="panel-frame-red p-5 space-y-3">
              <div className="flex items-center gap-3">
                <Portrait who="nira" expression="angry" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                <Portrait who="biscuit" expression="barking" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                <div>
                  <h3 className="font-display text-2xl font-black">
                    Milo is down — Aoife or Biscuit takes over
                  </h3>
                  <p className="text-sm">
                    At 0 Composure, the next blow drops you. No game-over screen.
                  </p>
                </div>
              </div>
              <div className="space-y-2.5 pt-1">
                {RESCUE_SCENES.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onAoifeRescue(c.id)}
                    className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-4 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    <div className="text-base font-bold">
                      {idx + 1}. {c.label}
                    </div>
                    <p className="mt-1 text-sm">{c.detail}</p>
                    <p className="mt-1 font-mono text-xs font-bold">{c.effectText}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {combat.turn !== 'nira_rescue' && !combat.bargainOffer?.active && (
            <div className="panel-frame p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#FFFFFF] pb-2">
                <div className="flex items-center gap-2.5">
                  {combat.menu !== 'root' && (
                    <button
                      type="button"
                      onClick={() => onSetMenu('root')}
                      className="noir-btn flex items-center gap-1 border-2 border-[#FFFFFF] bg-[#000000] px-3 py-1 text-xs font-bold hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Back
                    </button>
                  )}
                  <h3 className="text-base font-bold">
                    {combat.menu === 'root' && 'Choose action'}
                    {combat.menu === 'strike' && 'Strike — always lands'}
                    {combat.menu === 'talk' && `Talk — Mouth (${mouth >= 0 ? `+${mouth}` : mouth})`}
                    {combat.menu === 'look' && `Look — Eye (${eye >= 0 ? `+${eye}` : eye})`}
                    {combat.menu === 'item_scene' && 'Scene tricks (no roll) & items'}
                  </h3>
                </div>
                <span className="font-mono text-xs font-bold">
                  {combat.busy ? 'Resolving…' : combat.menu === 'root' ? 'Keys 1–5' : 'Esc back'}
                </span>
              </div>

              {combat.menu === 'root' && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    {
                      k: '1',
                      title: 'Strike',
                      meta: `d4 + Hands (${hands >= 0 ? `+${hands}` : hands}) · always lands`,
                      danger: 'Law −2',
                      isDanger: true,
                      onClick: () => onSetMenu('strike'),
                      disabled: combat.busy,
                    },
                    {
                      k: '2',
                      title: 'Talk',
                      meta: `d20 + Mouth (${mouth >= 0 ? `+${mouth}` : mouth}) · drops nerve`,
                      danger: 'Fail costs turn',
                      isDanger: false,
                      onClick: () => onSetMenu('talk'),
                      disabled: combat.busy,
                    },
                    {
                      k: '3',
                      title: 'Look',
                      meta: `d20 + Eye (${eye >= 0 ? `+${eye}` : eye}) vs 8 · weakness`,
                      danger: '+2 to Talk',
                      isDanger: false,
                      onClick: () => onSetMenu('look'),
                      disabled: combat.busy,
                    },
                    {
                      k: '4',
                      title: 'Scene / Item',
                      meta: `${availableTricks.length} tricks · ${usableItems.length} items`,
                      danger: 'No roll',
                      isDanger: false,
                      onClick: () => onSetMenu('item_scene'),
                      disabled: combat.busy || (availableTricks.length === 0 && usableItems.length === 0),
                    },
                  ].map((btn, idx) => (
                    <button
                      key={btn.k}
                      type="button"
                      disabled={btn.disabled}
                      onMouseEnter={() => setFocusIdx(idx)}
                      onClick={btn.onClick}
                      className={`noir-btn border-[3px] p-3.5 text-left disabled:opacity-40 ${
                        focusIdx === idx && !btn.disabled
                          ? btn.isDanger
                            ? 'border-[#E01616] bg-[#FFFFFF] text-[#000000]'
                            : 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                          : btn.isDanger
                            ? 'border-[#E01616] bg-[#000000] text-[#FFFFFF]'
                            : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-base font-black">{btn.k}. {btn.title}</span>
                        <span className="font-mono text-xs font-bold">{btn.danger}</span>
                      </div>
                      <p className="mt-1 font-mono text-xs">{btn.meta}</p>
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={combat.busy}
                    onMouseEnter={() => setFocusIdx(4)}
                    onClick={onRun}
                    className={`noir-btn sm:col-span-2 border-[3px] p-3.5 text-left disabled:opacity-40 ${
                      focusIdx === 4 && !combat.busy
                        ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                        : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-base font-black">5. Run for the stairs</span>
                      <span className="font-mono text-xs font-bold">
                        d20 + Legs ({legs >= 0 ? `+${legs}` : legs})
                        {runBonus > 0 ? ` + Scene (+${runBonus})` : ''} vs {runTarget}
                      </span>
                    </div>
                    <p className="mt-1 text-sm">
                      Better than fighting. Fail leaves you in reach of the baton.
                    </p>
                  </button>
                </div>
              )}

              {combat.menu === 'strike' && (
                <div className="space-y-2.5">
                  {liveEnemies.map((e, idx) => (
                    <button
                      key={e.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onStrike(e.id)}
                      className="noir-btn w-full border-[3px] border-[#E01616] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex justify-between text-base font-bold">
                        <span>{idx + 1}. {e.name}</span>
                        <span className="font-mono text-sm tabular-nums">HP {e.hp}/{e.maxHp}</span>
                      </div>
                      <p className="mt-1 font-mono text-xs font-bold">
                        Danger: Law −2 · Blow always lands for d4 + {Math.max(0, hands)} dmg
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {combat.menu === 'look' && (
                <div className="space-y-2.5">
                  {liveEnemies.map((e, idx) => (
                    <button
                      key={e.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onLook(e.id)}
                      className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex justify-between text-base font-bold">
                        <span>{idx + 1}. Study {e.name}</span>
                        <span className="font-mono text-xs">
                          {e.weaknessRevealed ? 'Already read' : `d20 + ${eye} vs 8`}
                        </span>
                      </div>
                      <p className="mt-1 text-sm">
                        Reveals what cracks his nerve. No violence penalty.
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {combat.menu === 'talk' && (
                <div className="space-y-2.5">
                  {availableTalk.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onTalk(t.id)}
                      className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-base font-bold">
                        <span>{idx + 1}. {t.label}</span>
                        <span className="font-mono text-xs">Target {t.baseTarget}</span>
                      </div>
                      <p className="mt-1 text-sm">{t.detail}</p>
                      <p className="mt-1 font-mono text-xs font-bold">{t.dangerNote}</p>
                    </button>
                  ))}
                </div>
              )}

              {combat.menu === 'item_scene' && (
                <div className="space-y-2.5">
                  {availableTricks.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onSceneTrick(t.id)}
                      className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-base font-bold">
                        <span>{idx + 1}. {t.label}</span>
                        <span className="font-mono text-xs font-bold">Scene · No roll</span>
                      </div>
                      <p className="mt-1 text-sm">{t.detail}</p>
                      <p className="mt-1 font-mono text-xs font-bold">{t.effectText}</p>
                    </button>
                  ))}

                  {usableItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={combat.busy}
                      onClick={() => onUseItem(item.id)}
                      className="noir-btn w-full border-[3px] border-[#FFFFFF] bg-[#000000] p-3.5 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-base font-bold">
                        <span>{availableTricks.length + idx + 1}. Use {item.name}</span>
                        <span className="font-mono text-xs font-bold">Pocket · No roll</span>
                      </div>
                      <p className="mt-1 text-sm">{item.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Doorway comic log */}
          <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4">
            <h4 className="font-mono text-xs font-black uppercase pb-2 border-b-2 border-[#FFFFFF]">
              Doorway log
            </h4>
            <div className="mt-2.5 max-h-48 overflow-y-auto space-y-2.5 pr-1">
              {combat.log.map((entry) => (
                <p key={entry.id} className="text-sm leading-relaxed text-[#FFFFFF]">
                  <span
                    className={`font-mono text-xs font-black uppercase mr-2 px-1.5 py-0.5 ${
                      entry.actor === 'nira'
                        ? 'bg-[#E01616] text-[#FFFFFF]'
                        : entry.actor === 'milo'
                          ? 'bg-[#FFFFFF] text-[#000000]'
                          : 'border border-[#FFFFFF] text-[#FFFFFF]'
                    }`}
                  >
                    {entry.actor === 'milo'
                      ? 'Milo'
                      : entry.actor === 'nira'
                        ? 'Aoife'
                        : entry.actor === 'enemy'
                          ? 'Police'
                          : entry.actor === 'companion'
                            ? 'Ally'
                            : entry.actor === 'scene'
                              ? 'Room'
                              : 'Note'}
                  </span>
                  {entry.text}
                </p>
              ))}
            </div>
          </div>

          <CompanionOrderPanel
            mode="menu"
            trust={state.trust}
            activeIds={['nira', 'kale', 'philo', 'biscuit']}
            feedback={combat.lastCompanionFeedback}
            disabled={combat.busy || combat.turn !== 'player'}
            onGiveOrder={onOrder}
          />
        </div>
      </div>

      <AnimatedDie roll={state.latestRoll} seed={state.seed} rollCount={state.rng.rollCount} />
    </div>
  );
}
