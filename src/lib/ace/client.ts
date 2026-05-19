import axios, { AxiosError, type AxiosInstance } from "axios";
import { env } from "@/src/lib/config/env";
import { withRetry } from "@/src/lib/utils/retry";
import type {
  AceImageGenerationRequest,
  AceImageGenerationResponse,
  AceSentimentRequest,
  AceSentimentResponse,
  AceTextGenerationRequest,
  AceTextGenerationResponse,
  AceTrendSignal,
} from "@/src/lib/ace/types";

export class AceDataCloudService {
  private readonly http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: env.aceApiBaseUrl,
      headers: env.aceApiKey ? { Authorization: `Bearer ${env.aceApiKey}` } : undefined,
      timeout: 15_000,
    });
  }

  async fetchTrendSignals(topic: string): Promise<AceTrendSignal[]> {
    if (!this.hasApiKey()) {
      return [
        {
          asset: "SOL",
          score: 82,
          summary: `Mock Ace trend signal for ${topic}. Add ACE_API_KEY for live data.`,
          source: "mock",
        },
      ];
    }

    return this.requestWithRetry(async () => {
      const response = await this.http.get<AceTrendSignal[]>("/v1/trends", {
        params: { topic },
      });

      return response.data;
    });
  }

  async generateText(
    request: AceTextGenerationRequest,
  ): Promise<AceTextGenerationResponse> {
    if (!this.hasApiKey()) {
      return {
        id: crypto.randomUUID(),
        text: `Mock Ace response for: ${request.prompt}`,
        model: request.model ?? "ace-text-mock",
        usage: {
          inputTokens: request.prompt.length,
          outputTokens: 8,
          totalTokens: request.prompt.length + 8,
        },
      };
    }

    return this.requestWithRetry(async () => {
      const response = await this.http.post<AceTextGenerationResponse>(
        "/v1/text/generate",
        request,
      );

      return response.data;
    });
  }

  async analyzeSentiment(
    request: AceSentimentRequest,
  ): Promise<AceSentimentResponse> {
    if (!this.hasApiKey()) {
      const lowerText = request.text.toLowerCase();
      const label = lowerText.includes("risk") || lowerText.includes("bad")
        ? "negative"
        : lowerText.includes("growth") || lowerText.includes("strong")
          ? "positive"
          : "neutral";

      return {
        id: crypto.randomUUID(),
        label,
        score: label === "positive" ? 0.72 : label === "negative" ? -0.61 : 0.05,
        confidence: 0.74,
        keywords: request.text.split(/\s+/).slice(0, 5),
      };
    }

    return this.requestWithRetry(async () => {
      const response = await this.http.post<AceSentimentResponse>(
        "/v1/sentiment/analyze",
        request,
      );

      return response.data;
    });
  }

  async generateImage(
    request: AceImageGenerationRequest,
  ): Promise<AceImageGenerationResponse> {
    if (!this.hasApiKey()) {
      return {
        id: crypto.randomUUID(),
        imageUrl: `https://placehold.co/1024x1024?text=${encodeURIComponent("AutoTrend AI")}`,
        revisedPrompt: request.prompt,
      };
    }

    return this.requestWithRetry(async () => {
      const response = await this.http.post<AceImageGenerationResponse>(
        "/v1/images/generate",
        request,
      );

      return response.data;
    });
  }

  private hasApiKey() {
    return Boolean(env.aceApiKey);
  }

  private async requestWithRetry<T>(operation: () => Promise<T>) {
    return withRetry(operation, {
      retries: 3,
      baseDelayMs: 400,
      shouldRetry: (error) => {
        if (!axios.isAxiosError(error)) {
          return true;
        }

        return this.isRetryableHttpError(error);
      },
    });
  }

  private isRetryableHttpError(error: AxiosError) {
    const status = error.response?.status;
    return !status || status === 408 || status === 429 || status >= 500;
  }
}

export const aceDataCloud = new AceDataCloudService();

export async function fetchAceTrendSignals(topic: string): Promise<AceTrendSignal[]> {
  return aceDataCloud.fetchTrendSignals(topic);
}

export async function generateAceText(request: AceTextGenerationRequest) {
  return aceDataCloud.generateText(request);
}

export async function analyzeAceSentiment(request: AceSentimentRequest) {
  return aceDataCloud.analyzeSentiment(request);
}

export async function generateAceImage(request: AceImageGenerationRequest) {
  return aceDataCloud.generateImage(request);
}
