export type ActiveModal =
  | null
  | { kind: 'save_load'; mode: 'save' | 'load' | 'both' }
  | { kind: 'ledger' }
  | { kind: 'city' }
  | { kind: 'audio' }
  | { kind: 'tutorial' }
  | { kind: 'chapters' };
