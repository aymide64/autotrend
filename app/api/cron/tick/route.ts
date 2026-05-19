import { NextRequest, NextResponse } from "next/server";
import { env } from "@/src/lib/config/env";
import { AUTONOMOUS_WORKFLOW_CRON } from "@/src/lib/scheduler/cron";
import { runTrendScanJob } from "@/src/lib/scheduler/jobs";

export async function GET() {
  return NextResponse.json({
    workflow: "autonomous-trend-scan",
    expression: AUTONOMOUS_WORKFLOW_CRON,
    cadence: "every 30 minutes",
    trigger: "POST /api/cron/tick with x-cron-secret",
  });
}

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-cron-secret");

  if (secret !== env.cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const run = await runTrendScanJob();
  return NextResponse.json({
    ok: true,
    workflow: "autonomous-trend-scan",
    expression: AUTONOMOUS_WORKFLOW_CRON,
    run,
  });
}
