export type AgentStatus = "idle" | "running" | "waiting_for_payment" | "completed" | "failed";

export interface AgentGoal {
  id: string;
  prompt: string;
  market: "solana" | "sap" | "cross_chain";
  priority: "low" | "normal" | "high";
}

export interface AgentContext {
  walletAddress?: string;
  correlationId: string;
  dryRun: boolean;
  source?: "api" | "scheduler";
}

export interface AgentStep {
  id: string;
  name: string;
  status: "queued" | "running" | "completed" | "failed";
  output?: unknown;
  error?: string;
}

export interface AgentRun {
  id: string;
  goal: AgentGoal;
  status: AgentStatus;
  steps: AgentStep[];
  createdAt: string;
  completedAt?: string;
}
