// The sign-in library set up on the app's own database (SCRUM-126). Server only.

import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { after } from "next/server";
import { appUrl, googleClient } from "./config.ts";
import { authPool, claimUnverifiedAccount, markVerified } from "./db.ts";
import { reportMailFailure, sendMail } from "./mail.ts";

const HOUR = 60 * 60;
const TIMES = { createdAt: "created_at", updatedAt: "updated_at" } as const;

function confirmLink(type: "signup" | "recovery", token: string): string {
  return `${appUrl()}/auth/confirm?type=${type}&token=${encodeURIComponent(token)}`;
}

/** Runs the task once the response is sent; outside a request (scripts, tests), now. */
async function afterResponse(task: () => Promise<void>): Promise<void> {
  try {
    after(task);
  } catch {
    await task();
  }
}

function create() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not set");
  const google = googleClient();

  return betterAuth({
    baseURL: appUrl(),
    secret,
    database: authPool(),
    telemetry: { enabled: false },
    // A failed Google return lands on the sign-in page; the library's own error page is closed.
    onAPIError: { errorURL: `${appUrl()}/sign-in?google=failed` },
    user: { modelName: "app_user", fields: { emailVerified: "email_verified", ...TIMES } },
    session: {
      fields: { userId: "user_id", expiresAt: "expires_at", ipAddress: "ip_address", userAgent: "user_agent", ...TIMES },
    },
    account: {
      fields: {
        userId: "user_id",
        accountId: "account_id",
        providerId: "provider_id",
        accessToken: "access_token",
        refreshToken: "refresh_token",
        idToken: "id_token",
        accessTokenExpiresAt: "access_token_expires_at",
        refreshTokenExpiresAt: "refresh_token_expires_at",
        ...TIMES,
      },
    },
    verification: { fields: { expiresAt: "expires_at", ...TIMES } },
    advanced: { database: { generateId: "uuid" }, ipAddress: { disableIpTracking: true } },
    databaseHooks: {
      session: {
        create: {
          // No IP address or browser name is stored.
          before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }),
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      resetPasswordTokenExpiresIn: HOUR,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) => {
        // Forgot-password answers the same for every address, so a failed send is only reported,
        // and it is sent after the answer: the time it takes must not show who has an account.
        await afterResponse(async () => {
          try {
            await sendMail(user.email, "Reset your password", "Choose a new password:", confirmLink("recovery", token));
          } catch (error) {
            reportMailFailure(error);
          }
        });
      },
      // Opening the emailed link proved the address.
      onPasswordReset: async ({ user }) => markVerified(user.id),
    },
    emailVerification: {
      // The sign-up action sends it, so that it can report a failure.
      sendOnSignUp: false,
      autoSignInAfterVerification: true,
      expiresIn: HOUR,
      sendVerificationEmail: async ({ user, token }) => {
        try {
          await sendMail(user.email, "Verify your email", "Verify your email to start saving cards:", confirmLink("signup", token));
        } catch (error) {
          reportMailFailure(error);
          throw error;
        }
      },
    },
    socialProviders: google
      ? {
          google: {
            ...google,
            mapProfileToUser: async (profile) => {
              if (profile.email_verified) await claimUnverifiedAccount(profile.email);
              return {};
            },
          },
        }
      : {},
    // Must stay last: it writes the library's cookies in server actions.
    plugins: [nextCookies()],
  });
}

let instance: ReturnType<typeof create> | undefined;

/** Made on first use, so the build needs no database and no secret. */
export function getAuth() {
  return (instance ??= create());
}

/** The library's short code for what went wrong. */
export function errorCode(error: unknown): string | undefined {
  const body = (error as { body?: { code?: unknown } } | null)?.body;
  return typeof body?.code === "string" ? body.code : undefined;
}
