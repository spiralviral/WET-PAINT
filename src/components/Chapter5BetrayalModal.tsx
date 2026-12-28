import { COMPANION_PROFILES, type CompanionId } from '../data/companions';
import type { Chapter5BetrayalDef } from '../data/chapter5Betrayals';
import type {
  Chapter5BetrayalCompanionId,
  Chapter5BetrayalResponse,
} from '../types/chapter5Betrayals';

interface Chapter5BetrayalModalProps {
  event: Chapter5BetrayalDef;
  onResolve: (companionId: Chapter5BetrayalCompanionId, response: Chapter5BetrayalResponse) => void;
}

export function Chapter5BetrayalModal({ event, onResolve }: Chapter5BetrayalModalProps) {
  const profile = COMPANION_PROFILES[event.companionId as CompanionId];
  const initials = profile.name.split(' ').map((part) => part[0]).join('').slice(0, 2);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto p-4 dither-50"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="chapter5-betrayal-title"
    >
      <div className="panel-frame-red my-auto w-full max-w-3xl space-y-5 bg-[#000000] p-5 text-[#FFFFFF] sm:p-7">
        <div className="flex flex-wrap items-start gap-4 border-b-2 border-[#E01616] pb-4">
          <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center border-[3px] border-[#FFFFFF] bg-[#000000]">
            <span className="font-display text-3xl font-black">{initials}</span>
            <span className="font-mono text-[9px] font-bold uppercase">Roll call</span>
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-mono text-xs font-black uppercase tracking-wide text-[#E01616]">
              Chapter 5 betrayal · {profile.name}
            </p>
            <h2 id="chapter5-betrayal-title" className="font-display text-2xl font-black sm:text-3xl">
              {event.title}
            </h2>
            <p className="font-mono text-xs">{event.location}</p>
          </div>
        </div>

        <p className="font-mono text-xs font-bold uppercase tracking-wide">{event.staging}</p>
        <blockquote className="border-l-4 border-[#E01616] bg-[#111111] p-4 font-display text-lg font-bold leading-snug">
          {event.dialogue}
        </blockquote>
        <div className="border-2 border-[#FFFFFF] p-3">
          <p className="font-mono text-[11px] font-black uppercase text-[#E01616]">Consequence</p>
          <p className="mt-1 text-sm font-bold leading-snug">{event.consequence}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {event.choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => onResolve(event.companionId, choice.id)}
              className="noir-btn min-h-[76px] border-[3px] border-[#FFFFFF] bg-[#FFFFFF] p-3 text-left text-sm font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
            >
              {choice.label}
            </button>
          ))}
        </div>
        <p className="font-mono text-[10px] text-[#AAAAAA]">
          This confrontation is irreversible in the scene. A costly truth can still attempt a win-back later in the Journal.
        </p>
      </div>
    </div>
  );
}
