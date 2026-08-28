import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('expense_tracker.db');
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS local_transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        external_id TEXT NOT NULL UNIQUE,
        amount REAL NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        transaction_type TEXT NOT NULL,
        merchant_hint TEXT,
        sms_excerpt TEXT,
        sender TEXT,
        occurred_at TEXT NOT NULL,
        parse_status TEXT NOT NULL,
        balance REAL,
        synced INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_local_occurred ON local_transactions(occurred_at);
      CREATE INDEX IF NOT EXISTS idx_local_synced ON local_transactions(synced);
    `);
  }
  return db;
}

export interface LocalTransaction {
  id?: number;
  external_id: string;
  amount: number;
  currency: string;
  transaction_type: string;
  merchant_hint?: string;
  sms_excerpt?: string;
  sender?: string;
  occurred_at: string;
  parse_status: string;
  balance?: number;
  synced: number;
}
