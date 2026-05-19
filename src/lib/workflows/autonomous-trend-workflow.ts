import { executeCryptoInsightWorkflow } from "@/src/lib/workflows/crypto-insight-workflow";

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
  return executeCryptoInsightWorkflow({
    query: input.prompt,
    walletAddress: input.walletAddress,
    paymentHeader: input.paymentHeader,
    dryRun: input.dryRun,
    source: input.source,
    correlationId: input.correlationId,
  });
}
