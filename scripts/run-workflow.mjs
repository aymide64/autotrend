const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const prompt = process.argv.slice(2).join(" ") || "Find emerging Solana ecosystem demand signals";

const response = await fetch(`${appUrl}/api/agent/run`, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "x-correlation-id": crypto.randomUUID(),
  },
  body: JSON.stringify({
    prompt,
    dryRun: true,
  }),
});

const body = await response.json();
console.log(JSON.stringify(body, null, 2));

if (!response.ok && response.status !== 402) {
  process.exitCode = 1;
}
