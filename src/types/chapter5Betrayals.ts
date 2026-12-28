export type Chapter5BetrayalCompanionId = 'kale' | 'philo' | 'latch' | 'asha' | 'biscuit';

export type Chapter5BetrayalResponse = 'call_after' | 'stay_silent';

export interface Chapter5BetrayalState {
  started: boolean;
  queue: Chapter5BetrayalCompanionId[];
  resolved: Chapter5BetrayalCompanionId[];
  choices: Partial<Record<Chapter5BetrayalCompanionId, Chapter5BetrayalResponse>>;
}
