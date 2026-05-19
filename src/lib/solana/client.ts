import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { env } from "@/src/lib/config/env";

export function getSolanaConnection() {
  return new Connection(env.solanaRpcUrl, env.solanaCommitment as "confirmed");
}

export function getAgentKeypair() {
  if (!env.agentPrivateKey) {
    return null;
  }

  const secret = Uint8Array.from(JSON.parse(env.agentPrivateKey) as number[]);
  return Keypair.fromSecretKey(secret);
}

export function parsePublicKey(value: string) {
  return new PublicKey(value);
}
