import { runAgent } from "@/src/lib/agent/orchestrator";
import { logger } from "@/src/lib/logging/logger";
import { runMemory } from "@/src/lib/memory/run-memory";
import type { AgentGoal } from "@/src/lib/types/agent";

export interface AutonomousTrendWorkflowInput {
  prompt?: string;
  walletAddress?: string;
  paymentHeader?: string | null;
  dryRun?: boolean;
  source: "api" | "scheduler" | "script";
  correlationId?: string;
}

export async function executeAutonomousTrendWorkflow(
  input: AutonomousTrendWorkflowInput,
) {
  const correlationId = input.correlationId ?? crypto.randomUUID();
  const goal: AgentGoal = {
    id: crypto.randomUUID(),
    prompt: input.prompt ?? "Find emerging Solana ecosystem demand signals",
    market: "solana",
    priority: "normal",
  };

  logger.info("workflow execution requested", {
    module: "workflow",
    correlationId,
    source: input.source,
  });

  const run = await runAgent(
    goal,
    {
      correlationId,
      dryRun: input.dryRun ?? true,
      walletAddress: input.walletAddress,
      source: input.source === "script" ? "api" : input.source,
    },
    input.paymentHeader,
  );

  runMemory.record(run);

  logger.info("workflow execution stored in memory", {
    module: "workflow",
    correlationId,
    runId: run.id,
    status: run.status,
  });

  return run;
}
