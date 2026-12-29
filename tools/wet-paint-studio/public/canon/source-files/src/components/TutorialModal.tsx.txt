import { X } from 'lucide-react';

interface TutorialModalProps {
  onClose: () => void;
}

export function TutorialModal({ onClose }: TutorialModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 dither-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
    >
      <div className="panel-frame flex max-h-[92vh] w-full max-w-3xl flex-col text-[#FFFFFF]">
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#FFFFFF] p-5">
          <div>
            <h2 id="tutorial-title" className="font-display text-3xl font-black tracking-tight">
              How to Play Wet Paint
            </h2>
            <p className="mt-1 font-mono text-xs">
              Offline · Seeded d20 + d6 · Chapters 1–5 · Zero game-over screen
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="noir-btn flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
            aria-label="Close tutorial"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4 text-sm leading-relaxed">
          <div className="caption-box p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#E01616]">
              1 · The core rule
            </div>
            <p className="mt-1">
              Risky checks roll a visible <strong>d20 + skill</strong> against <strong>8</strong>, <strong>12</strong>, or <strong>16</strong>. Identical <strong>Seed</strong> + identical choices replay identically — sound and visual effects never touch gameplay rolls. Every substance can be declined sober with zero penalty.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
              <h3 className="font-display text-lg font-black">Ten Pockets & Scars</h3>
              <p>
                <strong>10 pocket slots</strong> hold clues, <strong>unconfessed lies</strong>, hangovers, comedowns, <strong>2-slot Canvases</strong>, and 1 burden per 5 Debt. At 0 Composure you roll a <strong>d6 Scar</strong>; another hit sends you down and <strong>Nira or Biscuit</strong> pulls you clear.
              </p>
            </div>
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
              <h3 className="font-display text-lg font-black">Three Combat Modes</h3>
              <p>
                <strong>Menu</strong> (street scuffles): hits always land. <strong>8×8 Grid</strong> (Ch. 2 rising-tide drain rescue &amp; Ch. 4 Brant gallery): cover adds +3 defence; escort residents or cut the breaker. <strong>Card Duel</strong> (Better Milo &amp; Ch. 5 Sable): proof-backed Truth hits double; scenery tricks cost no roll. Story fights return automatically to the next scene.
              </p>
            </div>
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
              <h3 className="font-display text-lg font-black">Trust, Warnings & Betrayals</h3>
              <p>
                Trust runs <strong>0–10</strong>. Allies warn at <strong>Trust 1</strong> before leaving. In <strong>Chapter 5</strong>, any companion at <strong>Trust 2 or lower</strong> triggers a betrayal vignette with one costly plain-truth win-back roll (<strong>Mouth vs 12</strong>).
              </p>
            </div>
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
              <h3 className="font-display text-lg font-black">Part 3 &amp; Endings</h3>
              <p>
                <strong>Day clock (T):</strong> 3 slots, nightly faction moves. <strong>Relics &amp; Canvases:</strong> honest acts recharge relics; canvases need 2 slots. <strong>Rumours:</strong> repeat 3× (or 2× + night) and it turns real crookedly. <strong>Name #30:</strong> find 3 clues to restore Line 30 (excluded in <em>The Better Man</em>).
              </p>
            </div>
          </div>

          <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
            <h3 className="font-display text-lg font-black">Four Replay Modes &amp; Midnight Order</h3>
            <p>
              <strong>Second Draft</strong> carries one unconfessed lie from your last run. <strong>Plain Speech</strong> locks lies, bluffs, and false gossip. <strong>Dry Month</strong> locks night substances. <strong>Today’s Rain</strong> locks a shared daily seed. At midnight, <strong>3+ effective lies</strong> (unconfessed +1 if Debt ≥ 5) force <em>The Better Man</em>; otherwise pick among earned endings in order.
            </p>
          </div>

          <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-2">
            <h3 className="font-display text-lg font-black">Keyboard Shortcuts</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
              <span><strong>J / I</strong> · Journal &amp; Name #30</span>
              <span><strong>T</strong> · City &amp; Day Clock</span>
              <span><strong>S</strong> · Save / Load (3 slots)</span>
              <span><strong>M</strong> · Mute / Unmute Audio</span>
              <span><strong>Enter / Space</strong> · Advance line</span>
              <span><strong>Esc</strong> · Close open panel</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
