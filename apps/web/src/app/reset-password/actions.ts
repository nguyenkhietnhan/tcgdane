"use server";

import * as Sentry from "@sentry/nextjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { MESSAGES, mapAuthError, validateNewPassword } from "@/lib/auth";
import { RESET_COOKIE } from "@/lib/reset-cookie";
import { createClient } from "@/lib/supabase/server";
import type { NewPasswordState } from "./state";

export async function setNewPassword(
  _previous: NewPasswordState,
  formData: FormData,
): Promise<NewPasswordState> {
  const password = String(formData.get("password") ?? "");
  const cookieStore = await cookies();

  // The form only works right after a reset link, never for any signed-in user.
  if (!cookieStore.has(RESET_COOKIE)) redirect("/forgot-password?error=link");

  const invalid = validateNewPassword(password);
  if (invalid.password) return { status: "error", message: invalid.password };

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) redirect("/forgot-password?error=link");

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      const mapped = mapAuthError(error);
      if (mapped.report) {
        Sentry.captureException(new Error("password update failed"), {
          extra: { code: error.code, status: error.status },
        });
      }
      return { status: "error", message: mapped.field ? mapped.message : MESSAGES.generic };
    }
    // Other devices have to sign in again with the new password.
    await supabase.auth.signOut({ scope: "others" });
  } catch (error) {
    if (isRedirect(error)) throw error;
    Sentry.captureException(new Error("password update failed unexpectedly"));
    return { status: "error", message: MESSAGES.generic };
  }

  cookieStore.delete(RESET_COOKIE);
  redirect("/portfolio");
}

/** `redirect()` throws a special error that must not be swallowed. */
function isRedirect(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}
