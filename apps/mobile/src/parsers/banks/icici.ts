import type { BankParser, SmsMessage } from '../types';
import { baseParse } from '../utils';

export const iciciParser: BankParser = {
  id: 'icici',
  matchSender: (sender) => /ICICI/i.test(sender),
  parse: (sms: SmsMessage) => baseParse(sms, 'icici'),
};
