import { NextRequest, NextResponse } from "next/server";
import { createX402PaymentRequest, settleX402Payment } from "@/src/lib/payments/x402";

export async function GET(request: NextRequest) {
  const resource = request.nextUrl.searchParams.get("resource") ?? "agent-run";
  return NextResponse.json(createX402PaymentRequest(resource));
}

export async function POST(request: NextRequest) {
  const { resource = "agent-run", paymentHeader, payerAddress, metadata } = (await request.json()) as {
    resource?: string;
    paymentHeader?: string;
    payerAddress?: string;
    metadata?: Record<string, unknown>;
  };

  const settlement = await settleX402Payment({
    resource,
    paymentHeader,
    payerAddress,
    metadata,
  });

  return NextResponse.json(settlement, {
    status: settlement.statusCode,
  });
}
