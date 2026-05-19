export type ToolProvider = "sap" | "ace" | "solana" | "internal";

export interface ToolDefinition {
  id: string;
  provider: ToolProvider;
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  requiresPayment: boolean;
  priceUsd?: number;
}

export interface AgentDefinition {
  id: string;
  provider: ToolProvider;
  name: string;
  description: string;
  capabilities: string[];
  toolIds: string[];
}

export interface ToolInvocation<TInput = Record<string, unknown>> {
  toolId: string;
  input: TInput;
  requestedBy: string;
}

export interface ToolResult<TOutput = unknown> {
  toolId: string;
  ok: boolean;
  output?: TOutput;
  error?: string;
}
