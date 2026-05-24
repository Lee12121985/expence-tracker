export type ParseStatus = 'success' | 'partial' | 'failed';
export type TransactionType = 'debit' | 'credit' | 'unknown';

export interface ParsedSmsTransaction {
  external_id: string;
  amount: number;
  currency: string;
  transaction_type: TransactionType;
  merchant_hint?: string;
  sms_excerpt: string;
  sender: string;
  occurred_at: string;
  parse_status: ParseStatus;
  balance?: number;
}

export interface SmsMessage {
  _id: string;
  address: string;
  body: string;
  date: number;
}

export interface BankParser {
  id: string;
  matchSender: (sender: string) => boolean;
  parse: (sms: SmsMessage) => ParsedSmsTransaction | null;
}
