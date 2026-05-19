import type { AgentRun } from "@/src/lib/types/agent";

const MAX_RUNS = 25;
const runs = new Map<string, AgentRun>();

export const runMemory = {
  record(run: AgentRun) {
    runs.set(run.id, run);

    const overflow = runs.size - MAX_RUNS;
    if (overflow > 0) {
      Array.from(runs.keys())
        .slice(0, overflow)
        .forEach((id) => runs.delete(id));
    }

    return run;
  },

  list() {
    return Array.from(runs.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  },

  get(id: string) {
    return runs.get(id) ?? null;
  },
};
