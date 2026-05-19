import { sapSynapseClient } from "@/src/lib/sap/synapse-client";
import type { ToolDefinition } from "@/src/lib/types/tools";

export async function discoverSapTools(): Promise<ToolDefinition[]> {
  return sapSynapseClient.discoverTools();
}

export async function discoverSapAgents() {
  return sapSynapseClient.discoverAgents();
}

export async function discoverSapCapabilities() {
  return sapSynapseClient.discover();
}
