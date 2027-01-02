/**
 * Creates a verified test account in the sign-in tables of the test database, and deletes it.
 * Addresses use example.com, so no real mailbox is involved.
 */
import { hashPassword } from "better-auth/crypto";
import { db } from "./db";

export type TestAccount = { id: string; email: string; password: string };

export async function createVerifiedAccount(tag: string): Promise<TestAccount> {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `e2e-${tag}-${suffix}@example.com`;
  const password = "Password123";
  const { rows } = await db().query<{ id: string }>(
    "insert into public.app_user (email, email_verified) values ($1, true) returning id",
    [email],
  );
  const { id } = rows[0];
  await db().query(
    "insert into public.account (user_id, account_id, provider_id, password) values ($1, $2, 'credential', $3)",
    [id, id, await hashPassword(password)],
  );
  return { id, email, password };
}

/** The account's sessions, sign-in methods and collection go with it. */
export async function deleteAccount(account: TestAccount) {
  await db().query("delete from public.app_user where id = $1", [account.id]);
}
