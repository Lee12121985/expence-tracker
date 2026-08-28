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
import { createApiClient, type ApiClient } from '@/api/generated';
import {
  getApiBaseUrl,
  getBankSenders,
  getOrCreateUserId,
} from '@/storage/settings';

interface AppContextValue {
  api: ApiClient | null;
  userId: string | null;
  bankSenders: string[];
  apiBaseUrl: string;
  ready: boolean;
  refreshSettings: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  api: null,
  userId: null,
  bankSenders: DEFAULT_BANK_SENDERS,
  apiBaseUrl: DEFAULT_API_BASE_URL,
  ready: false,
  refreshSettings: async () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [apiBaseUrl, setApiBaseUrl] = useState(DEFAULT_API_BASE_URL);
  const [bankSenders, setBankSenders] = useState(DEFAULT_BANK_SENDERS);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    try {
      const id = await getOrCreateUserId();
      const url = await getApiBaseUrl(DEFAULT_API_BASE_URL);
      const senders = await getBankSenders(DEFAULT_BANK_SENDERS);
      setUserId(id);
      setApiBaseUrl(url);
      setBankSenders(senders);
    } catch {
      setUserId('web-demo');
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    // Load persisted API settings once on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from SecureStore
    load();
  }, [load]);

  const api = useMemo(() => {
    if (!userId) return null;
    return createApiClient({ baseUrl: apiBaseUrl, userId });
  }, [apiBaseUrl, userId]);

  const value = useMemo(
    () => ({
      api,
      userId,
      bankSenders,
      apiBaseUrl,
      ready,
      refreshSettings: load,
    }),
    [api, userId, bankSenders, apiBaseUrl, ready, load]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
