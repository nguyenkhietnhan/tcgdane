export type NewPasswordState =
  | { status: "idle" }
  | { status: "error"; message: string };

export const IDLE: NewPasswordState = { status: "idle" };
