import { env } from "@/src/lib/config/env";
import { aceRequestWithRetry, createAceHttpClient, hasAceApiKey } from "@/src/lib/ace/http";
import type { AceFluxImageRequest, AceFluxImageResponse } from "@/src/lib/ace/types";

const http = createAceHttpClient();

export async function generateAceFluxImage(
  request: AceFluxImageRequest,
): Promise<AceFluxImageResponse> {
  if (!hasAceApiKey()) {
    return {
      id: crypto.randomUUID(),
      imageUrl: `https://placehold.co/1200x675?text=${encodeURIComponent("AutoTrend Insight")}`,
      prompt: request.prompt,
    };
  }

  return aceRequestWithRetry(async () => {
    const response = await http.post<AceFluxImageResponse>(env.aceFluxImagePath, request);
    return response.data;
  });
}
