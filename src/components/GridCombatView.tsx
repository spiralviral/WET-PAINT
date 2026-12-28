import { RESCUE_SCENES, type CompanionId } from '../data/companions';
import {
  COVER_DEFENSE_BONUS,
  GALLERY_COVER_TILES,
  GALLERY_SCENERY_TRICKS,
  GRID_SIZE,
} from '../data/encountersData';
import { getReachableTiles, isCoverTile, isExitTile, manhattan } from '../game/extraCombatEngine';
import type { NightBleedId } from '../game/nightBleed';
import type { GameState } from '../types/game';
import { AnimatedDie } from './AnimatedDie';
import { CompanionOrderPanel } from './CompanionOrderPanel';
import { Portrait } from './Portraits';

interface GridCombatViewProps {
  state: GameState;
  bleed: NightBleedId;
  bleedIntensity: number;
  onMove: (x: number, y: number) => void;
  onAttack: (enemyId: string) => void;
  onScenery: (trickId: string) => void;
  onOrder: (companionId: CompanionId, orderId: string) => void;
  onEndTurn: () => void;
  onBargain: (accept: boolean) => void;
  onRescue: (choiceId: string) => void;
  onArrestBrant?: () => void;
}

export function GridCombatView({
  state,
  bleed,
  bleedIntensity,
  onMove,
  onAttack,
  onScenery,
  onOrder,
  onEndTurn,
  onBargain,
  onRescue,
  onArrestBrant,
}: GridCombatViewProps) {
  const grid = state.gridCombat;
  if (!grid) return null;

  const milo = grid.units.find((u) => u.id === 'milo');
  const reachable = !grid.hasMoved && grid.turn === 'player' ? getReachableTiles(grid, 'milo') : [];
  const reachableSet = new Set(reachable.map((t) => `${t.x},${t.y}`));
  const liveEnemies = grid.units.filter((u) => u.team === 'enemy' && (u.status === 'active' || u.status === 'shaken'));
  const coverLabelAt = (x: number, y: number) => GALLERY_COVER_TILES.find((c) => c.x === x && c.y === y)?.label;

  const variantTitle =
    grid.variant === 'drain_chase'
      ? 'Salt Chawl Storm Drains — Rising Tide'
      : grid.variant === 'brant_gallery'
        ? 'Brant Display Gallery — 4 Guards'
        : 'Bellhouse Gallery — 8×8 Tactics';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-5 py-5">
      {/* Header strip */}
      <div className="panel-frame px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5">
          <h2 className="font-display text-2xl font-black">{variantTitle}</h2>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-sm font-bold tabular-nums">Round {grid.round}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-sm font-bold">
            {grid.hasMoved ? 'Moved' : 'Move 4'} / {grid.hasActed ? 'Acted' : 'Action ready'}
          </span>
        </div>
        <div className="font-mono text-xs font-bold tabular-nums">
          Cover +{COVER_DEFENSE_BONUS} DEF · Mood {grid.mood.mood} ({grid.mood.total})
          {grid.variant === 'drain_chase' && typeof grid.waterRow === 'number'
            ? ` · Tide Row ${grid.waterRow + 1}`
            : ''}
          {grid.variant === 'brant_gallery'
            ? ` · Proof ${grid.evidenceCount ?? 0}/4`
            : ''}
          {grid.breakerCut ? ' · Lights cut' : ''}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left: Crisp 1-bit 8x8 Tactical Board */}
        <div className="lg:col-span-7 space-y-3">
          <div className="panel-frame p-3">
            <div className="grid grid-cols-8 gap-1">
              {Array.from({ length: GRID_SIZE }).map((_, y) =>
                Array.from({ length: GRID_SIZE }).map((__, x) => {
                  const unit = grid.units.find(
                    (u) => u.x === x && u.y === y && (u.status === 'active' || u.status === 'shaken')
                  );
                  const cover = isCoverTile(x, y);
                  const exit = isExitTile(x, y);
                  const canMoveHere = reachableSet.has(`${x},${y}`);
                  const inAttackRange =
                    Boolean(unit && unit.team === 'enemy' && milo && !grid.hasActed && manhattan(milo.x, milo.y, x, y) <= milo.range);

                  const resident = grid.residents?.find(
                    (r) => !r.rescued && !r.lost && r.x === x && r.y === y
                  );
                  const flooded =
                    grid.variant === 'drain_chase' &&
                    typeof grid.waterRow === 'number' &&
                    y >= grid.waterRow;

                  let cellClass = flooded
                    ? 'border border-[#FFFFFF] dither-25 bg-[#000000] text-[#FFFFFF]'
                    : 'border border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]';
                  if (cover) cellClass = 'border-2 border-[#FFFFFF] dither-50 text-[#000000]';
                  else if (exit) cellClass = 'border-2 border-[#E01616] bg-[#000000] text-[#FFFFFF]';
                  else if (canMoveHere) cellClass = 'border-2 border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]';

                  if (unit?.team === 'enemy') {
                    cellClass = inAttackRange
                      ? 'border-[3px] border-[#E01616] bg-[#E01616] text-[#FFFFFF]'
                      : 'border-[3px] border-[#E01616] bg-[#000000] text-[#FFFFFF]';
                  } else if (unit?.team === 'player') {
                    cellClass = 'border-[3px] border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]';
                  } else if (unit?.team === 'companion') {
                    cellClass = 'border-[3px] border-[#FFFFFF] dither-25 text-[#FFFFFF]';
                  } else if (resident) {
                    cellClass = 'border-2 border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]';
                  }

                  return (
                    <button
                      key={`${x}-${y}`}
                      type="button"
                      disabled={grid.turn !== 'player'}
                      onClick={() => {
                        if (unit && unit.team === 'enemy' && !grid.hasActed) {
                          onAttack(unit.id);
                        } else if (canMoveHere) {
                          onMove(x, y);
                        }
                      }}
                      className={`noir-btn aspect-square min-h-[44px] w-full flex flex-col items-center justify-center p-0.5 text-center font-mono leading-tight ${cellClass}`}
                      title={
                        unit
                          ? `${unit.name} (${unit.hp}/${unit.maxHp} HP${unit.inCover ? ', +3 cover' : ''})`
                          : resident
                            ? `${resident.name} — move nearby to escort north`
                            : cover
                              ? `${coverLabelAt(x, y)} (+${COVER_DEFENSE_BONUS} DEF cover)`
                              : exit
                                ? 'North Exit — step here to escape'
                                : flooded
                                  ? 'Rising monsoon water'
                                  : `(${x + 1}, ${y + 1})`
                      }
                    >
                      {unit ? (
                        <>
                          <span className="text-[11px] font-black uppercase tracking-tight">
                            {unit.team === 'player' ? 'MILO' : unit.name.split(' ')[unit.name.split(' ').length - 1].slice(0, 5)}
                          </span>
                          <span className="text-[10px] font-bold tabular-nums">
                            {unit.hp}hp{unit.inCover ? '·C' : ''}
                          </span>
                        </>
                      ) : resident ? (
                        <>
                          <span className="text-[10px] font-black uppercase">CIV</span>
                          <span className="text-[9px] font-bold">{resident.name.split(' ')[0].slice(0, 5)}</span>
                        </>
                      ) : cover ? (
                        <span className="bg-[#FFFFFF] text-[#000000] px-1 text-[9px] font-black uppercase">
                          +3C
                        </span>
                      ) : exit ? (
                        <span className="text-[9px] font-black uppercase text-[#E01616]">
                          EXIT
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold opacity-80">
                          {flooded ? '~' : canMoveHere ? '·' : ''}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
            <p className="mt-3 font-mono text-xs font-bold">
              White = reachable (4) · +3C = cover (+3 def) · Red = enemy · EXIT = escape north
              {grid.variant === 'drain_chase' ? ' · CIV = resident to escort · ~ = rising flood row' : ''}
            </p>
            {grid.variant === 'drain_chase' && grid.residents && (
              <div className="mt-2 flex flex-wrap gap-3 border-t border-[#FFFFFF] pt-2 font-mono text-xs font-bold">
                {grid.residents.map((r) => (
                  <span key={r.id}>
                    {r.name}: {r.rescued ? 'SAFE' : r.lost ? 'LOST (−2 W)' : `Row ${r.y + 1}`}
                  </span>
                ))}
              </div>
            )}
          </div>

          <AnimatedDie roll={state.latestRoll} seed={state.seed} rollCount={state.rng.rollCount} />
        </div>

        {/* Right: Actions, Scenery (no roll), Companion Orders, Log */}
        <div className="lg:col-span-5 space-y-4">
          {/* Bargain banner */}
          {grid.bargainOffer?.active && (
            <div className="caption-box-red p-4 space-y-2.5">
              <p className="font-mono text-xs font-black uppercase">
                Bargain offered · {grid.bargainOffer.enemyName}
              </p>
              <p className="font-display text-base font-bold">{grid.bargainOffer.prompt}</p>
              <p className="font-mono text-xs font-bold">{grid.bargainOffer.costText}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onBargain(true)}
                  className="noir-btn min-h-[40px] border-2 border-[#000000] bg-[#000000] px-4 py-1.5 text-xs font-bold text-[#FFFFFF]"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => onBargain(false)}
                  className="noir-btn min-h-[40px] border-2 border-[#000000] bg-[#FFFFFF] px-4 py-1.5 text-xs font-bold text-[#000000]"
                >
                  Refuse
                </button>
              </div>
            </div>
          )}

          {/* Rescue scene as Nira OR Biscuit */}
          {grid.turn === 'rescue' && (
            <div className="panel-frame-red p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Portrait who="nira" expression="angry" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                <Portrait who="biscuit" expression="barking" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                <div>
                  <h3 className="font-display text-xl font-black">Milo is down</h3>
                  <p className="text-xs">Run the rescue scene as Nira or Biscuit.</p>
                </div>
              </div>
              <div className="space-y-2">
                {RESCUE_SCENES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onRescue(c.id)}
                    className="noir-btn w-full border-2 border-[#FFFFFF] bg-[#000000] p-3 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    <div className="text-xs font-black">{c.label}</div>
                    <p className="mt-0.5 text-[11px]">{c.effectText}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {grid.turn === 'player' && !grid.bargainOffer?.active && (
            <>
              <div className="panel-frame p-4 space-y-3">
                <div className="flex items-center justify-between border-b-2 border-[#FFFFFF] pb-2">
                  <span className="font-mono text-xs font-black uppercase">Quick targets & scenery</span>
                  <button
                    type="button"
                    onClick={onEndTurn}
                    className="noir-btn min-h-[38px] border-2 border-[#FFFFFF] bg-[#FFFFFF] px-4 py-1 text-xs font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    End Turn
                  </button>
                </div>

                {grid.variant === 'brant_gallery' && onArrestBrant && (
                  <button
                    type="button"
                    disabled={(grid.evidenceCount ?? 0) < 2}
                    onClick={onArrestBrant}
                    className="noir-btn w-full border-2 border-[#FFFFFF] bg-[#FFFFFF] p-2.5 text-left text-[#000000] disabled:opacity-40 hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    <div className="text-xs font-black uppercase">
                      Kale: Arrest Brant with Evidence ({grid.evidenceCount ?? 0}/4 proof)
                    </div>
                    <p className="mt-0.5 font-mono text-[11px]">
                      Needs 2+ proofs (mud, stamp, ledger, Biscuit). Law +2 · Ends gallery cleanly.
                    </p>
                  </button>
                )}

                {/* Enemy attack buttons */}
                <div className="space-y-2">
                  {liveEnemies.map((e) => {
                    const dist = milo ? manhattan(milo.x, milo.y, e.x, e.y) : 99;
                    const inRange = Boolean(milo && dist <= milo.range && !grid.hasActed);
                    return (
                      <button
                        key={e.id}
                        type="button"
                        disabled={!inRange}
                        onClick={() => onAttack(e.id)}
                        className="noir-btn w-full border-2 border-[#E01616] bg-[#000000] p-2.5 text-left text-[#FFFFFF] disabled:opacity-40 hover:bg-[#FFFFFF] hover:text-[#000000]"
                      >
                        <div className="flex justify-between text-xs font-black">
                          <span>Strike {e.name}</span>
                          <span className="font-mono">
                            HP {e.hp}/{e.maxHp} · Nerve {e.nerve}/{e.maxNerve}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px]">
                          Dist {dist} (range {milo?.range ?? 2}){e.inCover ? ' · Enemy in +3 cover' : ''} · {e.status}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* No-roll scenery tricks */}
                <div className="space-y-2 pt-1">
                  {GALLERY_SCENERY_TRICKS.map((t) => {
                    const used = grid.usedScenery.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={used || grid.hasActed}
                        onClick={() => onScenery(t.id)}
                        className="noir-btn w-full border-2 border-[#FFFFFF] bg-[#000000] p-2.5 text-left text-[#FFFFFF] disabled:opacity-40 hover:bg-[#FFFFFF] hover:text-[#000000]"
                      >
                        <div className="flex justify-between text-xs font-black">
                          <span>{t.label}</span>
                          <span className="font-mono">No roll</span>
                        </div>
                        <p className="mt-0.5 text-[11px]">{t.effectText}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <CompanionOrderPanel
                mode="grid"
                trust={state.trust}
                activeIds={['kale', 'nira', 'latch', 'biscuit']}
                feedback={grid.lastCompanionFeedback}
                disabled={grid.hasActed}
                onGiveOrder={onOrder}
              />
            </>
          )}

          {/* Gallery Log */}
          <div className="border-2 border-[#FFFFFF] bg-[#000000] p-3.5">
            <h4 className="font-mono text-xs font-black uppercase pb-2 border-b-2 border-[#FFFFFF]">
              Gallery log
            </h4>
            <div className="mt-2 max-h-40 overflow-y-auto space-y-2">
              {grid.log.map((entry) => (
                <p key={entry.id} className="text-xs leading-relaxed">
                  <strong className="font-mono uppercase mr-1.5">{entry.actor}:</strong>
                  {entry.text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
