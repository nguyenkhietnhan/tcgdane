/** Rules and messages for sign-up. Pure, so they can be tested without Supabase. */

export const MIN_PASSWORD_LENGTH = 8;
export const RESEND_COOLDOWN_SECONDS = 60;

export const MESSAGES = {
  emailInUse: "This email is already in use.",
  weakPassword: `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
  invalidEmail: "Enter a valid email address.",
  linkExpired: "This link has expired or was already used. Send a new one.",
  generic: "Something went wrong. Try again.",
  passwordRequired: "Enter your password.",
  invalidCredentials: "The email or password is incorrect.",
  emailNotConfirmed: "Verify your email first. We can send the link again.",
  resetSent: "If an account exists for that email, we sent a link to reset the password.",
  resetLinkInvalid: "This reset link is no longer valid. Ask for a new one.",
} as const;

export type FieldErrors = { email?: string; password?: string };

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export function validateSignUp(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!isValidEmail(normalizeEmail(email))) errors.email = MESSAGES.invalidEmail;
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = MESSAGES.weakPassword;
  return errors;
}

/** Sign-in only checks the shape of the fields; the password rule applies when it is set. */
export function validateSignIn(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!isValidEmail(normalizeEmail(email))) errors.email = MESSAGES.invalidEmail;
  if (password.length === 0) errors.password = MESSAGES.passwordRequired;
  return errors;
}

export function validateNewPassword(password: string): FieldErrors {
  return password.length < MIN_PASSWORD_LENGTH ? { password: MESSAGES.weakPassword } : {};
}

export function resendWaitMessage(seconds: number): string {
  return `Please wait ${seconds} seconds before asking for another email.`;
}

type AuthErrorLike = { code?: string; message?: string; status?: number };

/** Seconds named in Supabase's "you can only request this after N seconds" message. */
function secondsFromMessage(message: string | undefined): number | undefined {
  const found = message?.match(/(\d+)\s*seconds?/i);
  return found ? Number(found[1]) : undefined;
}

export type MappedError = {
  field?: "email" | "password";
  message: string;
  retryAfterSeconds?: number;
  /** True when the error is unexpected and should be reported to monitoring. */
  report: boolean;
};

export function mapAuthError(error: AuthErrorLike): MappedError {
  switch (error.code) {
    case "user_already_exists":
    case "email_exists":
      return { field: "email", message: MESSAGES.emailInUse, report: false };
    case "weak_password":
      return { field: "password", message: MESSAGES.weakPassword, report: false };
    case "email_address_invalid":
    case "validation_failed":
      return { field: "email", message: MESSAGES.invalidEmail, report: false };
    case "over_email_send_rate_limit":
    case "over_request_rate_limit": {
      const seconds = secondsFromMessage(error.message) ?? RESEND_COOLDOWN_SECONDS;
      return {
        message: resendWaitMessage(seconds),
        retryAfterSeconds: seconds,
        report: false,
      };
    }
    default:
      return { message: MESSAGES.generic, report: true };
  }
}

export type SignInError =
  | { kind: "invalid-credentials"; message: string }
  | { kind: "unverified"; message: string }
  | { kind: "failed"; message: string; report: boolean };

/** Wrong password and unknown email share one result, so the page never says which emails exist. */
export function mapSignInError(error: AuthErrorLike): SignInError {
  switch (error.code) {
    case "invalid_credentials":
      return { kind: "invalid-credentials", message: MESSAGES.invalidCredentials };
    case "email_not_confirmed":
      return { kind: "unverified", message: MESSAGES.emailNotConfirmed };
    case "over_request_rate_limit":
      return { kind: "failed", message: MESSAGES.generic, report: false };
    default:
      return { kind: "failed", message: MESSAGES.generic, report: true };
  }
}
