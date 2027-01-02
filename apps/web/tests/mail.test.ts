import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sendMailMock = vi.fn();
const createTransport = vi.fn((options: object) => {
  void options;
  return { sendMail: sendMailMock };
});

vi.mock("nodemailer", () => ({ default: { createTransport } }));
const captureException = vi.fn();
vi.mock("@sentry/nextjs", () => ({ captureException }));
vi.mock("../src/lib/auth-server/limits.ts", () => ({ mailSendAllowed: () => true }));

const { reportMailFailure, sendAlreadyVerifiedMail, sendMail } = await import("../src/lib/auth-server/mail.ts");

const TIMEOUTS = { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 };
const send = () => sendMail("collector@example.com", "Subject", "Intro", "http://localhost/link");

describe("sendMail", () => {
  beforeEach(() => {
    vi.stubEnv("MAIL_HOST", "smtp.example.com");
    vi.stubEnv("MAIL_PORT", "");
    vi.stubEnv("MAIL_USER", "");
    vi.stubEnv("MAIL_PASSWORD", "");
    vi.stubEnv("MAIL_FROM", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("tells a verified account so, without calling its link one-time (SCRUM-157)", async () => {
    await send();
    await sendAlreadyVerifiedMail("collector@example.com", "http://localhost/sign-in");
    const [verify, already] = sendMailMock.mock.calls.map((call) => call[0]);
    expect(verify.text).toContain("The link works once");
    expect(already.subject).toBe("Your email is already verified");
    expect(already.text).toContain("http://localhost/sign-in");
    expect(already.text).not.toContain("works once");
  });

  it("sends plainly, from the local sender, when no user is set", async () => {
    await send();
    expect(createTransport).toHaveBeenCalledWith({ host: "smtp.example.com", port: 1025, secure: false, ...TIMEOUTS });
    expect(sendMailMock.mock.calls[0][0].from).toBe("TCG Dane <no-reply@tcgdane.local>");
  });

  it.each([
    ["465", { secure: true }],
    ["2465", { secure: true }],
    ["587", { secure: false, requireTLS: true }],
    ["2587", { secure: false, requireTLS: true }],
  ])("signs in over an encrypted connection on port %s", async (port, security) => {
    vi.stubEnv("MAIL_PORT", port);
    vi.stubEnv("MAIL_USER", "resend");
    vi.stubEnv("MAIL_PASSWORD", "test-key");
    vi.stubEnv("MAIL_FROM", "TCG Dane <hello@example.com>");
    await send();
    expect(createTransport).toHaveBeenCalledWith({
      host: "smtp.example.com",
      port: Number(port),
      auth: { user: "resend", pass: "test-key" },
      ...security,
      ...TIMEOUTS,
    });
    expect(sendMailMock.mock.calls[0][0].from).toBe("TCG Dane <hello@example.com>");
  });

  it("uses the sender without a user when only the sender is set", async () => {
    vi.stubEnv("MAIL_FROM", "hello@example.com");
    await send();
    expect(sendMailMock.mock.calls[0][0].from).toBe("hello@example.com");
  });

  it.each(["MAIL_PASSWORD", "MAIL_FROM"])("sends nothing when a user is set without %s", async (missing) => {
    vi.stubEnv("MAIL_USER", "resend");
    vi.stubEnv("MAIL_PASSWORD", "test-key");
    vi.stubEnv("MAIL_FROM", "hello@example.com");
    vi.stubEnv(missing, "");
    await expect(send()).rejects.toThrow(`${missing} is not set`);
    expect(createTransport).not.toHaveBeenCalled();
  });

  it("refuses a password without a user", async () => {
    vi.stubEnv("MAIL_PASSWORD", "test-key");
    await expect(send()).rejects.toThrow("MAIL_USER is not set");
    expect(createTransport).not.toHaveBeenCalled();
  });

  it("reports the code and status of a failed send, never the server's text", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    reportMailFailure(Object.assign(new Error("535 collector@example.com"), { code: "EAUTH", responseCode: 535 }));
    const detail = { name: "Error", code: "EAUTH", responseCode: 535, setting: undefined };
    expect(log).toHaveBeenCalledWith("sign-in email failed", detail);
    expect(captureException.mock.calls[0][1]).toEqual({ extra: detail });
    log.mockRestore();
  });

  it("names the missing setting in the report", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("MAIL_USER", "resend");
    reportMailFailure(await send().catch((error: unknown) => error));
    expect(log.mock.calls[0][1]).toMatchObject({ setting: "MAIL_PASSWORD is not set" });
    log.mockRestore();
  });
});
