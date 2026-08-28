import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { DEMO_TRANSACTIONS, applyRunningBalances, type Transaction, type TransactionType } from '@/data/transactions';
import { DEMO_NOW, inMonth, inPreviousMonth } from '@/utils/dates';

const STORAGE_KEY = 'astravyn.transactions.v1';

export type NewTransaction = Omit<Transaction, 'id'>;

type TransactionsContextValue = {
  transactions: Transaction[];
  ready: boolean;
  addTransaction: (tx: NewTransaction) => Promise<Transaction>;
  updateTransaction: (id: string, patch: Partial<Omit<Transaction, 'id'>>) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  resetDemo: () => Promise<void>;
  thisMonth: Transaction[];
  previousMonth: Transaction[];
};

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(DEMO_TRANSACTIONS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Transaction[];
          if (Array.isArray(parsed) && parsed.length) setTransactions(parsed);
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persist = useCallback(async (next: Transaction[]) => {
    setTransactions(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addTransaction = useCallback(
    async (tx: NewTransaction) => {
      const created: Transaction = { ...tx, id: `tx-${Date.now()}` };
      await persist([created, ...transactions]);
      return created;
    },
    [persist, transactions]
  );

  const updateTransaction = useCallback(
    async (id: string, patch: Partial<Omit<Transaction, 'id'>>) => {
      await persist(transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    },
    [persist, transactions]
  );

  const removeTransaction = useCallback(
    async (id: string) => {
      await persist(transactions.filter((t) => t.id !== id));
    },
    [persist, transactions]
  );

  const resetDemo = useCallback(async () => {
    await persist(DEMO_TRANSACTIONS);
  }, [persist]);

  const decorated = useMemo(() => applyRunningBalances(transactions), [transactions]);

  const thisMonth = useMemo(
    () => decorated.filter((t) => inMonth(t.date, DEMO_NOW)),
    [decorated]
  );
  const previousMonth = useMemo(
    () => decorated.filter((t) => inPreviousMonth(t.date, DEMO_NOW)),
    [decorated]
  );

  const value = useMemo(
    () => ({
      transactions: decorated,
      ready,
      addTransaction,
      updateTransaction,
      removeTransaction,
      resetDemo,
      thisMonth,
      previousMonth,
    }),
    [decorated, ready, addTransaction, updateTransaction, removeTransaction, resetDemo, thisMonth, previousMonth]
  );

  return (
    <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>
  );
}

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error('useTransactions must be used within TransactionsProvider');
  return ctx;
}

export function sumByType(list: Transaction[], type: TransactionType): number {
  return list.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
}
