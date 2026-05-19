const recentRuns = [
  {
    id: "run_7f42",
    goal: "Find emerging Solana ecosystem demand signals",
    status: "Waiting for payment",
    asset: "SOL",
    confidence: "82%",
    started: "2 min ago",
  },
  {
    id: "run_7e19",
    goal: "Compare SAP demand with social sentiment",
    status: "Completed",
    asset: "JUP",
    confidence: "76%",
    started: "32 min ago",
  },
  {
    id: "run_7d88",
    goal: "Scan inventory risk before trend action",
    status: "Dry run",
    asset: "PYTH",
    confidence: "69%",
    started: "1 hr ago",
  },
];

const paymentLogs = [
  { id: "pay_1042", resource: "sap-market-demand", amount: "0.01 USDC", status: "Required", time: "2 min ago" },
  { id: "pay_1039", resource: "sap-demand-agent", amount: "0.01 USDC", status: "Settled", time: "34 min ago" },
  { id: "pay_1032", resource: "agent-run", amount: "0.01 USDC", status: "Settled", time: "1 hr ago" },
];

const apiUsage = [
  { label: "Ace text", value: 68, calls: "204 calls" },
  { label: "Ace sentiment", value: 44, calls: "132 calls" },
  { label: "SAP Synapse", value: 51, calls: "153 calls" },
  { label: "x402", value: 23, calls: "69 calls" },
];

const workflowSteps = [
  { name: "Scheduler", detail: "30-minute cadence", status: "Online" },
  { name: "Tool discovery", detail: "SAP Synapse tools and agents", status: "Ready" },
  { name: "Payment gate", detail: "x402 settlement required", status: "Armed" },
  { name: "Action planner", detail: "Solana dry-run mode", status: "Dry" },
];

function statusClass(status: string) {
  if (status === "Completed" || status === "Settled" || status === "Online" || status === "Ready") {
    return "border-[#9fc8a8] bg-[#eef8f0] text-[#245333]";
  }

  if (status === "Waiting for payment" || status === "Required" || status === "Armed") {
    return "border-[#e8c879] bg-[#fff8e7] text-[#7a5200]";
  }

  return "border-[#c9d2dd] bg-[#f3f6f9] text-[#46576a]";
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f7f4] text-[#151917]">
      <section className="border-b border-[#dbe1da] bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#66726b]">
              AutoTrend AI
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal">
              Autonomous Agent Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="border border-[#dbe1da] bg-[#f5f7f4] px-3 py-2 font-medium">
              Solana devnet
            </span>
            <span className="border border-[#dbe1da] bg-[#f5f7f4] px-3 py-2 font-medium">
              Dry-run enabled
            </span>
            <span className="border border-[#9fc8a8] bg-[#eef8f0] px-3 py-2 font-medium text-[#245333]">
              Workflow online
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-4 px-5 py-5 sm:px-8 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Agent runs", "24", "+6 today"],
          ["Settled payments", "18", "0.18 USDC"],
          ["API calls", "558", "last 24h"],
          ["Next workflow", "30m", "cron cadence"],
        ].map(([label, value, helper]) => (
          <article className="border border-[#dbe1da] bg-white p-4" key={label}>
            <p className="text-sm text-[#66726b]">{label}</p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <strong className="text-3xl font-semibold">{value}</strong>
              <span className="text-sm text-[#66726b]">{helper}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-5 px-5 pb-5 sm:px-8 xl:grid-cols-[1.4fr_0.6fr]">
        <article className="border border-[#dbe1da] bg-white">
          <div className="flex flex-col gap-2 border-b border-[#e7ebe5] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Recent Agent Runs</h2>
              <p className="text-sm text-[#66726b]">Latest autonomous decisions and pending actions.</p>
            </div>
            <code className="text-xs text-[#66726b]">POST /api/agent/run</code>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="bg-[#f5f7f4] text-[#66726b]">
                <tr>
                  <th className="px-4 py-3 font-medium">Run</th>
                  <th className="px-4 py-3 font-medium">Goal</th>
                  <th className="px-4 py-3 font-medium">Asset</th>
                  <th className="px-4 py-3 font-medium">Confidence</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Started</th>
                </tr>
              </thead>
              <tbody>
                {recentRuns.map((run) => (
                  <tr className="border-t border-[#edf0eb]" key={run.id}>
                    <td className="px-4 py-4 font-mono text-xs">{run.id}</td>
                    <td className="max-w-[320px] px-4 py-4 text-[#2c342f]">{run.goal}</td>
                    <td className="px-4 py-4 font-semibold">{run.asset}</td>
                    <td className="px-4 py-4">{run.confidence}</td>
                    <td className="px-4 py-4">
                      <span className={`border px-2 py-1 text-xs font-medium ${statusClass(run.status)}`}>
                        {run.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-[#66726b]">{run.started}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="border border-[#dbe1da] bg-[#23362b] p-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Workflow Status</h2>
              <p className="text-sm text-[#d4ded6]">Autonomous scan runs every 30 minutes.</p>
            </div>
            <span className="border border-[#7fa58a] px-2 py-1 text-xs font-medium text-[#dff2e3]">
              Active
            </span>
          </div>
          <div className="mt-5 space-y-3">
            {workflowSteps.map((step) => (
              <div className="border border-[#3c5244] bg-[#2a4133] p-3" key={step.name}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium">{step.name}</h3>
                    <p className="mt-1 text-sm text-[#d4ded6]">{step.detail}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#bfe6c8]">{step.status}</span>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-5 px-5 pb-8 sm:px-8 lg:grid-cols-2">
        <article className="border border-[#dbe1da] bg-white">
          <div className="border-b border-[#e7ebe5] p-4">
            <h2 className="text-lg font-semibold">Payment Logs</h2>
            <p className="text-sm text-[#66726b]">x402 requests, settlements, and gated resources.</p>
          </div>
          <div className="divide-y divide-[#edf0eb]">
            {paymentLogs.map((payment) => (
              <div className="grid grid-cols-[1fr_auto] gap-3 p-4" key={payment.id}>
                <div>
                  <p className="font-medium">{payment.resource}</p>
                  <p className="mt-1 font-mono text-xs text-[#66726b]">{payment.id}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{payment.amount}</p>
                  <div className="mt-2 flex items-center justify-end gap-2">
                    <span className={`border px-2 py-1 text-xs font-medium ${statusClass(payment.status)}`}>
                      {payment.status}
                    </span>
                    <span className="text-xs text-[#66726b]">{payment.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="border border-[#dbe1da] bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">API Usage</h2>
              <p className="text-sm text-[#66726b]">Request volume across external services.</p>
            </div>
            <code className="text-xs text-[#66726b]">24h</code>
          </div>
          <div className="mt-5 space-y-5">
            {apiUsage.map((api) => (
              <div key={api.label}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{api.label}</span>
                  <span className="text-[#66726b]">{api.calls}</span>
                </div>
                <div className="h-2 bg-[#edf0eb]">
                  <div
                    className="h-2 bg-[#386a4a]"
                    style={{ width: `${api.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
