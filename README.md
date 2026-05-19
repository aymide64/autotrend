# AutoTrend AI

Autonomous Solana AI agent starter for hackathon execution. The project uses Next.js,
TypeScript, Supabase, Ace Data Cloud, SAP tool discovery, x402 payment checks, and a
small scheduler entrypoint.

## Folder Structure

```txt
  app/
  api/
    agent/run/route.ts        # agent orchestration endpoint
    cron/tick/route.ts        # 30-minute hosted scheduler trigger
    health/route.ts           # readiness + env checks
    payments/x402/route.ts    # payment request, verification, and settlement
    tools/discover/route.ts   # SAP Synapse tool and agent discovery
  page.tsx                    # operator dashboard
  src/lib/
  workflows/                  # thin workflow entrypoints
  memory/                     # lightweight local run memory
  ace/                        # Ace search, OpenAI generation, Flux image, web extract, sentiment
  agent/                      # autonomous workflow orchestrator
  config/                     # typed env access
  logging/                    # JSON logger
  payments/                   # reusable x402 settlement workflow
  sap/                        # SAP Synapse Agent Protocol client
  scheduler/                  # cron jobs
  solana/                     # Solana connection utilities
  supabase/                   # persistence adapter
  types/                      # shared TypeScript interfaces
scripts/
  run-workflow.mjs            # local workflow trigger against the Next API
```

## Getting Started

```bash
cp .env.example .env.local
npm run dev
```

Useful endpoints:

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/tools/discover
curl -X POST http://localhost:3000/api/agent/run \
  -H "content-type: application/json" \
  -d "{\"prompt\":\"Find emerging Solana demand signals\",\"dryRun\":true}"
npm run workflow:run -- "Find emerging Solana ecosystem demand signals"
```

## Supabase Table

```sql
create table if not exists agent_runs (
  id text primary key,
  goal jsonb not null,
  status text not null,
  steps jsonb not null,
  created_at timestamptz not null,
  completed_at timestamptz
);

create table if not exists workflow_results (
  id text primary key,
  status text not null,
  source text not null,
  query text not null,
  payload jsonb not null,
  created_at timestamptz not null,
  completed_at timestamptz
);
```

## Production Notes

- Replace mock Ace/SAP behavior by adding API keys in `.env.local`.
- Configure `X402_PROVIDER_URL` for live verification and autonomous settlement.
- Keep agent runs in dry mode until wallet signing and risk checks are complete.
- Use a hosted cron service to call `POST /api/cron/tick` with `x-cron-secret` every 30 minutes.
