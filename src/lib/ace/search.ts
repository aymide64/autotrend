import { env } from "@/src/lib/config/env";
import { aceRequestWithRetry, createAceHttpClient, hasAceApiKey } from "@/src/lib/ace/http";
import type { AceSearchRequest, AceSearchResponse } from "@/src/lib/ace/types";

const http = createAceHttpClient();

export async function searchAceWeb(request: AceSearchRequest): Promise<AceSearchResponse> {
  if (!hasAceApiKey()) {
    return {
      id: crypto.randomUUID(),
      query: request.query,
      results: [
        {
          title: "Solana ecosystem activity accelerates",
          url: "https://example.com/solana-trends",
          snippet: "Mock search result for local testing. Add ACE_API_KEY for live search.",
          source: "mock",
          publishedAt: new Date().toISOString(),
        },
      ],
    };
  }

  return aceRequestWithRetry(async () => {
    const response = await http.post<AceSearchResponse>(env.aceSearchPath, request);
    return response.data;
  });
}
