<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->


# AutoTrend AI Agent

## Project Goal
Build an autonomous Solana AI agent for the OOBE Protocol + Ace Data Cloud hackathon.

The agent:
- discovers tools via SAP
- executes AI workflows autonomously
- settles payments with x402
- generates crypto/news trend insights
- runs on schedule without human input

## Tech Stack
- Next.js
- TypeScript
- Tailwind
- Node.js
- Solana Web3.js
- SAP SDK
- Synapse SDK
- Ace Data Cloud APIs
- Supabase

## Architecture
- scheduler/
- agents/
- services/
- payments/
- sap/
- api/
- dashboard/

## Core Workflow
1. Trigger scheduler
2. Discover tools from SAP
3. Fetch trend data
4. Use Ace Data AI services
5. Generate insights/content
6. Execute x402 payment
7. Store results
8. Display in dashboard

## Important Rules
- Keep code modular
- Use TypeScript everywhere
- Keep functions small
- Prefer async/await
- Use environment variables
- Add comments to important logic
- Prioritize hackathon speed over perfection

## Priority
1. Working autonomous workflow
2. x402 payment execution
3. SAP integration
4. Ace Data service usage
5. Dashboard polish