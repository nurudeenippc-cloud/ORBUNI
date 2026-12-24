// The ASKUNI robot (owner, 24 Dec 2026). First step: says which settings are there, never what they are. Callable only with our own cron secret (x-orb-secret).
const J = (s: number, o: unknown) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
Deno.serve((req) => {
  const key = ["ORB_CRON_SECRET", "CRON_SECRET"].map((n) => Deno.env.get(n)).find(Boolean) || "";
  if (!key || req.headers.get("x-orb-secret") !== key) return new Response("forbidden", { status: 403 });
  const names = ["ASKUNI_EMAIL", "ASKUNI_PASSWORD", "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_BROWSER_TOKEN", "CLOUDFLARE_API_TOKEN"];
  return J(200, { there: Object.fromEntries(names.map((n) => [n, !!Deno.env.get(n)])), other: Object.keys(Deno.env.toObject()).filter((n) => /ASKUNI|CLOUDFLARE|^CF_/i.test(n)) });
});
