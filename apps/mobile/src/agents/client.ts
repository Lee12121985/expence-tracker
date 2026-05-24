import type { AgentId, AgentInvokeResponse, ApiClient } from '@/api/generated';

export async function invokeAgent(
  api: ApiClient,
  agent: AgentId,
  payload: Record<string, unknown> = {}
): Promise<AgentInvokeResponse> {
  return api.invokeAgent({ agent, payload });
}
