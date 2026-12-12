import type { FieldErrors } from "@/lib/auth";

export type SignUpState =
  | { status: "idle" }
  | { status: "check-email"; email: string }
  | { status: "error"; email: string; fieldErrors: FieldErrors; message?: string };

export type ResendResult =
  | { status: "sent" }
  | { status: "error"; message: string; retryAfterSeconds?: number };

export const IDLE: SignUpState = { status: "idle" };
