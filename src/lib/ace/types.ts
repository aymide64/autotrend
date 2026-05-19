export interface AceTrendSignal {
  asset: string;
  score: number;
  summary: string;
  source: string;
}

export interface AceTextGenerationRequest {
  prompt: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  metadata?: Record<string, unknown>;
}

export interface AceTextGenerationResponse {
  id: string;
  text: string;
  model: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
}

export type AceSentimentLabel = "positive" | "neutral" | "negative" | "mixed";

export interface AceSentimentRequest {
  text: string;
  language?: string;
  metadata?: Record<string, unknown>;
}

export interface AceSentimentResponse {
  id: string;
  label: AceSentimentLabel;
  score: number;
  confidence: number;
  keywords?: string[];
}

export interface AceImageGenerationRequest {
  prompt: string;
  model?: string;
  size?: "1024x1024" | "1024x1792" | "1792x1024";
  format?: "url" | "base64";
  metadata?: Record<string, unknown>;
}

export interface AceImageGenerationResponse {
  id: string;
  imageUrl?: string;
  base64?: string;
  revisedPrompt?: string;
}

export interface AceSearchRequest {
  query: string;
  limit?: number;
  freshness?: "day" | "week" | "month";
}

export interface AceSearchResult {
  title: string;
  url: string;
  snippet: string;
  source?: string;
  publishedAt?: string;
}

export interface AceSearchResponse {
  id: string;
  query: string;
  results: AceSearchResult[];
}

export interface AceOpenAiGenerationRequest {
  prompt: string;
  system?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AceOpenAiGenerationResponse {
  id: string;
  text: string;
  model: string;
}

export interface AceFluxImageRequest {
  prompt: string;
  aspectRatio?: "1:1" | "16:9" | "9:16";
  outputFormat?: "url" | "base64";
}

export interface AceFluxImageResponse {
  id: string;
  imageUrl?: string;
  base64?: string;
  prompt: string;
}

export interface AceWebExtractRequest {
  url: string;
  renderJavascript?: boolean;
}

export interface AceWebExtractResponse {
  id: string;
  url: string;
  title?: string;
  text: string;
  markdown?: string;
}
