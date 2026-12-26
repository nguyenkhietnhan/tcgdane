// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/auth/[...all]/route";
import {
  clientAddress,
  emailWaitSeconds,
  mailRequestAllowed,
  mailSendAllowed,
  signInSucceeded,
  resetLimits,
  signInAttempt,
} from "@/lib/auth-server/limits";

const handler = vi.fn(async () => new Response("ok"));
let google: object | null = null;
vi.mock("@/lib/auth-server/auth", () => ({ getAuth: () => ({ handler }) }));
vi.mock("@/lib/auth-server/config", () => ({ googleClient: () => google }));

const get = (path: string) => GET(new Request(`http://localhost:3000${path}`));

beforeEach(() => {
  handler.mockClear();
  resetLimits();
});

describe("the sign-in library's web addresses", () => {
  it("are all closed without a Google client", async () => {
    google = null;
    expect((await get("/api/auth/callback/google")).status).toBe(404);
    expect(handler).not.toHaveBeenCalled();
  });

  it("open only the Google callback with one", async () => {
    google = {};
    expect((await get("/api/auth/get-session")).status).toBe(404);
    expect((await get("/api/auth/callback/google?code=x")).status).toBe(200);
    expect(handler).toHaveBeenCalledOnce();
  });
});

describe("limits", () => {
  it("allow one email of a kind per address per minute", () => {
    expect(emailWaitSeconds("verify", "a@b.co", 0)).toBe(0);
    expect(emailWaitSeconds("verify", "a@b.co", 30_000)).toBe(30);
    expect(emailWaitSeconds("reset", "a@b.co", 30_000)).toBe(0);
    expect(emailWaitSeconds("verify", "a@b.co", 60_000)).toBe(0);
  });

  it("block sign-in after 10 attempts from one client for five minutes", () => {
    for (let i = 0; i < 10; i += 1) expect(signInAttempt("a@b.co", "c", 0)).toBe(true);
    expect(signInAttempt("a@b.co", "c", 1_000)).toBe(false);
    expect(signInAttempt("a@b.co", "c", 5 * 60_000)).toBe(true);
  });

  it("hold when the client address changes every time", () => {
    for (let i = 0; i < 30; i += 1) expect(signInAttempt("a@b.co", `c${i}`, 0)).toBe(true);
    expect(signInAttempt("a@b.co", "fresh", 0)).toBe(false);
  });

  it("do not let strangers lock out a client the owner has used", () => {
    signInSucceeded("a@b.co", "home");
    for (let i = 0; i < 30; i += 1) signInAttempt("a@b.co", `c${i}`, 0);
    expect(signInAttempt("a@b.co", "fresh", 0)).toBe(false);
    expect(signInAttempt("a@b.co", "home", 0)).toBe(true);
  });

  it("stop one client after 10 email requests, without touching anyone else", () => {
    for (let i = 0; i < 300; i += 1) mailRequestAllowed("c", 0);
    expect(mailRequestAllowed("c", 0)).toBe(false);
    expect(mailRequestAllowed("other", 0)).toBe(true);
    expect(mailSendAllowed(0)).toBe(true);
  });

  it("cap the emails sent in an hour", () => {
    for (let i = 0; i < 200; i += 1) expect(mailSendAllowed(0)).toBe(true);
    expect(mailSendAllowed(0)).toBe(false);
    expect(mailSendAllowed(60 * 60_000)).toBe(true);
  });

  it("use the address the nearest proxy added, not one the client wrote", () => {
    expect(clientAddress(new Headers({ "x-forwarded-for": "6.6.6.6, 203.0.113.7" }))).toBe("203.0.113.7");
    expect(clientAddress(new Headers())).toBe("local");
  });

  it("use Cloudflare's visitor address only when it is turned on", () => {
    const headers = new Headers({ "cf-connecting-ip": "198.51.100.4", "x-forwarded-for": "203.0.113.7" });
    expect(clientAddress(headers, { TRUST_CF_CONNECTING_IP: "1" })).toBe("198.51.100.4");
    expect(clientAddress(headers, {})).toBe("203.0.113.7");
    expect(clientAddress(headers, { TRUST_CF_CONNECTING_IP: "0" })).toBe("203.0.113.7");
  });

  it("fall back when Cloudflare's header is missing or empty", () => {
    const on = { TRUST_CF_CONNECTING_IP: "1" };
    expect(clientAddress(new Headers({ "x-forwarded-for": "203.0.113.7" }), on)).toBe("203.0.113.7");
    expect(clientAddress(new Headers({ "cf-connecting-ip": " ", "x-forwarded-for": "203.0.113.7" }), on)).toBe(
      "203.0.113.7",
    );
  });
});
