export const CATEGORY_EMOJIS: Record<string, string> = {
  Food: '🍔',
  Travel: '✈️',
  Fuel: '⛽',
  Shopping: '🛍️',
  Salary: '💰',
  Investment: '📈',
  Medical: '💊',
  Entertainment: '🎬',
  Transport: '🚌',
  Health: '❤️',
  Bills: '🧾',
  Housing: '🏠',
  Income: '💵',
  Cash: '💸',
  Transfer: '🔄',
  Other: '📦',
};

export const CLASSIFICATION_EMOJIS: Record<string, string> = {
  expense: '📉',
  salary: '💰',
  transfer: '🔄',
  refund: '↩️',
  emi: '🏦',
  investment: '📈',
};

const LABEL_EMOJIS: Record<string, string> = {
  All: '✨',
  'All types': '🏷️',
  Expense: '📉',
  Salary: '💰',
  Transfer: '🔄',
  Refund: '↩️',
  EMI: '🏦',
  Investment: '📈',
  Expenses: '💸',
  Income: '💵',
  'Net balance': '🏦',
};

export function emojiForCategory(category?: string | null): string {
  if (!category) return '💳';
  return CATEGORY_EMOJIS[category] ?? '💳';
}

export function emojiForClassification(id?: string | null): string {
  if (!id) return '🏷️';
  return CLASSIFICATION_EMOJIS[id] ?? '🏷️';
}

export function emojiForLabel(label?: string | null): string | undefined {
  if (!label) return undefined;
  return LABEL_EMOJIS[label] ?? CATEGORY_EMOJIS[label];
}

export type SpendMood = 'welcome' | 'great' | 'ok' | 'caution';

export function spendMood(input: {
  transactionCount: number;
  netBalance: number;
  totalExpenses: number;
}): SpendMood {
  if (input.transactionCount === 0) return 'welcome';
  if (input.netBalance >= 0) return 'great';
  const ratio = Math.abs(input.netBalance) / Math.max(input.totalExpenses, 1);
  if (ratio < 0.25) return 'ok';
  return 'caution';
}

export const MOOD_COPY: Record<
  SpendMood,
  { emoji: string; title: string; subtitle: string }
> = {
  welcome: {
    emoji: '👋',
    title: 'Hey there',
    subtitle: 'Tap the emoji — then add or import a transaction.',
  },
  great: {
    emoji: '🥳',
    title: 'Looking good',
    subtitle: 'Net balance is positive. Tap for a little cheer.',
  },
  ok: {
    emoji: '🙂',
    title: 'On track',
    subtitle: 'Spending is close to income. Tap to nudge the mascot.',
  },
  caution: {
    emoji: '😬',
    title: 'Keep an eye on it',
    subtitle: 'Expenses are ahead. Tap the emoji for a pep talk.',
  },
};
