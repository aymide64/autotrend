import { env } from "@/src/lib/config/env";
import { aceRequestWithRetry, createAceHttpClient, hasAceApiKey } from "@/src/lib/ace/http";
import type { AceWebExtractRequest, AceWebExtractResponse } from "@/src/lib/ace/types";

const http = createAceHttpClient();

export async function extractAceWebContent(
  request: AceWebExtractRequest,
): Promise<AceWebExtractResponse> {
  if (!hasAceApiKey()) {
    return {
      id: crypto.randomUUID(),
      url: request.url,
      title: "Mock crypto market article",
      text: "Solana builders are seeing renewed interest across DeFi, consumer apps, and infrastructure. The signal is positive but should be checked against payment, liquidity, and execution risk before autonomous action.",
    };
  }

  return aceRequestWithRetry(async () => {
    const response = await http.post<AceWebExtractResponse>(env.aceWebExtractPath, request);
    return response.data;
  });
}
