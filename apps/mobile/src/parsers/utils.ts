import type { SmsMessage } from './types';

export function hashExternalId(
  sender: string,
  dateMs: number,
  amount: number,
  body: string
): string {
  const snippet = body.slice(0, 80).replace(/\s+/g, ' ').trim();
  return `${sender}|${dateMs}|${amount}|${snippet}`.toLowerCase();
}

export function extractAmount(text: string): number | null {
  const patterns = [
    /(?:rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/i,
    /([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr)/i,
    /debited\s+(?:by\s+)?(?:rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /credited\s+(?:by\s+)?(?:rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return parseFloat(m[1].replace(/,/g, ''));
  }
  return null;
}

export function detectTransactionType(text: string): 'debit' | 'credit' | 'unknown' {
  const lower = text.toLowerCase();
  if (/debited|spent|paid|purchase|withdrawn|dr\b/.test(lower)) return 'debit';
  if (/credited|received|refund|cr\b/.test(lower)) return 'credit';
  return 'unknown';
}

export function extractMerchant(text: string): string | undefined {
  const patterns = [
    /(?:at|to|from|for)\s+([A-Za-z0-9\s\.\-*]{2,50}?)(?:\s+on|\s+ref|\s+upi|\.|$)/i,
    /trf\s+to\s+([A-Za-z0-9\s\.\-]{2,40})/i,
    /VPA[:\s]+([a-z0-9@\.\-]+)/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[1].trim();
  }
  return undefined;
}

export function extractBalance(text: string): number | undefined {
  const m = text.match(/(?:bal|balance|avl\s*bal)[:\s]*(?:rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (m) return parseFloat(m[1].replace(/,/g, ''));
  return undefined;
}

export function toIsoDate(ms: number): string {
  return new Date(ms).toISOString();
}

export function matchesBankSender(address: string, allowed: string[]): boolean {
  const upper = address.toUpperCase();
  return allowed.some((s) => upper.includes(s.toUpperCase()));
}

export function baseParse(
  sms: SmsMessage,
  bankId: string
): import('./types').ParsedSmsTransaction | null {
  const amount = extractAmount(sms.body);
  if (amount === null || amount <= 0) return null;

  const transaction_type = detectTransactionType(sms.body);
  const merchant_hint = extractMerchant(sms.body);
  const balance = extractBalance(sms.body);
  const parse_status =
    transaction_type !== 'unknown' && amount > 0 ? 'success' : 'partial';

  return {
    external_id: hashExternalId(sms.address, sms.date, amount, sms.body),
    amount,
    currency: 'INR',
    transaction_type,
    merchant_hint,
    sms_excerpt: sms.body.slice(0, 500),
    sender: sms.address,
    occurred_at: toIsoDate(sms.date),
    parse_status,
    balance,
  };
}
