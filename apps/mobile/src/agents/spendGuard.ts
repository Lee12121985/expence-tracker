import type { ApiClient } from '@/api/generated';
import { invokeAgent } from '@/agents/client';

export interface AnomalyInfo {
  transaction_id: string;
  merchant?: string;
  amount: number;
  reason?: string;
}

export async function fetchAnomalies(
  api: ApiClient
): Promise<AnomalyInfo[]> {
  try {
    const res = await invokeAgent(api, 'spend_guard', {});
    const anomalies = (res.result.anomalies as AnomalyInfo[]) ?? [];
    return anomalies;
  } catch {
    return [];
  }
}

export function isAnomaly(
  anomalies: AnomalyInfo[],
  transactionId: string
): boolean {
  return anomalies.some((a) => a.transaction_id === transactionId);
}
