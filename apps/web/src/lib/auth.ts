/** Rules and messages for sign-up. Pure, so they can be tested on their own. */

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
  longPassword: "Use at most 128 characters.",
  verifyNotSent: "Your account was created, but the email could not be sent. Sign in to send it again.",
  tooManyAttempts: "Too many attempts. Try again in a few minutes.",
  passwordChanged: "Password changed. Sign in with your new password.",
  googleFailed: "Google sign-in did not work. Try again or use your email.",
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

export type MappedError = {
  field?: "email" | "password";
  message: string;
  /** True when the error is unexpected and should be reported to monitoring. */
  report: boolean;
};

/** `code` is the sign-in library's short code. */
export function mapAuthError(code: string | undefined): MappedError {
  switch (code) {
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return { field: "email", message: MESSAGES.emailInUse, report: false };
    case "PASSWORD_TOO_SHORT":
      return { field: "password", message: MESSAGES.weakPassword, report: false };
    case "PASSWORD_TOO_LONG":
      return { field: "password", message: MESSAGES.longPassword, report: false };
    case "INVALID_EMAIL":
      return { field: "email", message: MESSAGES.invalidEmail, report: false };
    default:
      return { message: MESSAGES.generic, report: true };
  }
}

export type SignInError =
  | { kind: "invalid-credentials"; message: string }
  | { kind: "unverified"; message: string }
  | { kind: "failed"; message: string; report: boolean };

/** Wrong password and unknown email share one result, so the page never says which emails exist. */
export function mapSignInError(code: string | undefined): SignInError {
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "PASSWORD_TOO_LONG":
      return { kind: "invalid-credentials", message: MESSAGES.invalidCredentials };
    case "EMAIL_NOT_VERIFIED":
      return { kind: "unverified", message: MESSAGES.emailNotConfirmed };
    default:
      return { kind: "failed", message: MESSAGES.generic, report: true };
  }
}
