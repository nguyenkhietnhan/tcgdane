import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sendMailMock = vi.fn();
const createTransport = vi.fn((options: object) => {
  void options;
  return { sendMail: sendMailMock };
});

vi.mock("nodemailer", () => ({ default: { createTransport } }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("../src/lib/auth-server/limits.ts", () => ({ mailSendAllowed: () => true }));

const { sendMail } = await import("../src/lib/auth-server/mail.ts");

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

  it("sends plainly, from the local sender, when no user is set", async () => {
    await send();
    expect(createTransport).toHaveBeenCalledWith({ host: "smtp.example.com", port: 1025, secure: false });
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
});
