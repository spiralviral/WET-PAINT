import { COMPANION_PROFILES, type CompanionId } from '../data/companions';
import type { NightBleedId } from '../game/nightBleed';
import type { PendingWarningScene } from '../types/game';
import { Portrait } from './Portraits';

interface WarningSceneModalProps {
  warning: PendingWarningScene;
  bleed: NightBleedId;
  bleedIntensity: number;
  chapter5ConfrontationFollows?: boolean;
  onResolve: (companionId: CompanionId, choice: 'promise' | 'dismiss') => void;
}

export function WarningSceneModal({
  warning,
  bleed,
  bleedIntensity,
  chapter5ConfrontationFollows = false,
  onResolve,
}: WarningSceneModalProps) {
  const id = warning.companionId as CompanionId;
  const profile = COMPANION_PROFILES[id];
  const hasPortrait = id === 'nira' || id === 'biscuit';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 dither-50"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="warning-scene-title"
    >
      <div className="panel-frame-red w-full max-w-2xl bg-[#000000] text-[#FFFFFF] p-6 sm:p-7 space-y-5">
        <div className="flex items-start gap-4 border-b-2 border-[#E01616] pb-4">
          {hasPortrait ? (
            <Portrait
              who={id}
              expression={id === 'nira' ? 'angry' : 'barking'}
              size="md"
              bleed={bleed}
              bleedIntensity={bleedIntensity}
            />
          ) : (
            <div className="flex h-24 w-20 shrink-0 items-center justify-center border-[3px] border-[#E01616] bg-[#000000] font-display text-3xl font-black text-[#FFFFFF]">
              {profile.name.slice(0, 1)}
            </div>
          )}

          <div className="min-w-0 space-y-1.5">
            <span className="inline-block bg-[#E01616] px-2 py-0.5 font-mono text-xs font-black uppercase text-[#FFFFFF]">
              Warning scene · Trust {warning.trust}/10
            </span>
            <h2 id="warning-scene-title" className="font-display text-2xl sm:text-3xl font-black leading-tight">
              {warning.title}
            </h2>
            <p className="font-mono text-xs">
              Triggered by: {warning.reason}
            </p>
          </div>
        </div>

        <div className="caption-box-red p-5">
          <p className="font-display text-lg font-bold leading-snug text-[#FFFFFF]">
            {warning.line}
          </p>
        </div>

        <p className="font-mono text-xs border-l-4 border-[#FFFFFF] pl-3">
          {warning.secretHint}
        </p>
        {chapter5ConfrontationFollows && (
          <p className="border-2 border-[#E01616] p-3 font-mono text-xs font-bold">
            This warning must be resolved first. The Chapter 5 confrontation will still follow either choice.
          </p>
        )}

        <div className="grid gap-3 pt-2">
          <button
            type="button"
            onClick={() => onResolve(id, 'promise')}
            className="noir-btn min-h-[48px] w-full border-[3px] border-[#FFFFFF] bg-[#FFFFFF] px-5 py-3 text-left text-sm sm:text-base font-black text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
          >
            1. {warning.promiseLabel}
          </button>
          <button
            type="button"
            onClick={() => onResolve(id, 'dismiss')}
            className="noir-btn min-h-[48px] w-full border-[3px] border-[#E01616] bg-[#000000] px-5 py-3 text-left text-sm sm:text-base font-bold text-[#FFFFFF] hover:bg-[#E01616] hover:text-[#FFFFFF]"
          >
            {chapter5ConfrontationFollows ? '2. Dismiss the warning — confrontation still follows' : `2. ${warning.dismissLabel}`}
          </button>
        </div>
      </div>
    </div>
  );
}
