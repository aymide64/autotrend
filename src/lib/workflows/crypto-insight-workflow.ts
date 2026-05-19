import { analyzeAceSentiment } from "@/src/lib/ace/client";
import { generateAceFluxImage } from "@/src/lib/ace/flux-image";
import { generateWithAceOpenAi } from "@/src/lib/ace/openai-generation";
import { searchAceWeb } from "@/src/lib/ace/search";
import { extractAceWebContent } from "@/src/lib/ace/web-extract";
import { logger } from "@/src/lib/logging/logger";
import { workflowMemory } from "@/src/lib/memory/workflow-memory";
import { settleX402Payment } from "@/src/lib/payments/x402";
import { persistWorkflowResult } from "@/src/lib/supabase/server";
import type {
  CryptoInsightWorkflowInput,
  CryptoInsightWorkflowResult,
} from "@/src/lib/types/workflows";

function log(result: CryptoInsightWorkflowResult, message: string) {
  result.logs.push(`${new Date().toISOString()} ${message}`);
  logger.info(message, {
    module: "crypto-insight-workflow",
    correlationId: result.id,
  });
}

async function persistSafely(result: CryptoInsightWorkflowResult) {
  workflowMemory.record(result);
  const persistence = await persistWorkflowResult(result);

  logger.info("crypto insight workflow persisted", {
    module: "crypto-insight-workflow",
    correlationId: result.id,
    skipped: persistence.skipped,
  });
}

export async function executeCryptoInsightWorkflow(
  input: CryptoInsightWorkflowInput,
): Promise<CryptoInsightWorkflowResult> {
  const result: CryptoInsightWorkflowResult = {
    id: input.correlationId ?? crypto.randomUUID(),
    status: "running",
    source: input.source,
    query: input.query ?? "trending crypto topics Solana DeFi AI agents",
    searchResults: [],
    extractedArticles: [],
    logs: [],
    createdAt: new Date().toISOString(),
  };

  try {
    log(result, "searching trending crypto topics");
    const search = await searchAceWeb({
      query: result.query,
      limit: 5,
      freshness: "day",
    });
    result.searchResults = search.results;

    log(result, "extracting article content");
    const urls = search.results.slice(0, 3).map((item) => item.url);
    result.extractedArticles = await Promise.all(
      urls.map((url) => extractAceWebContent({ url, renderJavascript: true })),
    );

    const corpus = result.extractedArticles
      .map((article) => `Title: ${article.title ?? "Untitled"}\n${article.text}`)
      .join("\n\n---\n\n")
      .slice(0, 12_000);

    log(result, "summarizing extracted market context");
    result.summary = await generateWithAceOpenAi({
      system: "You are AutoTrend AI, an autonomous Solana market intelligence agent.",
      prompt: `Summarize the strongest crypto trend signals and produce a concise action insight.\n\n${corpus}`,
      temperature: 0.25,
      maxTokens: 450,
    });

    log(result, "analyzing sentiment");
    result.sentiment = await analyzeAceSentiment({
      text: `${result.query}\n${result.summary.text}`,
    });

    log(result, "generating visual insight image");
    result.image = await generateAceFluxImage({
      prompt: `Professional dashboard visual for this crypto insight: ${result.summary.text}`,
      aspectRatio: "16:9",
      outputFormat: "url",
    });

    log(result, "executing x402 payment settlement");
    result.payment = await settleX402Payment({
      resource: "crypto-insight-workflow",
      paymentHeader: input.paymentHeader,
      payerAddress: input.walletAddress,
      metadata: {
        workflowId: result.id,
        query: result.query,
        source: result.source,
        dryRun: input.dryRun ?? true,
      },
    });

    result.status = result.payment.ok ? "completed" : "waiting_for_payment";
    result.completedAt = new Date().toISOString();

    await persistSafely(result);
    return result;
  } catch (error) {
    result.status = "failed";
    result.completedAt = new Date().toISOString();
    result.logs.push(error instanceof Error ? error.message : "Unknown workflow error");

    logger.error("crypto insight workflow failed", {
      module: "crypto-insight-workflow",
      correlationId: result.id,
      error: error instanceof Error ? error.message : error,
    });

    await persistSafely(result);
    return result;
  }
}
