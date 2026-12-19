/**
 * Stored exchange rates for tests of converted amounts (SCRUM-28). Other tests expect no stored rate,
 * so use this only in `*.alone.spec.ts` files. Needs the variables of catalog-seed.ts.
 */
async function call(method: string, path: string, body?: unknown) {
  const key = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY as string;
  const response = await fetch(`${process.env.E2E_SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method} ${path} failed: ${response.status} ${await response.text()}`);
}

/** Changes the stored test rates, as a later day's rate would. Only inside `withRates`. */
export async function changeRates(usdVnd: number) {
  await call("PATCH", "fx_rate?source=eq.e2e", { usd_vnd: usdVnd });
}

/** Runs `check` with the given rates stored, then removes them. */
export async function withRates(rates: { date: string; usdVnd: number }[], check: () => Promise<void>) {
  await call("POST", "fx_rate", rates.map((r) => ({ rate_date: r.date, usd_vnd: r.usdVnd, source: "e2e" })));
  try {
    await check();
  } finally {
    await call("DELETE", "fx_rate?source=eq.e2e");
  }
}
