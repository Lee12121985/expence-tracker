import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const USER_ID_KEY = 'user_id';
const API_URL_KEY = 'api_base_url';
const BANK_SENDERS_KEY = 'bank_senders';
const LAST_SYNC_KEY = 'last_sync_at';

async function nativeStore() {
  if (Platform.OS === 'web') return null;
  try {
    return await import('expo-secure-store');
  } catch {
    return null;
  }
}

async function getItem(key: string): Promise<string | null> {
  const secure = await nativeStore();
  if (secure) {
    try {
      return await secure.getItemAsync(key);
    } catch {
      // fall through to AsyncStorage
    }
  }
  return AsyncStorage.getItem(key);
}

async function setItem(key: string, value: string): Promise<void> {
  const secure = await nativeStore();
  if (secure) {
    try {
      await secure.setItemAsync(key, value);
      return;
    } catch {
      // fall through
    }
  }
  await AsyncStorage.setItem(key, value);
}

export async function getOrCreateUserId(): Promise<string> {
  let id = await getItem(USER_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    await setItem(USER_ID_KEY, id);
  }
  return id;
}

export async function getApiBaseUrl(defaultUrl: string): Promise<string> {
  return (await getItem(API_URL_KEY)) || defaultUrl;
}

export async function setApiBaseUrl(url: string): Promise<void> {
  await setItem(API_URL_KEY, url);
}

export async function getBankSenders(defaults: string[]): Promise<string[]> {
  const raw = await getItem(BANK_SENDERS_KEY);
  if (!raw) return defaults;
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return defaults;
  }
}

export async function setBankSenders(senders: string[]): Promise<void> {
  await setItem(BANK_SENDERS_KEY, JSON.stringify(senders));
}

export async function getLastSyncAt(): Promise<number | null> {
  const raw = await getItem(LAST_SYNC_KEY);
  return raw ? Number(raw) : null;
}

export async function setLastSyncAt(ts: number): Promise<void> {
  await setItem(LAST_SYNC_KEY, String(ts));
}
