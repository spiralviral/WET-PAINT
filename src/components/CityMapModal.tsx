import { X } from 'lucide-react';
import { CITY_LOCATIONS, type CityLocationId } from '../data/cityTime';
import { DAY_SLOTS } from '../game/cityTimeLogic';
import type { GameState } from '../types/game';
import { AnimatedDie } from './AnimatedDie';

interface CityMapModalProps {
  state: GameState;
  onVisitLocation: (id: CityLocationId) => void;
  onClose: () => void;
}

export function CityMapModal({
  state,
  onVisitLocation,
  onClose,
}: CityMapModalProps) {
  const slotsUsed = Math.min(2, state.cityDaySlotsUsed ?? 0);
  const currentTime = DAY_SLOTS[slotsUsed];
  const visitedToday = state.visitedLocationsToday ?? [];
  const movesLog = state.cityMovesLog ?? [];
  const nightReport = state.lastNightReport ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 dither-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-time-title"
    >
      <div className="panel-frame flex max-h-[92vh] w-full max-w-5xl flex-col bg-[#000000] text-[#FFFFFF]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#FFFFFF] p-5">
          <div>
            <h2 id="city-time-title" className="font-display text-3xl font-black tracking-tight">
              Veyra Quay · Meridian Compact — Day {state.day} ({currentTime})
            </h2>
            <p className="mt-1 font-mono text-xs tabular-nums">
              3 time slots per day · 5 charter locations worth visiting · After Night, Okoye, Ndlovu, the Lodgers & the residents each move (d6: 1–3 against, 4–6 for).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="noir-btn flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
            aria-label="Close city map"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* 3-Part Day Clock */}
          <div className="grid grid-cols-3 gap-2">
            {DAY_SLOTS.map((slot, idx) => {
              const spent = idx < slotsUsed;
              const active = idx === slotsUsed;
              return (
                <div
                  key={slot}
                  className={`border-[3px] px-4 py-3 text-center font-mono text-xs sm:text-sm font-black uppercase ${
                    active
                      ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                      : spent
                        ? 'border-[#FFFFFF] dither-25 text-[#FFFFFF]'
                        : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                  }`}
                >
                  <div>{slot}</div>
                  <div className="mt-0.5 text-[10px]">
                    {active ? 'Current slot' : spent ? 'Spent' : 'Open'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Night Moves Report (appears right after spending the 3rd / Night slot) */}
          {nightReport && (
            <div className="border-[3px] border-[#E01616] bg-[#000000] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#E01616] pb-2">
                <h3 className="font-display text-xl font-black">
                  Night Moves — End of Day {nightReport.dayCompleted}
                </h3>
                <span className="font-mono text-xs font-bold">
                  Missed: {nightReport.missedPlaces.join(', ') || 'None'}
                </span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {nightReport.moves.map((m) => (
                  <div
                    key={m.factionId}
                    className={`border-2 p-3 text-xs space-y-1 ${
                      m.favorable ? 'border-[#FFFFFF]' : 'border-[#E01616]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono font-black">
                      <span>{m.factionName}</span>
                      <span>
                        d6: {m.roll} · {m.favorable ? 'For' : 'Against'}
                      </span>
                    </div>
                    <p className="text-sm leading-snug">{m.text}</p>
                    <div className="font-mono font-bold">{m.effectLabel}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Last Visit Reaction Caption */}
          {state.lastReaction && !nightReport && (
            <div className="caption-box p-4 space-y-1">
              <div className="font-mono text-xs font-black uppercase text-[#000000]">
                {state.lastReaction.title}
              </div>
              <p className="font-display text-base font-bold text-[#000000]">
                {state.lastReaction.text}
              </p>
              {state.lastReaction.effectLine && (
                <p className="font-mono text-xs text-[#000000]">{state.lastReaction.effectLine}</p>
              )}
            </div>
          )}

          {/* 5 Veyra Quay Locations */}
          <div className="grid gap-3 md:grid-cols-2">
            {CITY_LOCATIONS.map((loc) => {
              const seenToday = visitedToday.includes(loc.id);
              const fadedRoom19 = loc.id === 'tank_bunder' && Boolean(state.flags.room_confessed);
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onVisitLocation(loc.id)}
                  className="noir-btn border-[3px] border-[#FFFFFF] bg-[#000000] p-4 text-left text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-xl font-black">{loc.name}</span>
                      <span className="font-mono text-[10px] font-black uppercase border px-2 py-0.5">
                        {seenToday ? 'Visited today' : `Costs ${currentTime}`}
                      </span>
                    </div>
                    <p className="font-mono text-xs font-bold">
                      {fadedRoom19 ? 'Door 19 is fading after confession · ' : ''}
                      {loc.shortRole}
                    </p>
                    <p className="text-sm leading-snug pt-0.5">
                      {loc.timeFlavor[currentTime]}
                    </p>
                  </div>
                  <div className="border-t border-current pt-2 font-mono text-[11px] leading-snug">
                    {loc.dangerNote}
                  </div>
                </button>
              );
            })}
          </div>

          {/* City Time Log */}
          {movesLog.length > 0 && (
            <div className="border-2 border-[#FFFFFF] p-4 space-y-2">
              <h3 className="font-mono text-xs font-black uppercase border-b border-[#FFFFFF] pb-1">
                City clock log
              </h3>
              <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                {movesLog.map((entry) => (
                  <div key={entry.id} className="text-xs leading-snug border-b border-[#FFFFFF] pb-1.5">
                    <span className="font-mono font-black mr-2">
                      Day {entry.day} {entry.timeOfDay}:
                    </span>
                    <span className="font-bold mr-1.5">{entry.title}</span>
                    <span>{entry.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <AnimatedDie roll={state.latestRoll} seed={state.seed} rollCount={state.rng.rollCount} />
        </div>
      </div>
    </div>
  );
}
