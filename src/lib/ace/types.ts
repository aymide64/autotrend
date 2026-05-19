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
