import { useEffect, type Dispatch, type SetStateAction } from 'react';
import type { GameState } from '../types/game';
import type { ActiveModal } from '../types/app';
import { resolveAoifeTurn, resolveEnemyTurn } from '../game/engine';
import { sound } from '../game/sound';

export function useAppEffects(options: {
  game: GameState | null;
  setGame: Dispatch<SetStateAction<GameState | null>>;
  modal: ActiveModal;
  setModal: Dispatch<SetStateAction<ActiveModal>>;
  toggleMute: () => void;
  openSaveLoad: (mode: 'save' | 'load' | 'both') => void;
}) {
  const { game, setGame, modal, setModal, toggleMute, openSaveLoad } = options;
  useEffect(() => {
    if (!game || game.screen !== 'COMBAT' || !game.combat) return;
    const { turn, bargainOffer } = game.combat;
    if (bargainOffer?.active) return;

    if (turn === 'nira') {
      const timer = window.setTimeout(() => {
        setGame((prev) => {
          if (!prev || prev.screen !== 'COMBAT' || prev.combat?.turn !== 'nira') return prev;
          const next = resolveAoifeTurn(prev);
          if (next.screen === 'SUMMARY') sound.success();
          return next;
        });
      }, 520);
      return () => window.clearTimeout(timer);
    }

    if (turn === 'enemy') {
      const timer = window.setTimeout(() => {
        setGame((prev) => {
          if (!prev || prev.screen !== 'COMBAT' || prev.combat?.turn !== 'enemy') return prev;
          const prevScars = prev.scars.length;
          const next = resolveEnemyTurn(prev);
          if (next.scars.length > prevScars) sound.scar();
          else sound.hit();
          return next;
        });
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [game]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Escape' && modal) {
        e.preventDefault();
        setModal(null);
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMute();
        return;
      }
      if (!game) return;
      if (e.key.toLowerCase() === 'i' || e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setModal((m) => (m?.kind === 'ledger' ? null : { kind: 'ledger' }));
      } else if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        setModal((m) => (m?.kind === 'city' ? null : { kind: 'city' }));
      } else if (e.key.toLowerCase() === 's' && !e.shiftKey) {
        e.preventDefault();
        openSaveLoad('both');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, modal, openSaveLoad, toggleMute]);
}
