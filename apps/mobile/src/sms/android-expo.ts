import type { SmsProvider } from './types';
import {
  filterBankSms,
  readSmsInRange,
  requestSmsPermission,
} from './reader';

/** Expo dev-client + react-native-get-sms-android */
export const androidExpoSmsProvider: SmsProvider = {
  name: 'expo-android',
  requestPermission: requestSmsPermission,
  readInRange: readSmsInRange,
};

export { filterBankSms };
