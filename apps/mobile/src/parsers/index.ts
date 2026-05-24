import { hdfcParser } from './banks/hdfc';
import { iciciParser } from './banks/icici';
import { sbiParser } from './banks/sbi';
import type { BankParser, ParsedSmsTransaction, SmsMessage } from './types';
import { baseParse } from './utils';

const BANK_PARSERS: BankParser[] = [hdfcParser, sbiParser, iciciParser];

const genericParser: BankParser = {
  id: 'generic',
  matchSender: () => true,
  parse: (sms) => baseParse(sms, 'generic'),
};

export function parseSms(sms: SmsMessage): ParsedSmsTransaction | null {
  for (const parser of BANK_PARSERS) {
    if (parser.matchSender(sms.address)) {
      const result = parser.parse(sms);
      if (result) return result;
    }
  }
  return genericParser.parse(sms);
}

export { BANK_PARSERS };
