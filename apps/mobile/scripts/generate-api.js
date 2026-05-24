/**
 * Lightweight OpenAPI client generator for this project.
 * Run: npm run generate:api
 */
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'src', 'api', 'generated');
fs.mkdirSync(outDir, { recursive: true });

const types = `// Auto-generated from openapi/openapi.yaml — do not edit manually

export type ParseStatus = 'success' | 'partial' | 'failed' | 'manual';
export type TransactionType = 'debit' | 'credit' | 'unknown';
export type Classification =
  | 'expense'
  | 'salary'
  | 'transfer'
  | 'refund'
  | 'emi'
  | 'investment';

export type AgentId =
  | 'expense_brain'
  | 'speak_track'
  | 'budget_predictor'
  | 'reminder_bot'
  | 'receipt_vision'
  | 'money_mind'
  | 'spend_guard'
  | 'sync_master';

export interface SyncTransactionItem {
  external_id: string;
  amount: number;
  currency?: string;
  transaction_type: TransactionType;
  merchant_hint?: string;
  sms_excerpt?: string;
  sender?: string;
  occurred_at: string;
  parse_status: ParseStatus;
  balance?: number;
}

export interface SyncRequest {
  transactions: SyncTransactionItem[];
}

export interface SyncResponse {
  created: number;
  updated: number;
  categorized: number;
}

export interface Transaction {
  id: string;
  external_id: string;
  amount: number;
  currency: string;
  transaction_type: TransactionType;
  merchant_hint?: string;
  normalized_merchant?: string;
  sms_excerpt?: string;
  sender?: string;
  occurred_at: string;
  parse_status: ParseStatus;
  classification?: Classification;
  category?: string;
  subcategory?: string;
  confidence?: number;
  is_expense: boolean;
  needs_review: boolean;
  user_category_override?: string;
  balance?: number;
  created_at: string;
  updated_at?: string;
}

export interface TransactionListResponse {
  items: Transaction[];
  total: number;
}

export interface TransactionPatch {
  category?: string;
  subcategory?: string;
  classification?: Classification;
  is_expense?: boolean;
  user_category_override?: string;
}

export interface ManualTransactionRequest {
  title: string;
  amount: number;
  category?: string;
  classification?: Classification;
  note?: string;
  occurred_at?: string;
  currency?: string;
}

export interface RecategorizeRequest {
  transaction_ids: string[];
}

export interface RecategorizeResponse {
  updated: number;
  items?: Transaction[];
}

export interface CategorySummary {
  category: string;
  total: number;
  count: number;
}

export interface SummaryResponse {
  from: string;
  to: string;
  total_expenses: number;
  total_income?: number;
  net_balance?: number;
  expense_change_pct?: number | null;
  transaction_count: number;
  by_category: CategorySummary[];
}

export interface TimeseriesPoint {
  period: string;
  total: number;
  count?: number;
}

export interface TimeseriesResponse {
  from: string;
  to: string;
  granularity: 'day' | 'week';
  points: TimeseriesPoint[];
}

export interface MerchantSummary {
  merchant: string;
  total: number;
  count: number;
}

export interface MonthlyReportResponse {
  year: number;
  month: number;
  total_expenses: number;
  total_income: number;
  net_balance: number;
  by_category: CategorySummary[];
  top_merchants: MerchantSummary[];
}

export interface AgentInvokeRequest {
  agent: AgentId;
  payload?: Record<string, unknown>;
}

export interface AgentInvokeResponse {
  agent: AgentId;
  result: Record<string, unknown>;
}

export interface Reminder {
  id: string;
  title: string;
  amount?: number;
  due_at: string;
  recurrence?: string;
  category?: string;
  enabled: boolean;
}

export interface ReminderCreate {
  title: string;
  amount?: number;
  due_at: string;
  recurrence?: string;
  category?: string;
  enabled?: boolean;
}

export interface ReminderListResponse {
  items: Reminder[];
}

export interface HealthResponse {
  status: string;
}
`;

const client = `// Auto-generated API client
import type {
  AgentInvokeRequest,
  AgentInvokeResponse,
  HealthResponse,
  ManualTransactionRequest,
  MonthlyReportResponse,
  RecategorizeRequest,
  RecategorizeResponse,
  Reminder,
  ReminderCreate,
  ReminderListResponse,
  SummaryResponse,
  SyncRequest,
  SyncResponse,
  TimeseriesResponse,
  Transaction,
  TransactionListResponse,
  TransactionPatch,
} from './types';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiClientOptions {
  baseUrl: string;
  userId: string;
}

async function request<T>(
  baseUrl: string,
  userId: string,
  path: string,
  init?: RequestInit
): Promise<T> {
  const url = \`\${baseUrl.replace(/\\/$/, '')}\${path}\`;
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      body = await res.text();
    }
    throw new ApiError(\`API \${res.status}\`, res.status, body);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function createApiClient({ baseUrl, userId }: ApiClientOptions) {
  return {
    healthCheck: () =>
      request<HealthResponse>(baseUrl, userId, '/health', { method: 'GET' }),

    syncTransactions: (body: SyncRequest) =>
      request<SyncResponse>(baseUrl, userId, '/v1/transactions/sync', {
        method: 'POST',
        body: JSON.stringify(body),
      }),

    createManualTransaction: (body: ManualTransactionRequest) =>
      request<Transaction>(baseUrl, userId, '/v1/transactions/manual', {
        method: 'POST',
        body: JSON.stringify(body),
      }),

    listTransactions: (params: {
      from: string;
      to: string;
      category?: string;
      needs_review?: boolean;
      classification?: string;
      limit?: number;
      offset?: number;
    }) => {
      const q = new URLSearchParams({ from: params.from, to: params.to });
      if (params.category) q.set('category', params.category);
      if (params.classification) q.set('classification', params.classification);
      if (params.needs_review !== undefined)
        q.set('needs_review', String(params.needs_review));
      if (params.limit) q.set('limit', String(params.limit));
      if (params.offset) q.set('offset', String(params.offset));
      return request<TransactionListResponse>(
        baseUrl,
        userId,
        \`/v1/transactions?\${q}\`,
        { method: 'GET' }
      );
    },

    getTransaction: (id: string) =>
      request<Transaction>(baseUrl, userId, \`/v1/transactions/\${id}\`, {
        method: 'GET',
      }),

    patchTransaction: (id: string, body: TransactionPatch) =>
      request<Transaction>(baseUrl, userId, \`/v1/transactions/\${id}\`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),

    deleteTransaction: (id: string) =>
      request<void>(baseUrl, userId, \`/v1/transactions/\${id}\`, {
        method: 'DELETE',
      }),

    recategorizeTransactions: (body: RecategorizeRequest) =>
      request<RecategorizeResponse>(
        baseUrl,
        userId,
        '/v1/transactions/recategorize',
        { method: 'POST', body: JSON.stringify(body) }
      ),

    getSummary: (from: string, to: string) =>
      request<SummaryResponse>(
        baseUrl,
        userId,
        \`/v1/summary?from=\${from}&to=\${to}\`,
        { method: 'GET' }
      ),

    getTimeseries: (from: string, to: string, granularity: 'day' | 'week' = 'day') =>
      request<TimeseriesResponse>(
        baseUrl,
        userId,
        \`/v1/summary/timeseries?from=\${from}&to=\${to}&granularity=\${granularity}\`,
        { method: 'GET' }
      ),

    getMonthlyReport: (year: number, month: number) =>
      request<MonthlyReportResponse>(
        baseUrl,
        userId,
        \`/v1/reports/monthly?year=\${year}&month=\${month}\`,
        { method: 'GET' }
      ),

    invokeAgent: (body: AgentInvokeRequest) =>
      request<AgentInvokeResponse>(baseUrl, userId, '/v1/agents/invoke', {
        method: 'POST',
        body: JSON.stringify(body),
      }),

    listReminders: () =>
      request<ReminderListResponse>(baseUrl, userId, '/v1/reminders', {
        method: 'GET',
      }),

    createReminder: (body: ReminderCreate) =>
      request<Reminder>(baseUrl, userId, '/v1/reminders', {
        method: 'POST',
        body: JSON.stringify(body),
      }),

    deleteReminder: (id: string) =>
      request<void>(baseUrl, userId, \`/v1/reminders/\${id}\`, {
        method: 'DELETE',
      }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
`;

fs.writeFileSync(path.join(outDir, 'types.ts'), types);
fs.writeFileSync(path.join(outDir, 'client.ts'), client);
fs.writeFileSync(
  path.join(outDir, 'index.ts'),
  "export * from './types';\nexport * from './client';\n"
);
console.log('Generated API client at', outDir);
