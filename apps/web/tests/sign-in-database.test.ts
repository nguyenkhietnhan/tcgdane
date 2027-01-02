// @vitest-environment node
// Sign-in on a real database (SCRUM-131): the real library, with the email caught here.

import pg from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { errorCode, getAuth } from "@/lib/auth-server/auth";
import { verifiedEmail } from "@/lib/auth-server/db";
import { testDatabase } from "./database";

const links: string[] = [];
vi.mock("@/lib/auth-server/mail", () => ({
  sendMail: async (_to: string, _subject: string, _intro: string, link: string) => {
    links.push(link);
  },
  reportMailFailure: () => {},
}));

const database = testDatabase();

describe.skipIf(!database)("sign-in with email and password", () => {
  const email = `sign-in-${crypto.randomUUID()}@example.com`;
  const password = "first-password";
  let admin: pg.Client;
  let session = "";

  const token = () => new URL(links.at(-1)!).searchParams.get("token")!;
  const signIn = (withPassword: string) =>
    getAuth().api.signInEmail({ body: { email, password: withPassword }, asResponse: true });
  const whoIs = (cookie: string) => getAuth().api.getSession({ headers: new Headers({ cookie }) });

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", database!.app);
    vi.stubEnv("BETTER_AUTH_SECRET", "a-secret-for-tests-only-0123456789");
    vi.stubEnv("APP_URL", "http://localhost:3000");
    admin = new pg.Client({ connectionString: database!.admin });
    await admin.connect();
  });

  afterAll(async () => {
    await admin.query("delete from public.app_user where email = $1", [email]);
    await admin.end();
    vi.unstubAllEnvs();
  });

  it("refuses an account that has not opened its email link", async () => {
    await getAuth().api.signUpEmail({ body: { name: "", email, password } });
    await getAuth().api.sendVerificationEmail({ body: { email } });
    const refused = await getAuth()
      .api.signInEmail({ body: { email, password } })
      .then(() => undefined, errorCode);
    expect(refused).toBe("EMAIL_NOT_VERIFIED");
  });

  it("finds only a verified account for a resend (SCRUM-157)", async () => {
    expect(await verifiedEmail(email)).toBeNull();
    expect(await verifiedEmail("nobody@example.com")).toBeNull();
  });

  it("signs in once the link is opened, and only with the password", async () => {
    await getAuth().api.verifyEmail({ query: { token: token() } });
    expect(await verifiedEmail(email.toUpperCase())).toBe(email);
    const signedIn = await signIn(password);
    expect(signedIn.status).toBe(200);
    session = signedIn.headers.getSetCookie().map((cookie) => cookie.split(";")[0]).join("; ");
    expect((await whoIs(session))?.user).toMatchObject({ email, emailVerified: true });
    expect((await signIn("not-the-password")).status).toBe(401);
  });

  it("ends the old session when the password is reset", async () => {
    await getAuth().api.requestPasswordReset({ body: { email } });
    await vi.waitFor(() => expect(links.at(-1)).toContain("type=recovery"));
    await getAuth().api.resetPassword({ body: { newPassword: "second-password", token: token() } });
    expect(await whoIs(session)).toBeNull();
    expect((await signIn(password)).status).toBe(401);
    expect((await signIn("second-password")).status).toBe(200);
  });
});
