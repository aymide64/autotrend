import type {
  AceFluxImageResponse,
  AceOpenAiGenerationResponse,
  AceSearchResult,
  AceSentimentResponse,
  AceWebExtractResponse,
} from "@/src/lib/ace/types";
import type { X402SettlementResult } from "@/src/lib/types/payments";

export type WorkflowSource = "api" | "scheduler" | "script";
export type WorkflowStatus = "running" | "waiting_for_payment" | "completed" | "failed";

export interface CryptoInsightWorkflowInput {
  query?: string;
  walletAddress?: string;
  paymentHeader?: string | null;
  dryRun?: boolean;
  source: WorkflowSource;
  correlationId?: string;
}

export interface CryptoInsightWorkflowResult {
  id: string;
  status: WorkflowStatus;
  source: WorkflowSource;
  query: string;
  searchResults: AceSearchResult[];
  extractedArticles: AceWebExtractResponse[];
  summary?: AceOpenAiGenerationResponse;
  sentiment?: AceSentimentResponse;
  image?: AceFluxImageResponse;
  payment?: X402SettlementResult;
  logs: string[];
  createdAt: string;
  completedAt?: string;
}
