import { useCallback, type Dispatch, type SetStateAction } from 'react';
import type { CompanionId } from '../data/companions';
import type { GameState, CombatMenuCategory } from '../types/game';
import {
  resolveBargain, resolveEnemyTurn, resolveMenuCompanionOrder, resolvePlayerLook,
  resolvePlayerRun, resolvePlayerStrike, resolvePlayerTalk, resolveSceneTrick, resolveUsePocketItem,
} from '../game/engine';
import {
  cardBargain, cardGiveOrder, cardUseScenery, gridAttackEnemy, gridBargain, gridEndTurn,
  gridGiveOrder, gridMoveMilo, gridUseScenery, playCardDuelCard, resolveUniversalRescue,
} from '../game/extraCombatEngine';
import { sound } from '../game/sound';

export function useCombatActions(setGame: Dispatch<SetStateAction<GameState | null>>) {
  const handleCombatMenu = useCallback((menu: CombatMenuCategory) => {
    sound.click();
    setGame((prev) => (prev?.combat ? { ...prev, combat: { ...prev.combat, menu } } : prev));
  }, []);

  const handleStrike = useCallback((enemyId: 'more' | 'jadhav') => {
    sound.hit();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolvePlayerStrike(prev, enemyId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleTalk = useCallback((talkId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolvePlayerTalk(prev, talkId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleLook = useCallback((enemyId: 'more' | 'jadhav') => {
    sound.dice();
    setGame((prev) => (prev ? resolvePlayerLook(prev, enemyId) : prev));
  }, []);

  const handleSceneTrick = useCallback((trickId: string) => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolveSceneTrick(prev, trickId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleUseItem = useCallback((itemId: string) => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolveUsePocketItem(prev, itemId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleRun = useCallback(() => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const next = resolvePlayerRun(prev);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleBargain = useCallback((accept: boolean) => {
    sound.click();
    setGame((prev) => (prev ? resolveBargain(prev, accept) : prev));
  }, []);

  const handleUniversalRescue = useCallback((choiceId: string) => {
    sound.success();
    setGame((prev) => (prev ? resolveUniversalRescue(prev, choiceId) : prev));
  }, []);

  const handleMenuOrder = useCallback((companionId: CompanionId, orderId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = resolveMenuCompanionOrder(prev, companionId, orderId);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridMove = useCallback((x: number, y: number) => {
    sound.footsteps(2, 'bar');
    setGame((prev) => {
      if (!prev) return prev;
      const next = gridMoveMilo(prev, x, y);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridAttack = useCallback((enemyId: string) => {
    sound.hit();
    setGame((prev) => {
      if (!prev) return prev;
      const next = gridAttackEnemy(prev, enemyId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridScenery = useCallback((trickId: string) => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = gridUseScenery(prev, trickId);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridOrder = useCallback((companionId: CompanionId, orderId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = gridGiveOrder(prev, companionId, orderId);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridEndTurn = useCallback(() => {
    sound.hit();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = gridEndTurn(prev);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleGridBargain = useCallback((accept: boolean) => {
    sound.click();
    setGame((prev) => (prev ? gridBargain(prev, accept) : prev));
  }, []);

  const handlePlayCard = useCallback(
    (cardId: 'truth' | 'lie' | 'bluff' | 'threat' | 'silence', ashamedIndex?: number) => {
      sound.dice();
      setGame((prev) => {
        if (!prev) return prev;
        const prevScars = prev.scars.length;
        const next = playCardDuelCard(prev, cardId, ashamedIndex);
        if (next.scars.length > prevScars) sound.scar();
        else if (next.screen === 'SUMMARY') sound.success();
        return next;
      });
    },
    []
  );

  const handleCardScenery = useCallback(() => {
    sound.click();
    setGame((prev) => {
      if (!prev) return prev;
      const next = cardUseScenery(prev);
      if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleCardOrder = useCallback((companionId: CompanionId, orderId: string) => {
    sound.dice();
    setGame((prev) => {
      if (!prev) return prev;
      const prevScars = prev.scars.length;
      const next = cardGiveOrder(prev, companionId, orderId);
      if (next.scars.length > prevScars) sound.scar();
      else if (next.screen === 'SUMMARY') sound.success();
      return next;
    });
  }, []);

  const handleCardBargain = useCallback((accept: boolean) => {
    sound.click();
    setGame((prev) => (prev ? cardBargain(prev, accept) : prev));
  }, []);
  return {
    handleCombatMenu, handleStrike, handleTalk, handleLook, handleSceneTrick, handleUseItem,
    handleRun, handleBargain, handleUniversalRescue, handleMenuOrder, handleGridMove,
    handleGridAttack, handleGridScenery, handleGridOrder, handleGridEndTurn, handleGridBargain,
    handlePlayCard, handleCardScenery, handleCardOrder, handleCardBargain,
  };
}
