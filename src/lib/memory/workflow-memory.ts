import type { CryptoInsightWorkflowResult } from "@/src/lib/types/workflows";

const MAX_RESULTS = 25;
const results = new Map<string, CryptoInsightWorkflowResult>();

export const workflowMemory = {
  record(result: CryptoInsightWorkflowResult) {
    results.set(result.id, result);

    const overflow = results.size - MAX_RESULTS;
    if (overflow > 0) {
      Array.from(results.keys())
        .slice(0, overflow)
        .forEach((id) => results.delete(id));
    }

    return result;
  },

  list() {
    return Array.from(results.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  },
};
