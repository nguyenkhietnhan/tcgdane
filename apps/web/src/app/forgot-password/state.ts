export type ResetRequestState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; email: string; message: string };

export const IDLE: ResetRequestState = { status: "idle" };
