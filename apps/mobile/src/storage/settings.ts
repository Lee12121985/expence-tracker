import * as SecureStore from 'expo-secure-store';

const USER_ID_KEY = 'user_id';
const API_URL_KEY = 'api_base_url';
const BANK_SENDERS_KEY = 'bank_senders';
const LAST_SYNC_KEY = 'last_sync_at';
const CURRENCY_KEY = 'display_currency';

export async function getOrCreateUserId(): Promise<string> {
  let id = await SecureStore.getItemAsync(USER_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    await SecureStore.setItemAsync(USER_ID_KEY, id);
  }
  return id;
}

export async function getApiBaseUrl(defaultUrl: string): Promise<string> {
  return (await SecureStore.getItemAsync(API_URL_KEY)) || defaultUrl;
}

export async function setApiBaseUrl(url: string): Promise<void> {
  await SecureStore.setItemAsync(API_URL_KEY, url);
}

export async function getBankSenders(defaults: string[]): Promise<string[]> {
  const raw = await SecureStore.getItemAsync(BANK_SENDERS_KEY);
  if (!raw) return defaults;
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return defaults;
  }
}

export async function setBankSenders(senders: string[]): Promise<void> {
  await SecureStore.setItemAsync(BANK_SENDERS_KEY, JSON.stringify(senders));
}

export async function getLastSyncAt(): Promise<number | null> {
  const raw = await SecureStore.getItemAsync(LAST_SYNC_KEY);
  return raw ? Number(raw) : null;
}

export async function setLastSyncAt(ts: number): Promise<void> {
  await SecureStore.setItemAsync(LAST_SYNC_KEY, String(ts));
}

export async function getCurrency(defaultCode: string): Promise<string> {
  const stored = await SecureStore.getItemAsync(CURRENCY_KEY);
  return stored || defaultCode;
}

export async function setCurrency(code: string): Promise<void> {
  await SecureStore.setItemAsync(CURRENCY_KEY, code.toUpperCase());
}
