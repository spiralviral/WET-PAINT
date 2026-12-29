import { useState } from 'react';
import { COMPANION_PROFILES, type CompanionId } from '../data/companions';
import type { CompanionOrderFeedback, TrustMap } from '../types/game';

interface CompanionOrderPanelProps {
  mode: 'menu' | 'grid' | 'cards';
  trust: TrustMap;
  activeIds: CompanionId[];
  feedback: CompanionOrderFeedback | null;
  disabled?: boolean;
  onGiveOrder: (companionId: CompanionId, orderId: string) => void;
}

export function CompanionOrderPanel({
  mode,
  trust,
  activeIds,
  feedback,
  disabled = false,
  onGiveOrder,
}: CompanionOrderPanelProps) {
  const [selectedId, setSelectedId] = useState<CompanionId>(activeIds[0] ?? 'nira');
  const safeId = activeIds.includes(selectedId) ? selectedId : activeIds[0] ?? 'nira';
  const profile = COMPANION_PROFILES[safeId];
  const score = trust[safeId];
  const orders = profile.orders.filter((o) => o.modes.includes(mode));

  const trustRuleLabel =
    score <= 2 ? 'Low trust (0–2): may refuse' : score >= 7 ? 'High trust (7+): shared move unlocked' : 'Trust 3–6: usually obeys';

  return (
    <div className="border-[3px] border-[#FFFFFF] bg-[#000000] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#FFFFFF] pb-2">
        <span className="font-mono text-xs font-black uppercase tracking-wide">
          Companion orders
        </span>
        <span className="font-mono text-xs font-bold">{trustRuleLabel}</span>
      </div>

      {/* Companion selector buttons */}
      <div className="flex flex-wrap gap-1.5">
        {activeIds.map((id) => {
          const p = COMPANION_PROFILES[id];
          const t = trust[id];
          const active = id === safeId;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedId(id)}
              className={`noir-btn min-h-[38px] border-2 px-3 py-1 text-xs font-bold whitespace-nowrap shrink-0 ${
                active
                  ? t <= 2
                    ? 'border-[#E01616] bg-[#E01616] text-[#FFFFFF]'
                    : 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                  : t <= 2
                    ? 'border-[#E01616] bg-[#000000] text-[#FFFFFF]'
                    : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
              }`}
            >
              {p.name.split(' ')[p.name.split(' ').length - 1]} ({t}/10)
            </button>
          );
        })}
      </div>

      <p className="text-xs leading-snug">
        <strong>{profile.name}</strong> — Values {profile.values} {profile.personality}
      </p>

      {/* Order actions */}
      <div className="grid gap-2 sm:grid-cols-3">
        {orders.map((order) => {
          const locked = Boolean(order.sharedMove && score < 7);
          const isClashTone =
            (safeId === 'kale' && (order.tone === 'dirty' || order.tone === 'deceptive')) ||
            (safeId === 'philo' && order.tone === 'deceptive') ||
            (safeId === 'nira' && order.tone === 'deceptive') ||
            (safeId === 'latch' && order.tone === 'dirty') ||
            (safeId === 'asha' && order.tone === 'dirty') ||
            (safeId === 'biscuit' && order.tone === 'cruel');

          return (
            <button
              key={order.id}
              type="button"
              disabled={disabled || locked}
              onClick={() => onGiveOrder(safeId, order.id)}
              className={`noir-btn border-2 p-2.5 text-left disabled:opacity-40 ${
                isClashTone
                  ? 'border-[#E01616] bg-[#000000] text-[#FFFFFF] hover:bg-[#E01616]'
                  : 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
              }`}
            >
              <div className="text-xs font-black leading-tight">
                {order.label}
              </div>
              <p className="mt-1 text-[11px] leading-snug">{order.dangerNote}</p>
            </button>
          );
        })}
      </div>

      {/* Explicit obedience / REFUSAL reason caption */}
      {feedback && (
        <div
          className={`border-[3px] p-3 text-sm ${
            feedback.obeyed
              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
              : 'border-[#E01616] bg-[#FFFFFF] text-[#000000]'
          }`}
        >
          <div className="font-mono text-xs font-black uppercase">
            {feedback.obeyed
              ? `${feedback.companionName} obeyed · ${feedback.orderLabel}`
              : `${feedback.companionName} REFUSED · ${feedback.orderLabel}`}
          </div>
          <p className="mt-1 font-display text-sm font-bold leading-snug">
            {feedback.reason}
          </p>
        </div>
      )}
    </div>
  );
}
