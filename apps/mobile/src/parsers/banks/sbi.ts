import type { BankParser, SmsMessage } from '../types';
import { baseParse } from '../utils';

export const sbiParser: BankParser = {
  id: 'sbi',
  matchSender: (sender) => /SBI/i.test(sender),
  parse: (sms: SmsMessage) => baseParse(sms, 'sbi'),
};
