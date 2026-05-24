import type { SmsMessage } from '@/parsers/types';

export interface SmsProvider {
  readonly name: string;
  requestPermission(): Promise<boolean>;
  readInRange(fromMs: number, toMs: number): Promise<SmsMessage[]>;
}
