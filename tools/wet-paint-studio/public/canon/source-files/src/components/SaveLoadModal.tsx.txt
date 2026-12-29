import { Trash2, X } from 'lucide-react';
import { formatSavedTime } from '../game/storage';
import type { SaveSlotSummary } from '../types/game';

interface SaveLoadModalProps {
  mode: 'save' | 'load' | 'both';
  slots: SaveSlotSummary[];
  canSave: boolean;
  onSave: (slot: 1 | 2 | 3) => void;
  onLoad: (slot: 1 | 2 | 3) => void;
  onDelete: (slot: 1 | 2 | 3) => void;
  onClose: () => void;
  message?: string | null;
}

export function SaveLoadModal({
  mode,
  slots,
  canSave,
  onSave,
  onLoad,
  onDelete,
  onClose,
  message,
}: SaveLoadModalProps) {
  const title = mode === 'load' ? 'Load Game' : mode === 'save' ? 'Save Game' : 'Save & Load';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 dither-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-load-title"
    >
      <div className="panel-frame w-full max-w-2xl p-6 text-[#FFFFFF]">
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#FFFFFF] pb-4">
          <div>
            <h2 id="save-load-title" className="font-display text-3xl font-bold tracking-tight">
              {title}
            </h2>
            <p className="mt-1 text-sm text-[#FFFFFF]">
              Three offline slots storing your seed, RNG position, traits, pockets, scars, and scene.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="noir-btn flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-[#FFFFFF]"
            aria-label="Close save menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {message && (
          <div className="mt-4 caption-box-tight px-4 py-2.5 text-sm font-bold">
            {message}
          </div>
        )}

        <div className="mt-5 space-y-3">
          {slots.map((slot) => (
            <div
              key={slot.slot}
              className="flex flex-col gap-3 border-2 border-[#FFFFFF] bg-[#000000] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-base">
                  <span className="font-mono font-bold">Slot {slot.slot}</span>
                  {slot.exists ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold">{slot.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-xs tabular-nums">
                        {formatSavedTime(slot.savedAt)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-sm">Empty</span>
                    </>
                  )}
                </div>
                {slot.exists && (
                  <p className="mt-1.5 font-mono text-xs tabular-nums text-[#FFFFFF]">
                    Seed {slot.seed} · Ch. {slot.chapter} · {slot.timeOfDay} · Composure {slot.composure}/{slot.maxComposure} · Pockets {slot.pocketsUsed}/{slot.maxPockets} · Witnesses {slot.witnesses}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {canSave && (mode === 'save' || mode === 'both') && (
                  <button
                    type="button"
                    onClick={() => onSave(slot.slot)}
                    className="noir-btn min-h-[42px] border-2 border-[#FFFFFF] bg-[#FFFFFF] px-4 py-2 text-sm font-bold text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] whitespace-nowrap shrink-0"
                  >
                    {slot.exists ? 'Overwrite' : 'Save'}
                  </button>
                )}
                {slot.exists && (mode === 'load' || mode === 'both') && (
                  <button
                    type="button"
                    onClick={() => onLoad(slot.slot)}
                    className="noir-btn min-h-[42px] border-2 border-[#FFFFFF] bg-[#000000] px-4 py-2 text-sm font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
                  >
                    Load
                  </button>
                )}
                {slot.exists && (
                  <button
                    type="button"
                    onClick={() => onDelete(slot.slot)}
                    className="noir-btn flex min-h-[42px] w-11 items-center justify-center border-2 border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#E01616] hover:border-[#E01616]"
                    aria-label={`Delete slot ${slot.slot}`}
                    title="Delete slot"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end border-t-2 border-[#FFFFFF] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="noir-btn min-h-[42px] border-2 border-[#FFFFFF] bg-[#000000] px-5 py-2 text-sm font-bold text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] whitespace-nowrap shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
