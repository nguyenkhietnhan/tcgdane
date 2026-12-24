// The account tables (SCRUM-126). This pool runs as the role app_auth, which reaches nothing else.

import pg from "pg";

const shared = globalThis as { tcgdaneAuthPool?: pg.Pool };

export function authPool(): pg.Pool {
  if (shared.tcgdaneAuthPool) return shared.tcgdaneAuthPool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const created = new pg.Pool({ connectionString, options: "-c role=app_auth", connectionTimeoutMillis: 5000 });
  // A dropped idle connection is replaced on the next query; without a listener it ends the process.
  created.on("error", () => {});
  shared.tcgdaneAuthPool = created;
  return created;
}

/** Sign-up asks first: the library answers a used email with a made-up success. */
export async function emailInUse(email: string): Promise<boolean> {
  const { rowCount } = await authPool().query("select 1 from public.app_user where lower(email) = lower($1)", [email]);
  return Boolean(rowCount);
}

/**
 * The stored address of a verified account, else null. The library answers a resend for one with
 * success and sends nothing (SCRUM-157).
 */
export async function verifiedEmail(email: string): Promise<string | null> {
  const { rows } = await authPool().query<{ email: string }>(
    "select email from public.app_user where lower(email) = lower($1) and email_verified",
    [email],
  );
  return rows[0]?.email ?? null;
}

export async function resetTokenIsLive(token: string): Promise<boolean> {
  const { rowCount } = await authPool().query(
    "select 1 from public.verification where identifier = $1 and expires_at > now()",
    [`reset-password:${token}`],
  );
  return Boolean(rowCount);
}

export async function markVerified(userId: string): Promise<void> {
  await authPool().query("update public.app_user set email_verified = true, updated_at = now() where id = $1", [userId]);
}

/**
 * Google proved who owns this address. A password on an account that never proved it may be a
 * stranger's, so it goes, with its sessions, before Google is linked.
 */
export async function claimUnverifiedAccount(email: string): Promise<void> {
  await authPool().query(
    `with claimed as (
       update public.app_user set email_verified = true, updated_at = now()
        where lower(email) = lower($1) and not email_verified
       returning id
     ), passwords as (
       delete from public.account where user_id in (select id from claimed)
     )
     delete from public.session where user_id in (select id from claimed)`,
    [email],
  );
}

/**
 * Removes the collector and, through the foreign keys, their sessions, sign-in methods and
 * collection (SCRUM-127). Reset links have no key to follow. One statement: all or nothing.
 * `userId` must come from the server-checked session, never from the browser.
 */
export async function deleteAccount(userId: string): Promise<void> {
  await authPool().query(
    `with links as (delete from public.verification where value = $1)
     delete from public.app_user where id = $2`,
    [userId, userId],
  );
}
