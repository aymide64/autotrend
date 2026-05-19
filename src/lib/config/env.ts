const requiredServerKeys = [
  "SOLANA_RPC_URL",
  "ACE_API_BASE_URL",
  "SAP_SYNAPSE_BASE_URL",
  "X402_RECEIVER_ADDRESS",
] as const;

function readEnv(key: string, fallback = "") {
  return process.env[key] ?? fallback;
}

export const env = {
  appUrl: readEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
  nodeEnv: readEnv("NODE_ENV", "development"),
  agentName: readEnv("AGENT_NAME", "AutoTrend AI"),
  agentPrivateKey: readEnv("AGENT_PRIVATE_KEY"),
  cronSecret: readEnv("AGENT_CRON_SECRET", "change-me"),
  solanaRpcUrl: readEnv("SOLANA_RPC_URL", "https://api.devnet.solana.com"),
  solanaCommitment: readEnv("SOLANA_COMMITMENT", "confirmed"),
  supabaseUrl: readEnv("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseServiceRoleKey: readEnv("SUPABASE_SERVICE_ROLE_KEY"),
  aceApiBaseUrl: readEnv("ACE_API_BASE_URL", "https://api.acedatacloud.example"),
  aceApiKey: readEnv("ACE_API_KEY"),
  aceSearchPath: readEnv("ACE_SEARCH_PATH", "/v1/search"),
  aceOpenAiGenerationPath: readEnv("ACE_OPENAI_GENERATION_PATH", "/v1/openai/generate"),
  aceFluxImagePath: readEnv("ACE_FLUX_IMAGE_PATH", "/v1/flux/images"),
  aceWebExtractPath: readEnv("ACE_WEB_EXTRACT_PATH", "/v1/web/extract"),
  sapSynapseBaseUrl: readEnv("SAP_SYNAPSE_BASE_URL", "https://sap.example.com/synapse"),
  sapClientId: readEnv("SAP_CLIENT_ID"),
  sapClientSecret: readEnv("SAP_CLIENT_SECRET"),
  x402ProviderUrl: readEnv("X402_PROVIDER_URL", "https://x402.example.com"),
  x402ReceiverAddress: readEnv("X402_RECEIVER_ADDRESS"),
  x402PriceUsdc: readEnv("X402_PRICE_USDC", "0.01"),
};

export function getMissingEnv() {
  return requiredServerKeys.filter((key) => !process.env[key]);
}
