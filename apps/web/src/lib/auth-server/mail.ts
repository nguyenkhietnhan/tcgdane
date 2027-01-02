// Sign-in emails (SCRUM-126). Locally they go to the Mailpit inbox; a mail service needs
// MAIL_USER, MAIL_PASSWORD and MAIL_FROM (SCRUM-145).

import * as Sentry from "@sentry/nextjs";
import nodemailer from "nodemailer";
import { mailSendAllowed } from "./limits.ts";

const ONE_TIME_LINK = "The link works once, for one hour. If you did not ask for this, ignore this email.";
const LOCAL_FROM = "TCG Dane <no-reply@tcgdane.local>";
// Ports that are encrypted from the first byte; the others start plain and are upgraded.
const TLS_PORTS = [465, 2465];
// The library's own are minutes long; a blocked port must not hold a form that long.
const TIMEOUTS = { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 };

/** A setting that is missing. Its message names the setting and nothing else. */
class MailSettingError extends Error {
  name = "MailSettingError";
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new MailSettingError(`${name} is not set`);
  return value;
}

/** With a user, nothing is sent, the password included, unless the connection is encrypted. */
function mailSettings() {
  const host = required("MAIL_HOST");
  const port = Number(process.env.MAIL_PORT || 1025);
  const user = process.env.MAIL_USER;
  if (!user) {
    // A password without a user is a half-set mail service, not the local inbox.
    if (process.env.MAIL_PASSWORD) required("MAIL_USER");
    return { server: { host, port, secure: false, ...TIMEOUTS }, from: process.env.MAIL_FROM || LOCAL_FROM };
  }
  const auth = { user, pass: required("MAIL_PASSWORD") };
  const security = TLS_PORTS.includes(port) ? { secure: true } : { secure: false, requireTLS: true };
  return { server: { host, port, ...security, ...TIMEOUTS, auth }, from: required("MAIL_FROM") };
}

export async function sendMail(
  to: string,
  subject: string,
  intro: string,
  link: string,
  closing = ONE_TIME_LINK,
): Promise<void> {
  const { server, from } = mailSettings();
  if (!mailSendAllowed()) throw new Error("the hourly email limit is reached");
  await nodemailer.createTransport(server).sendMail({
    from,
    to,
    subject,
    text: `${intro}\n\n${link}\n\n${closing}\n`,
  });
}

/** For a resend to an account that has nothing left to verify (SCRUM-157). */
export async function sendAlreadyVerifiedMail(to: string, signInLink: string): Promise<void> {
  await sendMail(
    to,
    "Your email is already verified",
    "Your email address is already verified, so there is no new link to open. Sign in here:",
    signInLink,
    "If you did not ask for this, ignore this email.",
  );
}

/**
 * Reports a failed send without the address, the link or the server's text: only the library's
 * code, the SMTP status and, for a missing setting, its name. Logged too, for a host without Sentry.
 */
export function reportMailFailure(error: unknown): void {
  const { name, code, responseCode, message } = (error ?? {}) as Record<string, unknown>;
  const detail = {
    name,
    code,
    responseCode,
    setting: error instanceof MailSettingError ? message : undefined,
  };
  console.error("sign-in email failed", detail);
  Sentry.captureException(new Error("sign-in email failed"), { extra: detail });
}
