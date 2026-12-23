"use server";

import * as Sentry from "@sentry/nextjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth-server/auth";
import { deleteAccount } from "@/lib/auth-server/db";
import { getSessionUser, type SessionUser } from "@/lib/auth-server/session";
import { withReturnPath } from "@/lib/return-path";
import { CONFIRM_FIRST, type DeleteAccountState, NOT_DELETED } from "./state";

/** Error names only: no email, id or database text goes to monitoring. */
function report(message: string, error: unknown) {
  Sentry.captureException(new Error(message), {
    extra: { name: error instanceof Error ? error.name : undefined },
  });
}

export async function deleteMyAccount(
  _previous: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  let user: SessionUser | null;
  try {
    user = await getSessionUser();
  } catch (error) {
    report("account deletion could not check the sign-in", error);
    return { message: NOT_DELETED };
  }
  // The account is the signed-in one; nothing from the form names it.
  if (!user) redirect(withReturnPath("/sign-in", "/account"));
  if (formData.get("confirm") !== "on") return { message: CONFIRM_FIRST };

  try {
    await deleteAccount(user.id);
  } catch (error) {
    report("account deletion failed", error);
    return { message: NOT_DELETED };
  }

  // The session is gone with the account; this removes its cookie from the browser.
  try {
    await getAuth().api.signOut({ headers: await headers() });
  } catch (error) {
    report("sign-out after account deletion failed", error);
  }
  redirect("/?deleted=1");
}
