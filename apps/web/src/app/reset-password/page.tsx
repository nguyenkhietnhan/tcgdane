import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { RESET_COOKIE } from "@/lib/reset-cookie";
import { createClient } from "@/lib/supabase/server";
import { ResetPasswordForm } from "./ResetPasswordForm";
import styles from "../sign-up/sign-up.module.css";

export const metadata: Metadata = { title: "Choose a new password" };

// Cookies are request data, so the check sits behind a Suspense boundary. connection() keeps the
// session read out of any prerender (SCRUM-85).
async function Guarded() {
  await connection();
  const cookieStore = await cookies();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!cookieStore.has(RESET_COOKIE) || !data.user) {
    redirect("/forgot-password?error=link");
  }
  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <main className={styles.main}>
      <h1>Choose a new password</h1>
      <Suspense fallback={null}>
        <Guarded />
      </Suspense>
    </main>
  );
}
