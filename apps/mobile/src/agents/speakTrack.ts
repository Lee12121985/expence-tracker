import type { ApiClient } from '@/api/generated';
import { invokeAgent } from '@/agents/client';

export interface SpeakTrackResult {
  title: string;
  amount: number;
  category: string;
  classification: string;
  transaction_type: string;
  occurred_at: string;
}

export async function parseExpenseText(
  api: ApiClient,
  text: string
): Promise<SpeakTrackResult | null> {
  try {
    const res = await invokeAgent(api, 'speak_track', { text });
    return res.result as unknown as SpeakTrackResult;
  } catch {
    return null;
  }
}
