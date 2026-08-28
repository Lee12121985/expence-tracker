import type { ApiClient } from '@/api/generated';
import type { SyncTransactionItem } from '@/api/generated';
import { upsertLocalTransaction, markSynced } from '@/db/transactions';
import { parseSms } from '@/parsers';
import { filterBankSms, getSmsProvider } from '@/sms';
import { setLastSyncAt } from '@/storage/settings';

export interface ImportProgress {
  phase: 'reading' | 'parsing' | 'syncing' | 'done' | 'error';
  totalSms: number;
  parsed: number;
  synced: number;
  errors: string[];
}

export async function importSmsRange(
  from: Date,
  to: Date,
  bankSenders: string[],
  api: ApiClient | null,
  onProgress?: (p: ImportProgress) => void,
  fallbackCurrency = 'USD'
): Promise<ImportProgress> {
  const progress: ImportProgress = {
    phase: 'reading',
    totalSms: 0,
    parsed: 0,
    synced: 0,
    errors: [],
  };
  const report = () => onProgress?.({ ...progress });

  try {
    const provider = getSmsProvider();
    if (!provider) {
      throw new Error('SMS not supported on this platform');
    }

    const granted = await provider.requestPermission();
    if (!granted) {
      throw new Error('SMS permission denied');
    }

    const fromMs = new Date(from).setHours(0, 0, 0, 0);
    const toMs = new Date(to).setHours(23, 59, 59, 999);
    const messages = await provider.readInRange(fromMs, toMs);
    const bankMessages = filterBankSms(messages, bankSenders);
    progress.totalSms = bankMessages.length;
    progress.phase = 'parsing';
    report();

    const parsedItems: SyncTransactionItem[] = [];
    const seen = new Set<string>();

    for (const sms of bankMessages) {
      const parsed = parseSms(sms, fallbackCurrency);
      if (!parsed) continue;
      if (seen.has(parsed.external_id)) continue;
      seen.add(parsed.external_id);

      await upsertLocalTransaction({
        external_id: parsed.external_id,
        amount: parsed.amount,
        currency: parsed.currency,
        transaction_type: parsed.transaction_type,
        merchant_hint: parsed.merchant_hint,
        sms_excerpt: parsed.sms_excerpt,
        sender: parsed.sender,
        occurred_at: parsed.occurred_at,
        parse_status: parsed.parse_status,
        balance: parsed.balance,
      });

      parsedItems.push({
        external_id: parsed.external_id,
        amount: parsed.amount,
        currency: parsed.currency,
        transaction_type: parsed.transaction_type,
        merchant_hint: parsed.merchant_hint,
        sms_excerpt: parsed.sms_excerpt,
        sender: parsed.sender,
        occurred_at: parsed.occurred_at,
        parse_status: parsed.parse_status,
        balance: parsed.balance,
      });
      progress.parsed = parsedItems.length;
      report();
    }

    if (api && parsedItems.length > 0) {
      progress.phase = 'syncing';
      report();
      const batchSize = 50;
      for (let i = 0; i < parsedItems.length; i += batchSize) {
        const batch = parsedItems.slice(i, i + batchSize);
        await api.syncTransactions({ transactions: batch });
        progress.synced += batch.length;
        await markSynced(batch.map((b) => b.external_id));
        report();
      }
    }

    await setLastSyncAt(Date.now());
    progress.phase = 'done';
    report();
    return progress;
  } catch (e) {
    progress.phase = 'error';
    progress.errors.push(e instanceof Error ? e.message : String(e));
    report();
    return progress;
  }
}
