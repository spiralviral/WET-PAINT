import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, Shuffle, Trash2 } from 'lucide-react';
import type { BestiaryEntry, EncounterSlot, SystemConfig } from '../types/wetpaint';
import { makeId } from '../lib/storage';
import { ROLES, getMultiplier, calculateEncounterStats, generateEncounterSlots, rollEncounterInitiative } from './encounterBuilderUtils';

interface EncounterBuilderProps {
  system: SystemConfig;
  bestiary: BestiaryEntry[];
  partySize: number;
  partyTier: number;
  slots: EncounterSlot[];
  onUpdateEncounter: (next: { partySize: number; partyTier: number; slots: EncounterSlot[] }) => void;
  onAddBestiaryEntry: (entry: BestiaryEntry) => void;
}

export const EncounterBuilder: React.FC<EncounterBuilderProps> = ({
  system,
  bestiary,
  partySize,
  partyTier,
  slots,
  onUpdateEncounter,
  onAddBestiaryEntry,
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [pigmentFilter, setPigmentFilter] = useState<string>('All');
  const [initiative, setInitiative] = useState<{ label: string; score: number }[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<BestiaryEntry['role']>('Skirmisher');
  const [newPigment, setNewPigment] = useState(system.pigments[0]?.name || 'Ultramarine');
  const [newThreat, setNewThreat] = useState(3);
  const [newHp, setNewHp] = useState(14);
  const [newArmor, setNewArmor] = useState(1);
  const [newAttack, setNewAttack] = useState('Ink Slash (1d6+1)');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bestiary.filter((b) => {
      if (roleFilter !== 'All' && b.role !== roleFilter) return false;
      if (pigmentFilter !== 'All' && b.pigment !== pigmentFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.faction.toLowerCase().includes(q) ||
        b.special.toLowerCase().includes(q)
      );
    });
  }, [bestiary, search, roleFilter, pigmentFilter]);

  const entryMap = useMemo(() => new Map(bestiary.map((b) => [b.id, b])), [bestiary]);

  const stats = useMemo(
    () => calculateEncounterStats(slots, entryMap, partySize, partyTier),
    [slots, entryMap, partySize, partyTier]
  );

  const setQty = (entryId: string, delta: number) => {
    const idx = slots.findIndex((s) => s.entryId === entryId);
    const next = [...slots];
    if (idx < 0 && delta > 0) {
      next.push({ entryId, qty: delta });
    } else if (idx >= 0) {
      const nq = next[idx].qty + delta;
      if (nq <= 0) next.splice(idx, 1);
      else next[idx] = { ...next[idx], qty: nq };
    }
    onUpdateEncounter({ partySize, partyTier, slots: next });
  };

  const generateRandom = (targetDifficulty: 'fair' | 'tense' | 'deadly') => {
    onUpdateEncounter({ partySize, partyTier, slots: generateEncounterSlots(bestiary, partySize, partyTier, targetDifficulty, getMultiplier) });
  };

  const rollInitiative = () => setInitiative(rollEncounterInitiative(partySize, slots, entryMap));

  const handleAddCustom = () => {
    if (!newName.trim()) return;
    const entry: BestiaryEntry = {
      id: makeId('foe'),
      name: newName.trim(),
      role: newRole,
      pigment: newPigment,
      faction: system.factions[0] || 'Wild Pigment',
      threat: Math.max(1, Number(newThreat) || 1),
      crLabel: String(Math.max(0.25, Math.round((newThreat / 2) * 2) / 2)),
      hp: Math.max(1, Number(newHp) || 10),
      armor: Math.max(0, Number(newArmor) || 0),
      attack: newAttack.trim() || 'Strike (1d6)',
      special: 'Custom adversary added to workspace.',
      isCustom: true,
    };
    onAddBestiaryEntry(entry);
    setQty(entry.id, 1);
    setNewName('');
    setShowCreate(false);
  };

  return (
    <div className="mx-auto max-w-[1220px] px-6 py-7 md:px-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
        <div>
          <p className="text-xs text-graphite">Encounter builder & difficulty balancer</p>
          <h1 className="font-display text-3xl font-semibold text-ink mt-1">Encounter Builder</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => generateRandom('fair')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-surface border border-hairline rounded-md hover:bg-well"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Fair
          </button>
          <button
            onClick={() => generateRandom('tense')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-surface border border-hairline rounded-md hover:bg-well"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Tense
          </button>
          <button
            onClick={() => generateRandom('deadly')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-surface border border-hairline rounded-md hover:bg-well"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Deadly
          </button>
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cobalt text-white rounded-md hover:bg-cobalt-deep"
          >
            <Plus className="w-3.5 h-3.5" />
            New Foe
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="rounded-lg border border-hairline bg-surface p-5 space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink">Add Custom Adversary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Creature name"
              className="lg:col-span-2 px-3 py-2 text-sm bg-canvas border border-hairline rounded-md"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as BestiaryEntry['role'])}
              className="px-3 py-2 text-sm bg-canvas border border-hairline rounded-md"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              value={newPigment}
              onChange={(e) => setNewPigment(e.target.value)}
              className="px-3 py-2 text-sm bg-canvas border border-hairline rounded-md"
            >
              {system.pigments.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={newThreat}
              onChange={(e) => setNewThreat(Number(e.target.value))}
              placeholder="Threat"
              className="px-3 py-2 text-sm font-mono-tabular bg-canvas border border-hairline rounded-md"
            />
            <input
              type="number"
              min={1}
              value={newHp}
              onChange={(e) => setNewHp(Number(e.target.value))}
              placeholder="HP"
              className="px-3 py-2 text-sm font-mono-tabular bg-canvas border border-hairline rounded-md"
            />
            <input
              value={newAttack}
              onChange={(e) => setNewAttack(e.target.value)}
              placeholder="Attack"
              className="lg:col-span-3 px-3 py-2 text-sm bg-canvas border border-hairline rounded-md"
            />
            <input
              type="number"
              min={0}
              value={newArmor}
              onChange={(e) => setNewArmor(Number(e.target.value))}
              placeholder="Armor"
              className="px-3 py-2 text-sm font-mono-tabular bg-canvas border border-hairline rounded-md"
            />
            <button
              onClick={handleAddCustom}
              className="lg:col-span-2 px-4 py-2 text-sm font-medium bg-cobalt text-white rounded-md hover:bg-cobalt-deep"
            >
              Save & Add to Encounter
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Bestiary Filter Table */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-graphite absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search foes, factions, traits..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-surface border border-hairline rounded-md focus:outline-none focus:border-cobalt"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
              className="px-3 py-2 text-sm bg-surface border border-hairline rounded-md"
            >
              <option value="All">All Roles</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              value={pigmentFilter}
              onChange={(e) => setPigmentFilter(e.target.value)}
              aria-label="Filter by pigment"
              className="px-3 py-2 text-sm bg-surface border border-hairline rounded-md"
            >
              <option value="All">All Pigments</option>
              {system.pigments.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-lg border border-hairline bg-surface overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-hairline bg-canvas text-graphite">
                  <th className="py-2.5 px-4 font-medium">Adversary</th>
                  <th className="py-2.5 px-3 font-medium">Role · Pigment</th>
                  <th className="py-2.5 px-2 font-medium text-right">HP</th>
                  <th className="py-2.5 px-2 font-medium text-right">Armor</th>
                  <th className="py-2.5 px-2 font-medium text-right">Threat</th>
                  <th className="py-2.5 px-3 font-medium text-right">Add</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-canvas/70">
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-ink">{b.name}</div>
                      <div className="text-[11px] text-graphite truncate max-w-[230px]">
                        {b.attack}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-graphite whitespace-nowrap">
                      {b.role} · {b.pigment}
                    </td>
                    <td className="py-2.5 px-2 font-mono-tabular text-right text-ink">{b.hp}</td>
                    <td className="py-2.5 px-2 font-mono-tabular text-right text-graphite">{b.armor}</td>
                    <td className="py-2.5 px-2 font-mono-tabular text-right font-semibold text-ink">
                      {b.threat}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => setQty(b.id, 1)}
                        className="inline-flex items-center justify-center w-7 h-7 rounded border border-hairline bg-white hover:border-cobalt hover:text-cobalt"
                        aria-label={`Add ${b.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-graphite">
                      No adversaries match those filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Encounter Roster + Difficulty Gauge */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-lg border border-hairline bg-surface p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-medium text-graphite">Party Size</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={partySize}
                  onChange={(e) =>
                    onUpdateEncounter({
                      partySize: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                      partyTier,
                      slots,
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-canvas border border-hairline rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-graphite">Average Tier</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={partyTier}
                  onChange={(e) =>
                    onUpdateEncounter({
                      partySize,
                      partyTier: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                      slots,
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-canvas border border-hairline rounded-md"
                />
              </label>
            </div>

            <div className="pt-3 border-t border-hairline space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-graphite">Difficulty rating</span>
                <span className={`font-display text-xl font-semibold ${stats.colorClass}`}>
                  {stats.label}
                </span>
              </div>
              <div className="h-2.5 bg-well rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${Math.min(100, stats.ratio * 72)}%`,
                    backgroundColor: stats.barColor,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-graphite font-mono-tabular">
                <span>
                  Adj. Threat {stats.adjusted} (×{stats.mult.toFixed(2)})
                </span>
                <span>Budget {stats.budget.toFixed(1)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-graphite font-mono-tabular pt-1">
                <span>{stats.totalCount} enemies</span>
                <span>Total HP {stats.totalHp}</span>
              </div>
            </div>

            {/* Active Roster */}
            <div className="pt-3 border-t border-hairline space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">Active Roster</span>
                {slots.length > 0 && (
                  <button
                    onClick={() => onUpdateEncounter({ partySize, partyTier, slots: [] })}
                    className="inline-flex items-center gap-1 text-[11px] text-graphite hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>

              {slots.length === 0 ? (
                <p className="text-xs text-graphite py-4 text-center">
                  Add adversaries from the left table or click Fair / Tense / Deadly above.
                </p>
              ) : (
                <div className="divide-y divide-hairline">
                  {slots.map((s) => {
                    const e = entryMap.get(s.entryId);
                    if (!e) return null;
                    return (
                      <div key={s.entryId} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-ink truncate">{e.name}</div>
                          <div className="text-[11px] text-graphite">
                            {e.role} · HP {e.hp} · Armor {e.armor} · Threat {e.threat}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => setQty(s.entryId, -1)}
                            className="w-7 h-7 inline-flex items-center justify-center rounded border border-hairline hover:bg-well"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center font-mono-tabular text-xs font-semibold">
                            {s.qty}
                          </span>
                          <button
                            onClick={() => setQty(s.entryId, 1)}
                            className="w-7 h-7 inline-flex items-center justify-center rounded border border-hairline hover:bg-well"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                onClick={rollInitiative}
                className="w-full py-2 text-sm font-medium bg-ink text-white rounded-md hover:bg-ink/90 transition-colors"
              >
                Roll Initiative Order
              </button>
            </div>
          </div>

          {initiative.length > 0 && (
            <div className="rounded-lg border border-hairline bg-surface p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">Initiative Order (2d6+2)</span>
                <button
                  onClick={() => setInitiative([])}
                  className="text-[11px] text-graphite hover:text-ink"
                >
                  Dismiss
                </button>
              </div>
              <div className="divide-y divide-hairline">
                {initiative.map((row, idx) => (
                  <div key={`${row.label}-${idx}`} className="py-1.5 flex items-center justify-between text-xs">
                    <span className="text-ink">{row.label}</span>
                    <span className="font-mono-tabular font-semibold text-cobalt-deep">
                      {row.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
