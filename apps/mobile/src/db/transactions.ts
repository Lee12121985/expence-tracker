import type { LocalTransaction } from './schema';
import { getDatabase } from './schema';

export async function upsertLocalTransaction(
  txn: Omit<LocalTransaction, 'id' | 'synced'> & { synced?: number }
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO local_transactions (
      external_id, amount, currency, transaction_type, merchant_hint,
      sms_excerpt, sender, occurred_at, parse_status, balance, synced
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(external_id) DO UPDATE SET
      amount = excluded.amount,
      currency = excluded.currency,
      transaction_type = excluded.transaction_type,
      merchant_hint = excluded.merchant_hint,
      sms_excerpt = excluded.sms_excerpt,
      sender = excluded.sender,
      occurred_at = excluded.occurred_at,
      parse_status = excluded.parse_status,
      balance = excluded.balance`,
    [
      txn.external_id,
      txn.amount,
      txn.currency,
      txn.transaction_type,
      txn.merchant_hint ?? null,
      txn.sms_excerpt ?? null,
      txn.sender ?? null,
      txn.occurred_at,
      txn.parse_status,
      txn.balance ?? null,
      txn.synced ?? 0,
    ]
  );
}

export async function getUnsyncedTransactions(): Promise<LocalTransaction[]> {
  const db = await getDatabase();
  return db.getAllAsync<LocalTransaction>(
    'SELECT * FROM local_transactions WHERE synced = 0 ORDER BY occurred_at DESC'
  );
}

export async function markSynced(externalIds: string[]): Promise<void> {
  if (!externalIds.length) return;
  const db = await getDatabase();
  const placeholders = externalIds.map(() => '?').join(',');
  await db.runAsync(
    `UPDATE local_transactions SET synced = 1 WHERE external_id IN (${placeholders})`,
    externalIds
  );
}

export async function countLocalTransactions(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ c: number }>(
    'SELECT COUNT(*) as c FROM local_transactions'
  );
  return row?.c ?? 0;
}
