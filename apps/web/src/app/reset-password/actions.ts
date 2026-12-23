"use server";

import * as Sentry from "@sentry/nextjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { MESSAGES, mapAuthError, validateNewPassword } from "@/lib/auth";
import { errorCode, getAuth } from "@/lib/auth-server/auth";
import { RESET_COOKIE } from "@/lib/reset-cookie";
import type { NewPasswordState } from "./state";

export async function setNewPassword(
  _previous: NewPasswordState,
  formData: FormData,
): Promise<NewPasswordState> {
  const password = String(formData.get("password") ?? "");
  const cookieStore = await cookies();

  // The cookie holds the token of the reset link; without one the form does nothing.
  const token = cookieStore.get(RESET_COOKIE)?.value;
  if (!token) redirect("/forgot-password?error=link");

  const invalid = validateNewPassword(password);
  if (invalid.password) return { status: "error", message: invalid.password };

  try {
    await getAuth().api.resetPassword({ body: { newPassword: password, token } });
  } catch (error) {
    const code = errorCode(error);
    if (code === "INVALID_TOKEN") {
      cookieStore.delete(RESET_COOKIE);
      redirect("/forgot-password?error=link");
    }
    const mapped = mapAuthError(code);
    if (mapped.report) {
      Sentry.captureException(new Error("password update failed"), {
        extra: { code, name: error instanceof Error ? error.name : undefined },
      });
    }
    return { status: "error", message: mapped.field ? mapped.message : MESSAGES.generic };
  }

  cookieStore.delete(RESET_COOKIE);
  redirect("/sign-in?reset=1");
}
