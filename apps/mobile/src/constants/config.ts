import { Platform } from 'react-native';

/** Use 10.0.2.2 for Android emulator to reach host localhost */
export const DEFAULT_API_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:8000'
    : 'http://localhost:8000';
