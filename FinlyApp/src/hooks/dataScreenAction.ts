export const DATA_SCREEN_ACTIONS = {
  transactions: 'transactions',
  all: 'all',
  factory: 'factory',
  import: 'import',
} as const;

export type DataScreenAction = keyof typeof DATA_SCREEN_ACTIONS;
