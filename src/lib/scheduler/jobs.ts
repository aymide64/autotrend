import { logger } from "@/src/lib/logging/logger";
import { executeAutonomousTrendWorkflow } from "@/src/lib/workflows/autonomous-trend-workflow";

export async function runTrendScanJob() {
  logger.info("scheduled trend scan started", { module: "scheduler" });

  return executeAutonomousTrendWorkflow({
    correlationId: crypto.randomUUID(),
    dryRun: true,
    source: "scheduler",
  });
}
