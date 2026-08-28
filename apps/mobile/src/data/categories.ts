import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type Category = {
  id: string;
  name: string;
  short: string;
  icon: IoniconName;
  color: string;
  kind: 'expense' | 'income' | 'transfer';
};

export const CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', short: 'Food', icon: 'restaurant-outline', color: '#60A5FA', kind: 'expense' },
  { id: 'shopping', name: 'Shopping', short: 'Shop', icon: 'bag-handle-outline', color: '#FB7185', kind: 'expense' },
  { id: 'transport', name: 'Transport', short: 'Travel', icon: 'car-outline', color: '#FDBA74', kind: 'expense' },
  { id: 'utilities', name: 'Utilities', short: 'Bills', icon: 'bulb-outline', color: '#64748B', kind: 'expense' },
  { id: 'entertainment', name: 'Entertainment', short: 'Fun', icon: 'film-outline', color: '#818CF8', kind: 'expense' },
  { id: 'health', name: 'Health', short: 'Health', icon: 'medkit-outline', color: '#34D399', kind: 'expense' },
  { id: 'housing', name: 'Housing', short: 'Home', icon: 'home-outline', color: '#A78BFA', kind: 'expense' },
  { id: 'other', name: 'Others', short: 'General', icon: 'ellipsis-horizontal', color: '#94A3B8', kind: 'expense' },
  { id: 'income', name: 'Income', short: 'Salary', icon: 'wallet-outline', color: '#10B981', kind: 'income' },
  { id: 'transfer', name: 'Transfer', short: 'Move', icon: 'swap-horizontal-outline', color: '#22D3EE', kind: 'transfer' },
];

export function getCategory(idOrName: string): Category {
  const found = CATEGORIES.find(
    (c) => c.id === idOrName || c.name.toLowerCase() === idOrName.toLowerCase()
  );
  return found ?? CATEGORIES.find((c) => c.id === 'other')!;
}

export const PAYMENT_METHODS = [
  { id: 'hdfc', label: 'HDFC Bank •••• 4567', short: 'HDFC' },
  { id: 'sbi', label: 'SBI •••• 8821', short: 'SBI' },
  { id: 'upi', label: 'UPI • PhonePe', short: 'UPI' },
] as const;
