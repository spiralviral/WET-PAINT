import { useEffect, useState } from 'react';
import { RESCUE_SCENES, type CompanionId } from '../data/companions';
import { SCENE_TRICKS, TALK_OPTIONS } from '../data/encounters';
import { getEffectiveSkill } from '../game/engine';
import type { NightBleedId } from '../game/nightBleed';
import type { CombatMenuCategory, EnemyState, GameState } from '../types/game';
import { AnimatedDie } from './AnimatedDie';
import { CombatEnemyPanel } from './CombatEnemyPanel';
import { CombatCommandPanel } from './CombatCommandPanel';
import type { MiloExpression, NiraExpression } from './Portraits';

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
  onNiraRescue: (choiceId: string) => void;
  onOrder: (companionId: CompanionId, orderId: string) => void;
}

export function CombatView({
  state, bleed, bleedIntensity, onSetMenu, onStrike, onTalk, onLook, onSceneTrick, onUseItem, onRun, onBargain, onNiraRescue, onOrder,
}: CombatViewProps) {
  const combat = state.combat;
  const [focusIdx, setFocusIdx] = useState(0);
  const liveEnemies = combat ? combat.enemies.filter((e) => e.status === 'active' || e.status === 'shaken') : [];
  const usableItems = combat ? state.pockets.filter((p) =>
    (p.id === 'item_room_photos' || p.id === 'item_ledger_page' || p.id === 'item_bar_receipt') && !combat.usedItems.includes(p.id)
  ) : [];
  const availableTalk = TALK_OPTIONS.filter((t) => t.requiresFlag ? Boolean(state.flags[t.requiresFlag]) : true);
  const availableTricks = combat ? SCENE_TRICKS.filter((t) => !combat.usedSceneTricks.includes(t.id)) : [];
  const eye = getEffectiveSkill(state, 'eye');
  const mouth = getEffectiveSkill(state, 'mouth');
  const hands = getEffectiveSkill(state, 'hands');
  const legs = getEffectiveSkill(state, 'legs');
  const runBonus = combat ? (combat.usedSceneTricks.includes('wet_floor') ? 2 : 0) + (combat.doorBarricaded ? 2 : 0) + (combat.enemies.some((e) => e.weaknessRevealed) ? 1 : 0) : 0;
  const runTarget = 12 + (combat?.route === 'both' ? 1 : 0);
  const artId = combat?.route === 'stairs' ? 'police_stairs' : combat?.route === 'roof' ? 'police_roof' : 'police_both';
  useEffect(() => { setFocusIdx(0); }, [combat?.menu, combat?.turn]);
  useEffect(() => {
    if (!combat) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (combat.busy) return;
      if (combat.bargainOffer?.active) {
        if (e.key === '1') { e.preventDefault(); onBargain(true); }
        else if (e.key === '2' || e.key === 'Escape') { e.preventDefault(); onBargain(false); }
        return;
      }
      if (combat.turn === 'nira_rescue') {
        const num = Number(e.key);
        if (num >= 1 && num <= RESCUE_SCENES.length) { e.preventDefault(); onNiraRescue(RESCUE_SCENES[num - 1].id); }
        return;
      }
      if (combat.turn !== 'player') return;
      if (e.key === 'Escape' && combat.menu !== 'root') { e.preventDefault(); onSetMenu('root'); return; }
      if (combat.menu === 'root') {
        if (e.key === '1') { e.preventDefault(); onSetMenu('strike'); }
        else if (e.key === '2') { e.preventDefault(); onSetMenu('talk'); }
        else if (e.key === '3') { e.preventDefault(); onSetMenu('look'); }
        else if (e.key === '4') { e.preventDefault(); onSetMenu('item_scene'); }
        else if (e.key === '5') { e.preventDefault(); onRun(); }
        return;
      }
      const num = Number(e.key);
      if (combat.menu === 'strike' && num >= 1 && num <= liveEnemies.length) { e.preventDefault(); onStrike(liveEnemies[num - 1].id); }
      else if (combat.menu === 'look' && num >= 1 && num <= liveEnemies.length) { e.preventDefault(); onLook(liveEnemies[num - 1].id); }
      else if (combat.menu === 'talk' && num >= 1 && num <= availableTalk.length) { e.preventDefault(); onTalk(availableTalk[num - 1].id); }
      else if (combat.menu === 'item_scene') {
        const combinedCount = availableTricks.length + usableItems.length;
        if (num >= 1 && num <= combinedCount) {
          e.preventDefault();
          if (num <= availableTricks.length) onSceneTrick(availableTricks[num - 1].id);
          else onUseItem(usableItems[num - 1 - availableTricks.length].id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [availableTalk, availableTricks, combat, liveEnemies, onBargain, onLook, onNiraRescue, onRun, onSceneTrick, onSetMenu, onStrike, onTalk, onUseItem, usableItems]);
  if (!combat) return null;
  const miloExp: MiloExpression = combat.miloDowned || state.composure <= 3 ? 'hurt' : combat.menu === 'talk' ? 'lying' : state.traits.law >= 1 ? 'steady' : 'alert';
  const niraExp: NiraExpression = combat.turn === 'nira_rescue' || combat.turn === 'nira' ? 'angry' : state.composure <= 3 ? 'searching' : 'guarded';
  const turnLabel = combat.turn === 'nira_rescue' ? 'Play as Nira' : combat.turn === 'nira' ? 'Nira acting…' : combat.turn === 'enemy' ? 'Police acting…' : 'Milo’s turn';
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-5 py-5">
      <div className="panel-frame px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5">
          <h2 className="font-display text-2xl font-black">The police arrive</h2>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-sm font-bold tabular-nums">Round {combat.round}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-sm font-bold">{turnLabel}</span>
        </div>
        <div className="font-mono text-xs font-bold tabular-nums">Route: {combat.route} · Mood: {combat.mood.mood} (2d6 [{combat.mood.rolls.join(', ')}] = {combat.mood.total})</div>
      </div>
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        <CombatEnemyPanel enemies={combat.enemies} artId={artId} bleed={bleed} bleedIntensity={bleedIntensity} />
        <CombatCommandPanel
          state={state} combat={combat} bleed={bleed} bleedIntensity={bleedIntensity} miloExp={miloExp} niraExp={niraExp}
          eye={eye} mouth={mouth} hands={hands} legs={legs} runBonus={runBonus} runTarget={runTarget}
          liveEnemies={liveEnemies} usableItems={usableItems} availableTalk={availableTalk} availableTricks={availableTricks}
          focusIdx={focusIdx} setFocusIdx={setFocusIdx} onBargain={onBargain} onNiraRescue={onNiraRescue}
          onSetMenu={onSetMenu} onRun={onRun} onStrike={onStrike} onLook={onLook} onTalk={onTalk}
          onSceneTrick={onSceneTrick} onUseItem={onUseItem} onOrder={onOrder}
        />
      </div>
      <AnimatedDie roll={state.latestRoll} seed={state.seed} rollCount={state.rng.rollCount} />
    </div>
  );
}
