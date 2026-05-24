import type { BankParser, SmsMessage } from '../types';
import { baseParse } from '../utils';

export const hdfcParser: BankParser = {
  id: 'hdfc',
  matchSender: (sender) => /HDFC/i.test(sender),
  parse: (sms: SmsMessage) => baseParse(sms, 'hdfc'),
};
