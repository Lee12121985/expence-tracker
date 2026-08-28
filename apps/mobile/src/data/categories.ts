import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type Category = {
  id: string;
  name: string;
  icon: IoniconName;
  color: string;
  kind: 'expense' | 'income' | 'transfer';
};

export const CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', icon: 'restaurant-outline', color: '#60A5FA', kind: 'expense' },
  { id: 'shopping', name: 'Shopping', icon: 'bag-handle-outline', color: '#FB7185', kind: 'expense' },
  { id: 'transport', name: 'Transport', icon: 'car-outline', color: '#FDBA74', kind: 'expense' },
  { id: 'utilities', name: 'Utilities', icon: 'bulb-outline', color: '#64748B', kind: 'expense' },
  { id: 'entertainment', name: 'Entertainment', icon: 'film-outline', color: '#818CF8', kind: 'expense' },
  { id: 'health', name: 'Health', icon: 'medkit-outline', color: '#34D399', kind: 'expense' },
  { id: 'housing', name: 'Housing', icon: 'home-outline', color: '#A78BFA', kind: 'expense' },
  { id: 'other', name: 'Others', icon: 'ellipsis-horizontal', color: '#94A3B8', kind: 'expense' },
  { id: 'income', name: 'Income', icon: 'wallet-outline', color: '#10B981', kind: 'income' },
  { id: 'transfer', name: 'Transfer', icon: 'swap-horizontal-outline', color: '#22D3EE', kind: 'transfer' },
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
