import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { DEFAULT_API_BASE_URL } from '@/constants/config';
import { DEFAULT_BANK_SENDERS } from '@/constants/categories';
import { DEFAULT_CURRENCY } from '@/constants/currencies';
import { createApiClient, type ApiClient } from '@/api/generated';
import {
  getApiBaseUrl,
  getBankSenders,
  getCurrency,
  getOrCreateUserId,
} from '@/storage/settings';
import { formatMoney } from '@/utils/format';

interface AppContextValue {
  api: ApiClient | null;
  userId: string | null;
  bankSenders: string[];
  apiBaseUrl: string;
  currency: string;
  ready: boolean;
  refreshSettings: () => Promise<void>;
  formatMoney: (amount: number, currencyOverride?: string) => string;
}

const AppContext = createContext<AppContextValue>({
  api: null,
  userId: null,
  bankSenders: DEFAULT_BANK_SENDERS,
  apiBaseUrl: DEFAULT_API_BASE_URL,
  currency: DEFAULT_CURRENCY,
  ready: false,
  refreshSettings: async () => {},
  formatMoney: (amount) => formatMoney(amount, DEFAULT_CURRENCY),
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [apiBaseUrl, setApiBaseUrl] = useState(DEFAULT_API_BASE_URL);
  const [bankSenders, setBankSenders] = useState(DEFAULT_BANK_SENDERS);
  const [currency, setCurrencyState] = useState(DEFAULT_CURRENCY);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    const id = await getOrCreateUserId();
    const url = await getApiBaseUrl(DEFAULT_API_BASE_URL);
    const senders = await getBankSenders(DEFAULT_BANK_SENDERS);
    const code = await getCurrency(DEFAULT_CURRENCY);
    setUserId(id);
    setApiBaseUrl(url);
    setBankSenders(senders);
    setCurrencyState(code);
    setReady(true);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const api = useMemo(() => {
    if (!userId) return null;
    return createApiClient({ baseUrl: apiBaseUrl, userId });
  }, [apiBaseUrl, userId]);

  const money = useCallback(
    (amount: number, currencyOverride?: string) =>
      formatMoney(amount, currencyOverride || currency),
    [currency]
  );

  const value = useMemo(
    () => ({
      api,
      userId,
      bankSenders,
      apiBaseUrl,
      currency,
      ready,
      refreshSettings: load,
      formatMoney: money,
    }),
    [api, userId, bankSenders, apiBaseUrl, currency, ready, load, money]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
