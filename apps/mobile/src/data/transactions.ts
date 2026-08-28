export type TransactionType = 'income' | 'expense' | 'transfer';

export type Transaction = {
  id: string;
  merchant: string;
  category: string;
  amount: number;
  type: TransactionType;
  date: string;
  paymentMethod?: string;
  note?: string;
  /** Running wallet balance after this transaction (computed). */
  balanceAfter?: number;
};

export const OPENING_BALANCE = 44190.66;

export function applyRunningBalances(list: Transaction[], opening = OPENING_BALANCE): Transaction[] {
  const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  let bal = opening;
  const map = new Map<string, number>();
  for (const t of sorted) {
    if (t.type === 'income') bal += t.amount;
    else if (t.type === 'expense') bal -= t.amount;
    map.set(t.id, Math.round(bal * 100) / 100);
  }
  return list.map((t) => ({ ...t, balanceAfter: map.get(t.id) }));
}

/**
 * Seeded so April 2025 totals match the reference:
 * Income ₹2,35,450 · Expenses ₹89,769.50 · Balance ₹1,45,680.50
 */
export const DEMO_TRANSACTIONS: Transaction[] = [
  // April 2025 — visible list + dashboard recents
  {
    id: 'tx-uber-30',
    merchant: 'Uber Ride',
    category: 'transport',
    amount: 320,
    type: 'expense',
    date: '2025-04-30',
    paymentMethod: 'hdfc',
  },
  {
    id: 'tx-swiggy-30',
    merchant: 'Swiggy',
    category: 'food',
    amount: 450,
    type: 'expense',
    date: '2025-04-30',
    paymentMethod: 'upi',
  },
  {
    id: 'tx-netflix-29',
    merchant: 'Netflix',
    category: 'entertainment',
    amount: 649,
    type: 'expense',
    date: '2025-04-29',
    paymentMethod: 'hdfc',
  },
  {
    id: 'tx-amazon-28',
    merchant: 'Amazon',
    category: 'shopping',
    amount: 1299,
    type: 'expense',
    date: '2025-04-28',
    paymentMethod: 'hdfc',
  },
  {
    id: 'tx-salary-28',
    merchant: 'Salary',
    category: 'income',
    amount: 85000,
    type: 'income',
    date: '2025-04-29',
    paymentMethod: 'hdfc',
  },
  {
    id: 'tx-zomato-27',
    merchant: 'Zomato',
    category: 'food',
    amount: 680,
    type: 'expense',
    date: '2025-04-27',
    paymentMethod: 'upi',
  },
  {
    id: 'tx-uber-27',
    merchant: 'Uber Ride',
    category: 'transport',
    amount: 320,
    type: 'expense',
    date: '2025-04-27',
    paymentMethod: 'upi',
  },
  {
    id: 'tx-power-25',
    merchant: 'Electricity Bill',
    category: 'utilities',
    amount: 1240.5,
    type: 'expense',
    date: '2025-04-25',
    paymentMethod: 'hdfc',
  },
  {
    id: 'tx-freelance-20',
    merchant: 'Freelance Project',
    category: 'income',
    amount: 75000,
    type: 'income',
    date: '2025-04-20',
    paymentMethod: 'hdfc',
  },
  {
    id: 'tx-invoice-12',
    merchant: 'Client Invoice',
    category: 'income',
    amount: 55450,
    type: 'income',
    date: '2025-04-12',
    paymentMethod: 'hdfc',
  },
  {
    id: 'tx-dividend-05',
    merchant: 'Dividend',
    category: 'income',
    amount: 20000,
    type: 'income',
    date: '2025-04-05',
    paymentMethod: 'sbi',
  },
  // Remaining April expenses to hit category mix / ₹89,769
  { id: 'tx-starbucks-24', merchant: 'Starbucks', category: 'food', amount: 1280, type: 'expense', date: '2025-04-24', paymentMethod: 'upi' },
  { id: 'tx-dominos-22', merchant: 'Domino\'s', category: 'food', amount: 1890, type: 'expense', date: '2025-04-22', paymentMethod: 'upi' },
  { id: 'tx-bigbasket-21', merchant: 'BigBasket', category: 'food', amount: 3420, type: 'expense', date: '2025-04-21', paymentMethod: 'hdfc' },
  { id: 'tx-eazydiner-18', merchant: 'EazyDiner', category: 'food', amount: 2860, type: 'expense', date: '2025-04-18', paymentMethod: 'hdfc' },
  { id: 'tx-cafe-16', merchant: 'Third Wave Coffee', category: 'food', amount: 760, type: 'expense', date: '2025-04-16', paymentMethod: 'upi' },
  { id: 'tx-groceries-14', merchant: 'Nature\'s Basket', category: 'food', amount: 4120, type: 'expense', date: '2025-04-14', paymentMethod: 'hdfc' },
  { id: 'tx-lunch-11', merchant: 'Box8', category: 'food', amount: 540, type: 'expense', date: '2025-04-11', paymentMethod: 'upi' },
  { id: 'tx-dinner-08', merchant: 'Social', category: 'food', amount: 3180, type: 'expense', date: '2025-04-08', paymentMethod: 'hdfc' },
  { id: 'tx-breakfast-04', merchant: 'FreshMenu', category: 'food', amount: 390, type: 'expense', date: '2025-04-04', paymentMethod: 'upi' },
  { id: 'tx-food-adj', merchant: 'Dunzo', category: 'food', amount: 9191, type: 'expense', date: '2025-04-03', paymentMethod: 'upi' },

  { id: 'tx-myntra-26', merchant: 'Myntra', category: 'shopping', amount: 2890, type: 'expense', date: '2025-04-26', paymentMethod: 'hdfc' },
  { id: 'tx-flipkart-19', merchant: 'Flipkart', category: 'shopping', amount: 4599, type: 'expense', date: '2025-04-19', paymentMethod: 'hdfc' },
  { id: 'tx-ikea-15', merchant: 'IKEA', category: 'shopping', amount: 6780, type: 'expense', date: '2025-04-15', paymentMethod: 'hdfc' },
  { id: 'tx-decathlon-09', merchant: 'Decathlon', category: 'shopping', amount: 2340, type: 'expense', date: '2025-04-09', paymentMethod: 'sbi' },
  { id: 'tx-shop-adj', merchant: 'Croma', category: 'shopping', amount: 3637, type: 'expense', date: '2025-04-02', paymentMethod: 'hdfc' },

  { id: 'tx-ola-23', merchant: 'Ola', category: 'transport', amount: 480, type: 'expense', date: '2025-04-23', paymentMethod: 'upi' },
  { id: 'tx-metro-20', merchant: 'Delhi Metro', category: 'transport', amount: 740, type: 'expense', date: '2025-04-20', paymentMethod: 'upi' },
  { id: 'tx-petrol-17', merchant: 'HP Petrol', category: 'transport', amount: 3500, type: 'expense', date: '2025-04-17', paymentMethod: 'hdfc' },
  { id: 'tx-fastag-10', merchant: 'FASTag', category: 'transport', amount: 1200, type: 'expense', date: '2025-04-10', paymentMethod: 'hdfc' },
  { id: 'tx-uber-06', merchant: 'Uber Ride', category: 'transport', amount: 890, type: 'expense', date: '2025-04-06', paymentMethod: 'upi' },
  { id: 'tx-trans-adj', merchant: 'IRCTC', category: 'transport', amount: 8708, type: 'expense', date: '2025-04-01', paymentMethod: 'hdfc' },

  { id: 'tx-airtel-13', merchant: 'Airtel Broadband', category: 'utilities', amount: 999, type: 'expense', date: '2025-04-13', paymentMethod: 'hdfc' },
  { id: 'tx-jio-07', merchant: 'Jio Fiber', category: 'utilities', amount: 847, type: 'expense', date: '2025-04-07', paymentMethod: 'hdfc' },
  { id: 'tx-water-05', merchant: 'Water Bill', category: 'utilities', amount: 620, type: 'expense', date: '2025-04-05', paymentMethod: 'sbi' },
  { id: 'tx-util-adj', merchant: 'Indane Gas', category: 'utilities', amount: 5271, type: 'expense', date: '2025-04-02', paymentMethod: 'hdfc' },

  { id: 'tx-spotify-29b', merchant: 'Spotify', category: 'entertainment', amount: 119, type: 'expense', date: '2025-04-29', paymentMethod: 'hdfc' },
  { id: 'tx-pvr-16b', merchant: 'PVR Cinemas', category: 'entertainment', amount: 980, type: 'expense', date: '2025-04-16', paymentMethod: 'upi' },
  { id: 'tx-bms-08b', merchant: 'BookMyShow', category: 'entertainment', amount: 1450, type: 'expense', date: '2025-04-08', paymentMethod: 'upi' },
  { id: 'tx-ent-adj', merchant: 'SonyLIV', category: 'entertainment', amount: 3984, type: 'expense', date: '2025-04-03', paymentMethod: 'hdfc' },

  { id: 'tx-pharmacy-21b', merchant: 'Apollo Pharmacy', category: 'other', amount: 860, type: 'expense', date: '2025-04-21', paymentMethod: 'upi' },
  { id: 'tx-gym-11b', merchant: 'Cult.fit', category: 'other', amount: 1999, type: 'expense', date: '2025-04-11', paymentMethod: 'hdfc' },
  { id: 'tx-other-adj', merchant: 'Amazon Pay', category: 'other', amount: 4287, type: 'expense', date: '2025-04-04', paymentMethod: 'hdfc' },

  // March 2025 — previous month comparison (income ~1,98,524, expenses ~79,865)
  { id: 'tx-mar-salary', merchant: 'Salary', category: 'income', amount: 85000, type: 'income', date: '2025-03-28', paymentMethod: 'hdfc' },
  { id: 'tx-mar-freelance', merchant: 'Freelance Project', category: 'income', amount: 62000, type: 'income', date: '2025-03-18', paymentMethod: 'hdfc' },
  { id: 'tx-mar-invoice', merchant: 'Client Invoice', category: 'income', amount: 51524, type: 'income', date: '2025-03-10', paymentMethod: 'hdfc' },
  { id: 'tx-mar-food', merchant: 'Zomato', category: 'food', amount: 24100, type: 'expense', date: '2025-03-22', paymentMethod: 'upi' },
  { id: 'tx-mar-shop', merchant: 'Amazon', category: 'shopping', amount: 18400, type: 'expense', date: '2025-03-19', paymentMethod: 'hdfc' },
  { id: 'tx-mar-trans', merchant: 'Uber Ride', category: 'transport', amount: 12800, type: 'expense', date: '2025-03-14', paymentMethod: 'upi' },
  { id: 'tx-mar-util', merchant: 'Electricity Bill', category: 'utilities', amount: 8900, type: 'expense', date: '2025-03-25', paymentMethod: 'hdfc' },
  { id: 'tx-mar-ent', merchant: 'Netflix', category: 'entertainment', amount: 649, type: 'expense', date: '2025-03-29', paymentMethod: 'hdfc' },
  { id: 'tx-mar-other', merchant: 'Cult.fit', category: 'other', amount: 15016, type: 'expense', date: '2025-03-08', paymentMethod: 'hdfc' },

  {
    id: 'tx-transfer-15',
    merchant: 'Self Transfer',
    category: 'transfer',
    amount: 10000,
    type: 'transfer',
    date: '2025-04-15',
    paymentMethod: 'hdfc',
  },
];

/** Cumulative spending through April (matches chart axis + ₹89,769 endpoint). */
export const SPENDING_SERIES = [
  { date: '2025-04-01', label: '1 Apr', value: 8708 },
  { date: '2025-04-08', label: '8 Apr', value: 24800 },
  { date: '2025-04-15', label: '15 Apr', value: 42100 },
  { date: '2025-04-22', label: '22 Apr', value: 66800 },
  { date: '2025-04-29', label: '29 Apr', value: 89769 },
];
