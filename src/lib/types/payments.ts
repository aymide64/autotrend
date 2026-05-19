export type X402PaymentStatus = "required" | "pending" | "settled" | "failed";

export interface X402PaymentRequest {
  resource: string;
  amount: string;
  currency: "USDC";
  receiver: string;
  chain: "solana";
  memo?: string;
}

export interface X402PaymentReceipt {
  id: string;
  status: X402PaymentStatus;
  resource?: string;
  amount?: string;
  currency?: "USDC";
  transactionSignature?: string;
  paidAt?: string;
  failureReason?: string;
}

export interface X402SettlementRequest {
  resource: string;
  paymentHeader?: string | null;
  payerAddress?: string;
  metadata?: Record<string, unknown>;
}

export interface X402SettlementResult {
  ok: boolean;
  request: X402PaymentRequest;
  receipt: X402PaymentReceipt;
  statusCode: 200 | 402 | 502;
}
