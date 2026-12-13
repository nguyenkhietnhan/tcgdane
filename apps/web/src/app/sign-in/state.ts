import type { FieldErrors } from "@/lib/auth";

export type SignInState =
  | { status: "idle" }
  | { status: "error"; email: string; fieldErrors: FieldErrors; message?: string }
  | { status: "unverified"; email: string; message: string };

export const IDLE: SignInState = { status: "idle" };
