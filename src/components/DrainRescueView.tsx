import { RESCUE_SCENES, COMPANION_PROFILES, type CompanionId } from '../data/companions';
import { CompanionOrderPanel } from './CompanionOrderPanel';
import type { DrainRescueState } from '../types/drainRescue';
import type { GameState } from '../types/game';

interface DrainRescueViewProps {
  state: GameState;
  onMove: (x: number, y: number) => void;
  onAttack: (pursuerId: string) => void;
  onAction: (actionId: string) => void;
  onOrder: (companionId: CompanionId, orderId: string) => void;
  onEndTurn: () => void;
  onRescue: (choiceId: string) => void;
}

const BOARD_SIZE = 8;
const GATE = { x: 3, y: 4 };
const PLANK = { x: 3, y: 5 };
const STAIRS = [{ x: 6, y: 0 }, { x: 7, y: 0 }];
const BACK_EXIT = [{ x: 0, y: 0 }, { x: 0, y: 1 }];

function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

function tokenAt(drain: DrainRescueState, x: number, y: number): string {
  if (drain.miloX === x && drain.miloY === y) return 'MILO';
  const pursuer = drain.pursuers.find((p) => !p.defeated && p.x === x && p.y === y);
  if (pursuer) return pursuer.role === 'lantern_bearer' ? 'L' : pursuer.role === 'stair_blocker' ? 'S' : 'C';
  const resident = drain.residents.find((r) => r.status === 'trapped' && r.x === x && r.y === y);
  if (resident) return `R-${['left', 'middle', 'right'].indexOf(resident.id) + 1}`;
  if (STAIRS.some((p) => p.x === x && p.y === y)) return 'STAIR';
  if (drain.backGrateOpen && BACK_EXIT.some((p) => p.x === x && p.y === y)) return 'BACK';
  if (!drain.sluiceOpen && GATE.x === x && GATE.y === y) return 'GATE';
  if (!drain.plankBraced && PLANK.x === x && PLANK.y === y) return 'PLANK';
  return '';
}

export function DrainRescueView({ state, onMove, onAttack, onAction, onOrder, onEndTurn, onRescue }: DrainRescueViewProps) {
  const drain = state.drainRescue;
  if (!drain) return null;
  const trapped = drain.residents.filter((r) => r.status === 'trapped');
  const following = drain.residents.filter((r) => r.status === 'following');
  const saved = drain.residents.filter((r) => r.status === 'saved');
  const lost = drain.residents.filter((r) => r.status === 'lost');
  const nearGate = distance(drain.miloX, drain.miloY, GATE.x, GATE.y) <= 1;
  const nearPlank = distance(drain.miloX, drain.miloY, PLANK.x, PLANK.y) <= 1;
  const activePursuers = drain.pursuers.filter((p) => !p.defeated);
  const activeCompanions = state.party.filter(
    (id): id is CompanionId =>
      Object.prototype.hasOwnProperty.call(COMPANION_PROFILES, id) &&
      state.companionStatus[id] === 'active'
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-5 sm:px-5">
      <header className="panel-frame flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="font-mono text-[11px] font-black uppercase tracking-wide text-[#E01616]">Chapter 2 · Saltline Underdrains</p>
          <h2 className="font-display text-2xl font-black">The Rising Tide</h2>
        </div>
        <div className="font-mono text-xs font-bold tabular-nums">
          Round {drain.round} · Tide row {drain.tideRow + 1} · Surge in {drain.roundsUntilSurge}
        </div>
      </header>

      {drain.turn === 'rescue' ? (
        <section className="panel-frame-red space-y-3 p-4">
          <h3 className="font-display text-xl font-black">Milo is down in the floodwater</h3>
          <p className="text-sm">Someone has to pull him clear before the next surge.</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {RESCUE_SCENES.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => onRescue(choice.id)}
                className="noir-btn border-2 border-[#FFFFFF] bg-[#000000] p-3 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                <strong className="block text-xs">{choice.label}</strong>
                <span className="mt-1 block text-[11px]">{choice.effectText}</span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-12">
          <section className="space-y-3 lg:col-span-7">
            <div className="panel-frame p-2.5 sm:p-3">
              <div className="grid grid-cols-8 gap-1" aria-label="Saltline Underdrains tactical board">
                {Array.from({ length: BOARD_SIZE }).flatMap((_, y) =>
                  Array.from({ length: BOARD_SIZE }).map((__, x) => {
                    const token = tokenAt(drain, x, y);
                    const pursuer = drain.pursuers.find((p) => !p.defeated && p.x === x && p.y === y);
                    const water = y >= drain.tideRow;
                    const moveDistance = distance(drain.miloX, drain.miloY, x, y);
                    const occupiedResident = drain.residents.some((r) => r.status === 'trapped' && r.x === x && r.y === y);
                    const canMove = !drain.hasMoved && moveDistance > 0 && moveDistance <= 3 && !pursuer && !occupiedResident;
                    const canAttack = Boolean(pursuer && !drain.hasActed && distance(drain.miloX, drain.miloY, x, y) <= 1);
                    let cell = water
                      ? 'border border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] dither-25'
                      : 'border border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]';
                    if (STAIRS.some((p) => p.x === x && p.y === y)) cell = 'border-2 border-[#E01616] bg-[#000000] text-[#FFFFFF]';
                    if (drain.backGrateOpen && BACK_EXIT.some((p) => p.x === x && p.y === y)) cell = 'border-2 border-[#E01616] bg-[#000000] text-[#FFFFFF]';
                    if (token.startsWith('R-')) cell = 'border-2 border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]';
                    if (pursuer) cell = 'border-2 border-[#E01616] bg-[#000000] text-[#FFFFFF]';
                    if (token === 'MILO') cell = 'border-[3px] border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]';
                    if (canMove && !token) cell = 'border-2 border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]';
                    return (
                      <button
                        key={`${x}-${y}`}
                        type="button"
                        disabled={drain.turn !== 'player' || (!canMove && !canAttack)}
                        onClick={() => {
                          if (canAttack && pursuer) onAttack(pursuer.id);
                          else if (canMove) onMove(x, y);
                        }}
                        title={token ? `${token} · row ${y + 1}, column ${x + 1}` : `Row ${y + 1}, column ${x + 1}`}
                        className={`noir-btn aspect-square min-h-[34px] w-full p-0.5 text-center font-mono text-[9px] font-black leading-tight sm:min-h-[46px] sm:text-[10px] ${cell}`}
                      >
                        {token || (water ? '≈' : canMove ? '·' : '')}
                      </button>
                    );
                  })
                )}
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-2 font-mono text-[10px] font-bold">
                <span>M = Milo · R1–R3 = trapped residents · L/S/C = pursuer roles</span>
                <span>Flooded rows begin at {drain.tideRow + 1}</span>
              </div>
            </div>

            <div className="panel-frame space-y-2 p-3">
              <h3 className="font-mono text-xs font-black uppercase">Pursuer telegraphs</h3>
              {activePursuers.map((p) => (
                <div key={p.id} className="flex flex-wrap justify-between gap-2 border-b border-[#555555] pb-2 last:border-0">
                  <span className="text-xs font-black">{p.label} · {p.hp}/{p.maxHp} HP</span>
                  <span className="text-xs">{p.intentText}{p.offBalance ? ' · Off balance' : ''}</span>
                </div>
              ))}
              {activePursuers.length === 0 && <p className="text-xs">No pursuers remain in the culvert.</p>}
            </div>
          </section>

          <aside className="space-y-3 lg:col-span-5">
            <div className="panel-frame space-y-3 p-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#FFFFFF] pb-2">
                <span className="font-mono text-xs font-black uppercase">Rescue actions</span>
                <button
                  type="button"
                  onClick={onEndTurn}
                  className="noir-btn min-h-[38px] border-2 border-[#FFFFFF] bg-[#FFFFFF] px-3 py-1 text-xs font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                >
                  End turn
                </button>
              </div>
              {nearGate && trapped.length > 0 && !drain.sluiceOpen && (
                <button type="button" disabled={drain.hasActed} onClick={() => onAction('open_sluice')} className="noir-btn w-full border-2 border-[#FFFFFF] bg-[#000000] p-3 text-left text-[#FFFFFF] disabled:opacity-40 hover:bg-[#FFFFFF] hover:text-[#000000]">
                  <strong className="block text-xs">Lift the rusted sluice release bar</strong>
                  <span className="mt-1 block text-[11px]">One action · Opens the gate. Each resident still needs to be pulled through separately.</span>
                </button>
              )}
              {drain.sluiceOpen && trapped.map((resident) => {
                const closeEnough = distance(drain.miloX, drain.miloY, resident.x, resident.y) <= 1;
                return closeEnough ? (
                  <button key={resident.id} type="button" disabled={drain.hasActed} onClick={() => onAction(`rescue_resident:${resident.id}`)} className="noir-btn w-full border-2 border-[#FFFFFF] bg-[#000000] p-3 text-left text-[#FFFFFF] disabled:opacity-40 hover:bg-[#FFFFFF] hover:text-[#000000]">
                    <strong className="block text-xs">Pull through: {resident.label}</strong>
                    <span className="mt-1 block text-[11px]">One action · This resident follows Milo to the stairs.</span>
                  </button>
                ) : null;
              })}
              {nearPlank && !drain.plankBraced && (
                <button type="button" disabled={drain.hasActed} onClick={() => onAction('bridge_plank')} className="noir-btn w-full border-2 border-[#FFFFFF] bg-[#000000] p-3 text-left text-[#FFFFFF] disabled:opacity-40 hover:bg-[#FFFFFF] hover:text-[#000000]">
                  <strong className="block text-xs">Brace the dry mill plank</strong>
                  <span className="mt-1 block text-[11px]">No roll · Delays the next tide surge by one turn.</span>
                </button>
              )}
              {state.party.includes('latch') && state.companionStatus.latch === 'active' && !drain.backGrateOpen && (
                <button type="button" disabled={drain.hasActed} onClick={() => onAction('latch_back_grate')} className="noir-btn w-full border-2 border-[#FFFFFF] bg-[#000000] p-3 text-left text-[#FFFFFF] disabled:opacity-40 hover:bg-[#FFFFFF] hover:text-[#000000]">
                  <strong className="block text-xs">Latch opens the back grate</strong>
                  <span className="mt-1 block text-[11px]">No roll · Adds a second exit on the west wall.</span>
                </button>
              )}
              <p className="font-mono text-[10px] font-bold">
                {drain.hasMoved ? 'Move used' : 'Move 3 available'} · {drain.hasActed ? 'Action used' : 'Action available'}
                {drain.shieldActive ? ' · Companion cover ready' : ''}
              </p>
              {activeCompanions.length > 0 && (
                <CompanionOrderPanel
                  mode="grid"
                  trust={state.trust}
                  activeIds={activeCompanions}
                  feedback={null}
                  disabled={drain.hasActed}
                  onGiveOrder={onOrder}
                />
              )}
            </div>

            <div className="panel-frame space-y-2 p-3">
              <h3 className="font-mono text-xs font-black uppercase">Residents</h3>
              {drain.residents.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 text-xs">
                  <span>{r.label}</span>
                  <strong className={r.status === 'lost' ? 'text-[#E01616]' : ''}>{r.status.toUpperCase()}</strong>
                </div>
              ))}
              <p className="font-mono text-[10px]">Saved {saved.length} · Following {following.length} · Trapped {trapped.length} · Lost {lost.length}</p>
            </div>

            <div className="panel-frame space-y-2 p-3">
              <h3 className="font-mono text-xs font-black uppercase">Drain log</h3>
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {drain.log.map((entry) => (
                  <p key={entry.id} className="text-xs leading-relaxed">
                    <strong className="mr-1 font-mono uppercase">{entry.actor}:</strong>{entry.text}
                  </p>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
