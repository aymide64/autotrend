import axios, { AxiosError, type AxiosInstance } from "axios";
import { env } from "@/src/lib/config/env";
import { withRetry } from "@/src/lib/utils/retry";

export function createAceHttpClient(): AxiosInstance {
  return axios.create({
    baseURL: env.aceApiBaseUrl,
    headers: env.aceApiKey ? { Authorization: `Bearer ${env.aceApiKey}` } : undefined,
    timeout: 15_000,
  });
}

export function hasAceApiKey() {
  return Boolean(env.aceApiKey);
}

export async function aceRequestWithRetry<T>(operation: () => Promise<T>) {
  return withRetry(operation, {
    retries: 3,
    baseDelayMs: 400,
    shouldRetry: (error) => {
      if (!axios.isAxiosError(error)) {
        return true;
      }

      return isRetryableHttpError(error);
    },
  });
}

function isRetryableHttpError(error: AxiosError) {
  const status = error.response?.status;
  return !status || status === 408 || status === 429 || status >= 500;
}
