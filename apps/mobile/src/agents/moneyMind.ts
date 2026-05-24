import type { ApiClient } from '@/api/generated';
import { invokeAgent } from '@/agents/client';

export interface MoneyMindInsight {
  summary_text: string;
  insights: Array<{
    type: string;
    category: string;
    message: string;
    change_pct?: number;
  }>;
}

export async function fetchInsights(
  api: ApiClient,
  year?: number,
  month?: number
): Promise<MoneyMindInsight | null> {
  try {
    const res = await invokeAgent(api, 'money_mind', {
      year: year ?? new Date().getFullYear(),
      month: month ?? new Date().getMonth() + 1,
    });
    return res.result as unknown as MoneyMindInsight;
  } catch {
    return null;
  }
}
