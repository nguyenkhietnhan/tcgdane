/**
 * Creates a verified test account in the local Supabase through its admin API, and deletes it.
 * Needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY; the key is only read from the
 * environment. Addresses use example.com, so no real mailbox is involved.
 */

export const accountConfigured = Boolean(
  process.env.E2E_SUPABASE_URL && process.env.E2E_SUPABASE_SERVICE_ROLE_KEY,
);

export type TestAccount = { id: string; email: string; password: string };

function headers() {
  const key = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY as string;
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

export async function createVerifiedAccount(tag: string): Promise<TestAccount> {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `e2e-${tag}-${suffix}@example.com`;
  const password = "Password123";
  const response = await fetch(`${process.env.E2E_SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  if (!response.ok) throw new Error(`create account failed: ${response.status} ${await response.text()}`);
  const user = (await response.json()) as { id: string };
  return { id: user.id, email, password };
}

export async function deleteAccount(account: TestAccount) {
  const response = await fetch(`${process.env.E2E_SUPABASE_URL}/auth/v1/admin/users/${account.id}`, {
    method: "DELETE",
    headers: headers(),
  });
  if (!response.ok) throw new Error(`delete account failed: ${response.status} ${await response.text()}`);
}
