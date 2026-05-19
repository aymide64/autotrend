import { createClient } from "@supabase/supabase-js";
import { env } from "@/src/lib/config/env";
import type { AgentRun } from "@/src/lib/types/agent";
import type { CryptoInsightWorkflowResult } from "@/src/lib/types/workflows";

export function getSupabaseAdmin() {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    return null;
  }

  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false },
  });
}

export async function persistAgentRun(run: AgentRun) {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return { skipped: true };
  }

  const { error } = await supabase.from("agent_runs").upsert({
    id: run.id,
    goal: run.goal,
    status: run.status,
    steps: run.steps,
    created_at: run.createdAt,
    completed_at: run.completedAt,
  });

  if (error) {
    throw error;
  }

  return { skipped: false };
}

export async function persistWorkflowResult(result: CryptoInsightWorkflowResult) {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return { skipped: true };
  }

  const { error } = await supabase.from("workflow_results").upsert({
    id: result.id,
    status: result.status,
    source: result.source,
    query: result.query,
    payload: result,
    created_at: result.createdAt,
    completed_at: result.completedAt,
  });

  if (error) {
    throw error;
  }

  return { skipped: false };
}
