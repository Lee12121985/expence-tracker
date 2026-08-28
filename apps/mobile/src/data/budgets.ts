export type CategoryBudget = {
  id: string;
  category: string;
  limit: number;
  spent: number;
};

export const OVERALL_BUDGET = {
  limit: 100000,
  spent: 89769,
};

export const CATEGORY_BUDGETS: CategoryBudget[] = [
  { id: 'b-food', category: 'food', limit: 30000, spent: 28761 },
  { id: 'b-shopping', category: 'shopping', limit: 25000, spent: 21545 },
  { id: 'b-transport', category: 'transport', limit: 18000, spent: 16158 },
  { id: 'b-utilities', category: 'utilities', limit: 10000, spent: 8977 },
  { id: 'b-entertainment', category: 'entertainment', limit: 8000, spent: 7182 },
  { id: 'b-other', category: 'other', limit: 9000, spent: 7146 },
];
