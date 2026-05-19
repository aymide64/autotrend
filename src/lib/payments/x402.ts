import axios, { AxiosError, type AxiosInstance } from "axios";
import { env } from "@/src/lib/config/env";
import { logger } from "@/src/lib/logging/logger";
import type {
  X402PaymentReceipt,
  X402PaymentRequest,
  X402SettlementRequest,
  X402SettlementResult,
} from "@/src/lib/types/payments";
import { withRetry } from "@/src/lib/utils/retry";

interface X402ProviderVerifyResponse {
  id?: string;
  status?: X402PaymentReceipt["status"];
  transactionSignature?: string;
  paidAt?: string;
  failureReason?: string;
}

interface X402ProviderSettleResponse extends X402ProviderVerifyResponse {
  paymentHeader?: string;
}

export class X402PaymentService {
  private readonly http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: env.x402ProviderUrl,
      timeout: 12_000,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });
  }

  createPaymentRequest(resource: string, amount = env.x402PriceUsdc): X402PaymentRequest {
    return {
      resource,
      amount,
      currency: "USDC",
      receiver: env.x402ReceiverAddress || "missing-receiver-address",
      chain: "solana",
      memo: `AutoTrend AI access for ${resource}`,
    };
  }

  async verifyPayment(
    resource: string,
    paymentHeader?: string | null,
  ): Promise<X402PaymentReceipt> {
    const paymentRequest = this.createPaymentRequest(resource);

    if (!paymentHeader) {
      return {
        id: crypto.randomUUID(),
        status: "required",
        resource,
        amount: paymentRequest.amount,
        currency: paymentRequest.currency,
      };
    }

    if (!this.hasProvider()) {
      return this.mockSettledReceipt(resource, paymentRequest, paymentHeader);
    }

    return this.requestWithRetry(async () => {
      const response = await this.http.post<X402ProviderVerifyResponse>("/v1/payments/verify", {
        paymentHeader,
        paymentRequest,
      });

      return this.toReceipt(resource, paymentRequest, response.data);
    });
  }

  async settlePayment(request: X402SettlementRequest): Promise<X402SettlementResult> {
    const paymentRequest = this.createPaymentRequest(request.resource);
    const receipt = await this.verifyPayment(request.resource, request.paymentHeader);

    if (receipt.status === "settled") {
      return {
        ok: true,
        request: paymentRequest,
        receipt,
        statusCode: 200,
      };
    }

    if (!request.paymentHeader) {
      return {
        ok: false,
        request: paymentRequest,
        receipt,
        statusCode: 402,
      };
    }

    if (!this.hasProvider()) {
      return {
        ok: false,
        request: paymentRequest,
        receipt: {
          ...receipt,
          status: "failed",
          failureReason: "x402 provider is not configured",
        },
        statusCode: 502,
      };
    }

    const settledReceipt = await this.requestWithRetry(async () => {
      const response = await this.http.post<X402ProviderSettleResponse>("/v1/payments/settle", {
        paymentHeader: request.paymentHeader,
        paymentRequest,
        payerAddress: request.payerAddress,
        metadata: request.metadata,
      });

      return this.toReceipt(request.resource, paymentRequest, response.data);
    });

    logger.info("x402 settlement completed", {
      module: "payments",
      resource: request.resource,
      status: settledReceipt.status,
      transactionSignature: settledReceipt.transactionSignature,
    });

    return {
      ok: settledReceipt.status === "settled",
      request: paymentRequest,
      receipt: settledReceipt,
      statusCode: settledReceipt.status === "settled" ? 200 : 402,
    };
  }

  private hasProvider() {
    return Boolean(env.x402ProviderUrl && !env.x402ProviderUrl.includes("example.com"));
  }

  private mockSettledReceipt(
    resource: string,
    paymentRequest: X402PaymentRequest,
    paymentHeader: string,
  ): X402PaymentReceipt {
    return {
      id: crypto.randomUUID(),
      status: "settled",
      resource,
      amount: paymentRequest.amount,
      currency: paymentRequest.currency,
      transactionSignature: paymentHeader.replace("x402:", ""),
      paidAt: new Date().toISOString(),
    };
  }

  private toReceipt(
    resource: string,
    paymentRequest: X402PaymentRequest,
    response: X402ProviderVerifyResponse,
  ): X402PaymentReceipt {
    return {
      id: response.id ?? crypto.randomUUID(),
      status: response.status ?? "pending",
      resource,
      amount: paymentRequest.amount,
      currency: paymentRequest.currency,
      transactionSignature: response.transactionSignature,
      paidAt: response.paidAt,
      failureReason: response.failureReason,
    };
  }

  private async requestWithRetry<T>(operation: () => Promise<T>) {
    return withRetry(operation, {
      retries: 3,
      baseDelayMs: 500,
      shouldRetry: (error) => {
        if (!axios.isAxiosError(error)) {
          return true;
        }

        return this.isRetryableHttpError(error);
      },
    });
  }

  private isRetryableHttpError(error: AxiosError) {
    const status = error.response?.status;
    return !status || status === 408 || status === 429 || status >= 500;
  }
}

export const x402PaymentService = new X402PaymentService();

export function createX402PaymentRequest(resource: string): X402PaymentRequest {
  return x402PaymentService.createPaymentRequest(resource);
}

export async function verifyX402Payment(
  resource: string,
  paymentHeader?: string | null,
): Promise<X402PaymentReceipt> {
  return x402PaymentService.verifyPayment(resource, paymentHeader);
}

export async function settleX402Payment(
  request: X402SettlementRequest,
): Promise<X402SettlementResult> {
  return x402PaymentService.settlePayment(request);
}
