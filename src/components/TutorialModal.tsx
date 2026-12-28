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
              Offline · Seeded d20 + d6 · Zero game-over screen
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
              Every risky roll is a visible <strong>d20 + skill</strong> against <strong>8 (easy)</strong>, <strong>12 (normal)</strong>, or <strong>16 (hard)</strong>. The same <strong>Seed</strong> with the same choices always produces the same rain, party, police route, and rolls.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
              <h3 className="font-display text-lg font-black">Ten Pockets & Scars</h3>
              <p>
                Milo has <strong>10 pocket slots</strong> shared by clues, <strong>unconfessed lies</strong>, hangovers, comedowns, <strong>2-slot Canvases</strong>, and 1 burden per 5 Debt. Filling all 10 triggers a <strong>d6 Scar roll</strong>. There is no game-over: at 0 Composure he takes a Scar; another hit sends him down and <strong>Aoife or Biscuit</strong> pulls him clear.
              </p>
            </div>
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
              <h3 className="font-display text-lg font-black">Three Combat Modes</h3>
              <p>
                <strong>Menu</strong> (street scuffles): blows always land and roll damage. <strong>8×8 Grid</strong> (set pieces): cover adds +3 defence; reach the north exit to escape. <strong>Card Duel</strong> (interrogations): Truth, Lie, Bluff, Threat, and Silence vs 10 Resolve. Clever scenery tricks work with <strong>no roll</strong>.
              </p>
            </div>
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
              <h3 className="font-display text-lg font-black">Trust, Parties & Warnings</h3>
              <p>
                Trust runs <strong>0–10</strong>. Ordering a companion depends on Trust — low trust can refuse and shows why. You always get a <strong>Warning Scene at Trust 1</strong> before anyone leaves or betrays. Trio mode doubles trust swings; Party of 4 grants an extra action; Rotating mode benches allies (−1 Trust/chapter).
              </p>
            </div>
            <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-1.5">
              <h3 className="font-display text-lg font-black">Part 3 Systems</h3>
              <p>
                <strong>Three-part day (T):</strong> 3 slots, 5 places; 4 factions move every night (d6). <strong>Relics:</strong> 1 charge each, recharged by honest actions. <strong>Canvases:</strong> 2 slots, painted only from what Milo truly saw; each use adds a burden. <strong>Rumours:</strong> repeat gossip 3 times (or 2 + nightfall) and it comes true crookedly (+1 Debt, +1 lie burden).
              </p>
            </div>
          </div>

          <div className="border-2 border-[#FFFFFF] bg-[#000000] p-4 space-y-2">
            <h3 className="font-display text-lg font-black">Keyboard Shortcuts</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
              <span><strong>J / I</strong> · Journal & Pockets</span>
              <span><strong>T</strong> · City & Day Clock</span>
              <span><strong>S</strong> · Save / Load (3 slots)</span>
              <span><strong>M</strong> · Mute / Unmute Audio</span>
              <span><strong>Enter</strong> · Advance / Confirm</span>
              <span><strong>Esc</strong> · Close open panel</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
