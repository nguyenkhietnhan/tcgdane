// Sign-in emails (SCRUM-126). Locally they go to the Mailpit inbox.

import * as Sentry from "@sentry/nextjs";
import nodemailer from "nodemailer";
import { mailSendAllowed } from "./limits.ts";

const FROM = "TCG Dane <no-reply@tcgdane.local>";

export async function sendMail(to: string, subject: string, intro: string, link: string): Promise<void> {
  const host = process.env.MAIL_HOST;
  if (!host) throw new Error("MAIL_HOST is not set");
  if (!mailSendAllowed()) throw new Error("the hourly email limit is reached");
  const transport = nodemailer.createTransport({
    host,
    port: Number(process.env.MAIL_PORT || 1025),
    secure: false,
  });
  await transport.sendMail({
    from: FROM,
    to,
    subject,
    text: `${intro}\n\n${link}\n\nThe link works once, for one hour. If you did not ask for this, ignore this email.\n`,
  });
}

/** Reports a failed send without the address, the link or the server's text. */
export function reportMailFailure(error: unknown): void {
  Sentry.captureException(new Error("sign-in email failed"), {
    extra: { name: error instanceof Error ? error.name : undefined },
  });
}
