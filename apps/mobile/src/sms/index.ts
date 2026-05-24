import { Platform } from 'react-native';

import { androidExpoSmsProvider } from './android-expo';
import type { SmsProvider } from './types';

/**
 * SMS provider factory.
 *
 * Current: Expo dev build + react-native-get-sms-android.
 *
 * If native SMS becomes unstable under Expo, switch implementation here to:
 * - React Native CLI: same native module, no Expo prebuild
 * - Flutter: platform channel reading Telephony.Sms.Inbox
 *
 * See docs/SMS_MIGRATION.md
 */
export function getSmsProvider(): SmsProvider | null {
  if (Platform.OS === 'android') {
    return androidExpoSmsProvider;
  }
  return null;
}

export type { SmsProvider } from './types';
export { filterBankSms } from './android-expo';
