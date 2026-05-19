import cron from "node-cron";
import { runTrendScanJob } from "@/src/lib/scheduler/jobs";
import { logger } from "@/src/lib/logging/logger";

export const AUTONOMOUS_WORKFLOW_CRON = "*/30 * * * *";

let started = false;

export function startScheduler() {
  if (started) {
    return {
      started: false,
      reason: "already_started",
      expression: AUTONOMOUS_WORKFLOW_CRON,
    };
  }

  cron.schedule(AUTONOMOUS_WORKFLOW_CRON, () => {
    void runTrendScanJob();
  });

  started = true;
  logger.info("autonomous workflow scheduler started", {
    module: "scheduler",
    expression: AUTONOMOUS_WORKFLOW_CRON,
  });

  return {
    started: true,
    expression: AUTONOMOUS_WORKFLOW_CRON,
  };
}
