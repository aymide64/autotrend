import { NextResponse } from "next/server";
import { getMissingEnv } from "@/src/lib/config/env";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "autotrend-ai-agent",
    missingEnv: getMissingEnv(),
    time: new Date().toISOString(),
  });
}
