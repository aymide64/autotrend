import { aceDataCloud } from "@/src/lib/ace/client";
import { logger } from "@/src/lib/logging/logger";
import { settleX402Payment } from "@/src/lib/payments/x402";
import { discoverSapCapabilities } from "@/src/lib/sap/discovery";
import { persistAgentRun } from "@/src/lib/supabase/server";
import type { AgentContext, AgentGoal, AgentRun, AgentStep } from "@/src/lib/types/agent";
import type { ToolDefinition } from "@/src/lib/types/tools";

interface SelectedAiService {
  id: "ace-data-cloud";
  name: "Ace Data Cloud";
  reason: string;
}

interface TrendAnalysisResult {
  service: SelectedAiService;
  topAsset: string;
  confidence: number;
  summary: string;
  sentiment: {
    label: string;
    score: number;
    confidence: number;
  };
  signals: unknown[];
}

function step(id: string, name: string): AgentStep {
  return { id, name, status: "queued" };
}

function startStep(run: AgentRun, id: string) {
  run.steps = run.steps.map((item) =>
    item.id === id ? { ...item, status: "running", error: undefined } : item,
  );
}

function completeStep(run: AgentRun, id: string, output?: unknown) {
  run.steps = run.steps.map((item) =>
    item.id === id ? { ...item, status: "completed", output } : item,
  );
}

function failOpenStep(run: AgentRun, id: string, error: unknown) {
  run.steps = run.steps.map((item) =>
    item.id === id
      ? { ...item, status: "failed", error: error instanceof Error ? error.message : "Unknown error" }
      : item,
  );
}

function selectAiService(tools: ToolDefinition[]): SelectedAiService {
  const hasPaidSapContext = tools.some((tool) => tool.provider === "sap" && tool.requiresPayment);

  return {
    id: "ace-data-cloud",
    name: "Ace Data Cloud",
    reason: hasPaidSapContext
      ? "Ace Data Cloud is selected for trend intelligence while SAP tools provide paid enterprise context."
      : "Ace Data Cloud is selected as the default low-latency AI service for trend intelligence.",
  };
}

async function executeTrendAnalysis(
  goal: AgentGoal,
  service: SelectedAiService,
): Promise<TrendAnalysisResult> {
  const signals = await aceDataCloud.fetchTrendSignals(goal.prompt);
  const topSignal = signals[0];
  const summary = await aceDataCloud.generateText({
    prompt: `Summarize this trend opportunity for an autonomous Solana agent: ${goal.prompt}`,
    temperature: 0.3,
    maxTokens: 220,
    metadata: { goalId: goal.id },
  });
  const sentiment = await aceDataCloud.analyzeSentiment({
    text: `${goal.prompt}\n${topSignal?.summary ?? ""}`,
    metadata: { goalId: goal.id },
  });

  return {
    service,
    topAsset: topSignal?.asset ?? "SOL",
    confidence: topSignal?.score ?? 0,
    summary: summary.text,
    sentiment: {
      label: sentiment.label,
      score: sentiment.score,
      confidence: sentiment.confidence,
    },
    signals,
  };
}

async function persistRunSafely(run: AgentRun, correlationId: string) {
  const result = await persistAgentRun(run);

  logger.info("agent run persistence completed", {
    module: "agent",
    correlationId,
    runId: run.id,
    skipped: result.skipped,
  });

  return result;
}

export async function runAgent(
  goal: AgentGoal,
  context: AgentContext,
  paymentHeader?: string | null,
) {
  const run: AgentRun = {
    id: crypto.randomUUID(),
    goal,
    status: "running",
    createdAt: new Date().toISOString(),
    steps: [
      step("trigger", "Trigger autonomous workflow"),
      step("discover-tools", "Discover SAP tools and agents"),
      step("select-ai-service", "Select AI service"),
      step("trend-analysis", "Execute trend analysis"),
      step("x402-payment", "Trigger x402 payment settlement"),
      step("store-results", "Store execution results in Supabase"),
    ],
  };

  logger.info("autonomous workflow started", {
    module: "agent",
    correlationId: context.correlationId,
    runId: run.id,
    source: context.source ?? "api",
  });

  try {
    startStep(run, "trigger");
    completeStep(run, "trigger", {
      source: context.source ?? "api",
      cadence: context.source === "scheduler" ? "*/30 * * * *" : "manual",
      dryRun: context.dryRun,
    });

    logger.info("discovering SAP capabilities", {
      module: "agent",
      correlationId: context.correlationId,
      runId: run.id,
    });
    startStep(run, "discover-tools");
    const sapDiscovery = await discoverSapCapabilities();
    completeStep(run, "discover-tools", sapDiscovery);

    startStep(run, "select-ai-service");
    const aiService = selectAiService(sapDiscovery.tools);
    completeStep(run, "select-ai-service", aiService);

    logger.info("executing trend analysis", {
      module: "agent",
      correlationId: context.correlationId,
      runId: run.id,
      service: aiService.id,
    });
    startStep(run, "trend-analysis");
    const analysis = await executeTrendAnalysis(goal, aiService);
    completeStep(run, "trend-analysis", analysis);

    startStep(run, "x402-payment");
    const paidTool = sapDiscovery.tools.find((tool) => tool.requiresPayment);
    const settlement = await settleX402Payment({
      resource: paidTool?.id ?? "agent-run",
      paymentHeader,
      payerAddress: context.walletAddress,
      metadata: {
        runId: run.id,
        goalId: goal.id,
        source: context.source ?? "api",
      },
    });

    completeStep(run, "x402-payment", settlement);

    if (!settlement.ok) {
      run.status = settlement.statusCode === 402 ? "waiting_for_payment" : "failed";
      run.completedAt = new Date().toISOString();
      startStep(run, "store-results");
      await persistRunSafely(run, context.correlationId);
      completeStep(run, "store-results", { persisted: true });
      await persistRunSafely(run, context.correlationId);
      return run;
    }

    run.status = "completed";
    run.completedAt = new Date().toISOString();

    startStep(run, "store-results");
    await persistRunSafely(run, context.correlationId);
    completeStep(run, "store-results", { persisted: true });
    await persistRunSafely(run, context.correlationId);

    logger.info("autonomous workflow completed", {
      module: "agent",
      correlationId: context.correlationId,
      runId: run.id,
      asset: analysis.topAsset,
      confidence: analysis.confidence,
      paymentStatus: settlement.receipt.status,
    });

    return run;
  } catch (error) {
    run.status = "failed";
    run.completedAt = new Date().toISOString();
    const activeStep = run.steps.find((item) => item.status === "running" || item.status === "queued");

    if (activeStep) {
      failOpenStep(run, activeStep.id, error);
    }

    logger.error("autonomous workflow failed", {
      module: "agent",
      correlationId: context.correlationId,
      runId: run.id,
      error: error instanceof Error ? error.message : error,
    });

    try {
      await persistRunSafely(run, context.correlationId);
    } catch (persistError) {
      logger.error("failed to persist failed agent run", {
        module: "agent",
        correlationId: context.correlationId,
        runId: run.id,
        error: persistError instanceof Error ? persistError.message : persistError,
      });
    }

    return run;
  }
}
