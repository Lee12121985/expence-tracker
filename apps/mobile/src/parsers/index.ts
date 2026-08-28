import { hdfcParser } from './banks/hdfc';
import { iciciParser } from './banks/icici';
import { sbiParser } from './banks/sbi';
import type { ParsedSmsTransaction, SmsMessage } from './types';
import { baseParse } from './utils';

export const BANK_PARSERS = [hdfcParser, sbiParser, iciciParser];

export function parseSms(
  sms: SmsMessage,
  fallbackCurrency = 'USD'
): ParsedSmsTransaction | null {
  for (const parser of BANK_PARSERS) {
    if (parser.matchSender(sms.address)) {
      const result = baseParse(sms, parser.id, fallbackCurrency);
      if (result) return result;
    }
  }
  return baseParse(sms, 'generic', fallbackCurrency);
}
