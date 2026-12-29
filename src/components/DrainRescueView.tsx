import type { GameState } from '../types/game';
import type { NightBleedId } from '../game/nightBleed';
import {
  BACK_EXITS, BOARD_SIZE, MAIN_EXITS, PLANK_POINT, RESCUE_GATE, distance,
} from '../game/drainRescueTactics';
import { RESCUE_SCENES } from '../data/companions';
import { AnimatedDie } from './AnimatedDie';
import { Portrait } from './Portraits';

interface DrainRescueViewProps {
  state: GameState;
  bleed: NightBleedId;
  bleedIntensity: number;
  onMove: (x: number, y: number) => void;
  onAttack: (pursuerId: string) => void;
  onAction: (actionId: string) => void;
  onEndTurn: () => void;
  onRescue: (choiceId: string) => void;
}
const exits = [...MAIN_EXITS, ...BACK_EXITS];

export function DrainRescueView({
  state, bleed, bleedIntensity, onMove, onAttack, onAction, onEndTurn, onRescue,
}: DrainRescueViewProps) {
  const drain = state.drainRescue;
  if (!drain) return null;
  const playerTurn = drain.turn === 'player';
  const livePursuers = drain.pursuers.filter((pursuer) => !pursuer.defeated);
  const trapped = drain.residents.filter((resident) => resident.status === 'trapped');
  const safe = drain.residents.filter((resident) => resident.status === 'following' || resident.status === 'saved');
  const canOpenSluice = distance(drain.miloX, drain.miloY, RESCUE_GATE.x, RESCUE_GATE.y) <= 1;
  const canBrace = distance(drain.miloX, drain.miloY, PLANK_POINT.x, PLANK_POINT.y) <= 1;
  const canOpenBack = state.party.includes('latch') && state.companionStatus.latch === 'active';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-5 py-5 text-[#fff]">
      <header className="panel-frame flex flex-wrap items-center justify-between gap-3 px-5 py-3">
        <div>
          <p className="font-mono text-[10px] font-black uppercase tracking-[.2em] text-[#c9c1b0]">Chapter 2 · tactical rescue</p>
          <h2 className="font-display text-2xl font-black">Saltline Underdrains</h2>
          <p className="text-xs">Round {drain.round} · Tide reaches row {drain.tideRow + 1} in {drain.roundsUntilSurge} turn(s)</p>
        </div>
        <div className="font-mono text-xs font-bold">
          {safe.length}/3 residents following · {trapped.length} trapped · {livePursuers.length} pursuers
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(290px,.8fr)]">
        <section className="panel-frame p-3">
          <div className="grid grid-cols-8 gap-1" data-testid="drain-rescue-board">
            {Array.from({ length: BOARD_SIZE }, (_, y) =>
              Array.from({ length: BOARD_SIZE }, (_, x) => {
                const isMilo = drain.miloX === x && drain.miloY === y;
                const pursuer = livePursuers.find((item) => item.x === x && item.y === y);
                const resident = trapped.find((item) => item.x === x && item.y === y);
                const flooded = y >= drain.tideRow;
                const exit = exits.some((item) => item.x === x && item.y === y);
                const gate = RESCUE_GATE.x === x && RESCUE_GATE.y === y;
                const plank = PLANK_POINT.x === x && PLANK_POINT.y === y;
                const nearEnemy = pursuer && distance(drain.miloX, drain.miloY, x, y) <= 1;
                const movable = playerTurn && !drain.hasMoved &&
                  distance(drain.miloX, drain.miloY, x, y) > 0 &&
                  distance(drain.miloX, drain.miloY, x, y) <= 3;
                const tone = isMilo ? 'bg-white text-black border-white'
                  : pursuer ? 'bg-black text-[#e31e24] border-[#e31e24]'
                  : resident ? 'bg-[#d7c7a8] text-black border-white'
                  : exit ? 'bg-black text-[#e31e24] border-[#e31e24]'
                  : flooded ? 'bg-[#263c46] text-white border-[#718992]'
                  : 'bg-[#11191d] text-[#b9c0b9] border-[#526066]';
                return (
                  <button
                    key={x + '-' + y}
                    type="button"
                    aria-label={isMilo ? 'Milo position' : pursuer ? pursuer.label : resident ? resident.label : 'Board tile ' + (x + 1) + ',' + (y + 1)}
                    title={gate ? 'Sluice gate' : plank ? 'Brace plank' : exit ? 'Exit' : flooded ? 'Rising flood water' : undefined}
                    disabled={!playerTurn || (!movable && !nearEnemy)}
                    onClick={() => {
                      if (nearEnemy && !drain.hasActed) onAttack(pursuer.id);
                      else if (movable) onMove(x, y);
                    }}
                    className={'noir-btn aspect-square min-h-[38px] border-2 text-center font-mono text-[9px] font-black sm:min-h-[46px] ' + tone}
                  >
                    {isMilo ? 'MILO' : pursuer ? pursuer.role === 'lantern_bearer' ? 'LANTERN' : pursuer.role === 'stair_blocker' ? 'STAIRS' : 'CUTTER'
                      : resident ? 'CIV' : exit ? 'EXIT' : gate ? 'SLUICE' : plank ? 'PLANK' : flooded ? '~' : ''}
                  </button>
                );
              })
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 font-mono text-[10px] font-bold uppercase">
            <span>White · Milo</span><span className="text-[#d7c7a8]">Ivory · resident</span>
            <span className="text-[#e31e24]">Red · pursuer / exit</span><span>Blue-grey · flood</span>
          </div>
          <AnimatedDie roll={state.latestRoll} seed={state.seed} rollCount={state.rng.rollCount} />
        </section>

        <aside className="space-y-4">
          {playerTurn ? (
            <>
              <section className="panel-frame space-y-2 p-4">
                <div className="flex items-center justify-between border-b-2 border-white pb-2">
                  <h3 className="font-mono text-xs font-black uppercase">Actions</h3>
                  <button type="button" onClick={onEndTurn} className="noir-btn border-2 border-white bg-white px-3 py-2 text-xs font-black text-black">
                    End turn
                  </button>
                </div>
                <button type="button" disabled={drain.hasActed || drain.sluiceOpen || !canOpenSluice}
                  onClick={() => onAction('open_sluice')}
                  className="noir-btn w-full border-2 border-white bg-black p-3 text-left text-xs font-bold text-white disabled:opacity-35">
                  Open sluice · release bar
                </button>
                {trapped.map((resident) => {
                  const adjacent = distance(drain.miloX, drain.miloY, resident.x, resident.y) <= 1;
                  return (
                    <button key={resident.id} type="button"
                      disabled={drain.hasActed || !drain.sluiceOpen || !adjacent}
                      onClick={() => onAction('rescue_resident:' + resident.id)}
                      className="noir-btn w-full border-2 border-white bg-black p-3 text-left text-xs text-white disabled:opacity-35">
                      Pull {resident.label} through sluice
                    </button>
                  );
                })}
                <button type="button" disabled={drain.hasActed || drain.plankBraced || !canBrace}
                  onClick={() => onAction('bridge_plank')}
                  className="noir-btn w-full border-2 border-white bg-black p-3 text-left text-xs text-white disabled:opacity-35">
                  Brace the mill plank · delay the surge
                </button>
                <button type="button" disabled={drain.hasActed || drain.backGrateOpen || !canOpenBack}
                  onClick={() => onAction('latch_back_grate')}
                  className="noir-btn w-full border-2 border-white bg-black p-3 text-left text-xs text-white disabled:opacity-35">
                  Latch opens the west back grate
                </button>
                <p className="text-[10px] text-[#aab4b0]">Move up to three tiles, then take one action. Adjacent pursuers can be attacked from the board.</p>
              </section>
              <section className="panel-frame space-y-2 p-4">
                <h3 className="font-mono text-xs font-black uppercase">Pursuers</h3>
                {livePursuers.map((pursuer) => (
                  <button key={pursuer.id} type="button"
                    disabled={drain.hasActed || distance(drain.miloX, drain.miloY, pursuer.x, pursuer.y) > 1}
                    onClick={() => onAttack(pursuer.id)}
                    className="noir-btn w-full border-2 border-[#e31e24] bg-black p-2 text-left text-xs text-white disabled:opacity-35">
                    {pursuer.label} · {pursuer.hp}/{pursuer.maxHp} HP · {pursuer.intentText}
                  </button>
                ))}
              </section>
            </>
          ) : (
            <section className="panel-frame space-y-3 p-4">
              <div className="flex items-center gap-3">
                <Portrait who="nira" label="Aoife Mensah" expression="angry" size="sm" bleed={bleed} bleedIntensity={bleedIntensity} />
                <div><h3 className="font-display text-xl font-black">Milo is down</h3><p className="text-xs">Aoife or Biscuit takes the rescue.</p></div>
              </div>
              {RESCUE_SCENES.map((choice) => (
                <button key={choice.id} type="button" onClick={() => onRescue(choice.id)}
                  className="noir-btn w-full border-2 border-white bg-black p-3 text-left text-xs text-white hover:bg-white hover:text-black">
                  <strong>{choice.label}</strong><p className="mt-1">{choice.detail}</p>
                </button>
              ))}
            </section>
          )}
          <section className="border-2 border-white bg-black p-3">
            <h3 className="mb-2 border-b-2 border-white pb-2 font-mono text-xs font-black uppercase">Rescue log</h3>
            <div className="max-h-52 space-y-2 overflow-y-auto">
              {drain.log.map((entry) => <p key={entry.id} className="text-xs leading-relaxed"><strong className="mr-2 uppercase">{entry.actor}:</strong>{entry.text}</p>)}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
