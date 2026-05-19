import { env } from "@/src/lib/config/env";
import { aceRequestWithRetry, createAceHttpClient, hasAceApiKey } from "@/src/lib/ace/http";
import type {
  AceOpenAiGenerationRequest,
  AceOpenAiGenerationResponse,
} from "@/src/lib/ace/types";

const http = createAceHttpClient();

export async function generateWithAceOpenAi(
  request: AceOpenAiGenerationRequest,
): Promise<AceOpenAiGenerationResponse> {
  if (!hasAceApiKey()) {
    return {
      id: crypto.randomUUID(),
      text: `Mock OpenAI generation for: ${request.prompt}`,
      model: request.model ?? "ace-openai-mock",
    };
  }

  return aceRequestWithRetry(async () => {
    const response = await http.post<AceOpenAiGenerationResponse>(
      env.aceOpenAiGenerationPath,
      request,
    );
    return response.data;
  });
}
