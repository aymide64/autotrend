import { NextRequest, NextResponse } from "next/server";
import { executeAutonomousTrendWorkflow } from "@/src/lib/workflows/autonomous-trend-workflow";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    prompt?: string;
    query?: string;
    walletAddress?: string;
    dryRun?: boolean;
  };

  const run = await executeAutonomousTrendWorkflow({
    prompt: body.prompt ?? body.query ?? "Find the strongest Solana trend",
    walletAddress: body.walletAddress,
    dryRun: body.dryRun ?? true,
    correlationId: request.headers.get("x-correlation-id") ?? crypto.randomUUID(),
    paymentHeader: request.headers.get("x-payment"),
    source: "api",
  });

  return NextResponse.json(run, {
    status: run.status === "waiting_for_payment" ? 402 : 200,
  });
}
