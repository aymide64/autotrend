import axios, { type AxiosInstance } from "axios";
import { env } from "@/src/lib/config/env";
import type { AgentDefinition, ToolDefinition } from "@/src/lib/types/tools";

interface SynapseToolResponse {
  id: string;
  name: string;
  description?: string;
  input_schema?: Record<string, unknown>;
  inputSchema?: Record<string, unknown>;
  payment?: {
    required?: boolean;
    priceUsd?: number;
  };
}

interface SynapseAgentResponse {
  id: string;
  name: string;
  description?: string;
  capabilities?: string[];
  tools?: string[];
  toolIds?: string[];
}

export interface SapDiscoveryResult {
  tools: ToolDefinition[];
  agents: AgentDefinition[];
  source: "live" | "fixture";
}

const fixtureTools: ToolDefinition[] = [
  {
    id: "sap-market-demand",
    provider: "sap",
    name: "SAP Market Demand",
    description: "Reads SAP demand indicators for trending products and categories.",
    inputSchema: { topic: "string", region: "string" },
    requiresPayment: true,
    priceUsd: 0.01,
  },
  {
    id: "sap-inventory-risk",
    provider: "sap",
    name: "SAP Inventory Risk",
    description: "Checks supply pressure signals before the agent acts on a trend.",
    inputSchema: { sku: "string" },
    requiresPayment: false,
  },
];

const fixtureAgents: AgentDefinition[] = [
  {
    id: "sap-demand-agent",
    provider: "sap",
    name: "SAP Demand Agent",
    description: "Evaluates enterprise demand and supply-chain context for a trend.",
    capabilities: ["demand_forecast", "inventory_signal", "category_analysis"],
    toolIds: ["sap-market-demand", "sap-inventory-risk"],
  },
];

export class SapSynapseClient {
  private readonly http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: env.sapSynapseBaseUrl,
      timeout: 10_000,
      headers: {
        Accept: "application/json",
        ...(env.sapClientId ? { "x-sap-client-id": env.sapClientId } : {}),
        ...(env.sapClientSecret ? { "x-sap-client-secret": env.sapClientSecret } : {}),
      },
    });
  }

  async discoverTools(): Promise<ToolDefinition[]> {
    if (!this.hasCredentials()) {
      return fixtureTools;
    }

    const response = await this.http.get<SynapseToolResponse[]>("/tools");
    return response.data.map((tool) => this.toToolDefinition(tool));
  }

  async discoverAgents(): Promise<AgentDefinition[]> {
    if (!this.hasCredentials()) {
      return fixtureAgents;
    }

    const response = await this.http.get<SynapseAgentResponse[]>("/agents");
    return response.data.map((agent) => this.toAgentDefinition(agent));
  }

  async discover(): Promise<SapDiscoveryResult> {
    if (!this.hasCredentials()) {
      return {
        tools: fixtureTools,
        agents: fixtureAgents,
        source: "fixture",
      };
    }

    const [tools, agents] = await Promise.all([
      this.discoverTools(),
      this.discoverAgents(),
    ]);

    return {
      tools,
      agents,
      source: "live",
    };
  }

  private hasCredentials() {
    return Boolean(env.sapClientId && env.sapClientSecret);
  }

  private toToolDefinition(tool: SynapseToolResponse): ToolDefinition {
    return {
      id: tool.id,
      provider: "sap",
      name: tool.name,
      description: tool.description ?? "SAP Synapse tool",
      inputSchema: tool.inputSchema ?? tool.input_schema ?? {},
      requiresPayment: tool.payment?.required ?? false,
      priceUsd: tool.payment?.priceUsd,
    };
  }

  private toAgentDefinition(agent: SynapseAgentResponse): AgentDefinition {
    return {
      id: agent.id,
      provider: "sap",
      name: agent.name,
      description: agent.description ?? "SAP Synapse agent",
      capabilities: agent.capabilities ?? [],
      toolIds: agent.toolIds ?? agent.tools ?? [],
    };
  }
}

export const sapSynapseClient = new SapSynapseClient();
