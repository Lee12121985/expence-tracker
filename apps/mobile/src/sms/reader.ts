import { PermissionsAndroid, Platform } from 'react-native';
import SmsAndroid from 'react-native-get-sms-android';

import type { SmsMessage } from '@/parsers/types';

export async function requestSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.READ_SMS,
    {
      title: 'SMS permission',
      message:
        'Expense Tracker reads bank transaction SMS to import expenses. Only bank alerts are parsed.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    }
  );
  return granted === PermissionsAndroid.RESULTS.GRANTED;
}

export function readSmsInRange(
  fromMs: number,
  toMs: number
): Promise<SmsMessage[]> {
  if (Platform.OS !== 'android') {
    return Promise.resolve([]);
  }

  const filter = {
    box: 'inbox',
    minDate: fromMs,
    maxDate: toMs,
  };

  return new Promise((resolve, reject) => {
    SmsAndroid.list(
      JSON.stringify(filter),
      (fail: string) => reject(new Error(fail)),
      (_count: number, smsList: string) => {
        try {
          const raw = JSON.parse(smsList) as Array<{
            _id: number;
            address: string;
            body: string;
            date: number;
          }>;
          resolve(
            raw.map((s) => ({
              _id: String(s._id),
              address: s.address,
              body: s.body,
              date: s.date,
            }))
          );
        } catch (e) {
          reject(e);
        }
      }
    );
  });
}

export function filterBankSms(
  messages: SmsMessage[],
  bankSenders: string[]
): SmsMessage[] {
  const normalized = bankSenders.map((s) => s.toUpperCase());
  return messages.filter((m) => {
    const addr = m.address.toUpperCase();
    return normalized.some((s) => addr.includes(s));
  });
}
