import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { Loading } from "@/components/states/Loading";
import { getSessionUser } from "@/lib/auth-server/session";
import { SITE_TITLE } from "@/lib/site";
import { DeleteAccountForm } from "./DeleteAccountForm";
import styles from "../sign-up/sign-up.module.css";

export const metadata: Metadata = { title: `Account | ${SITE_TITLE}` };

/** Request data, so behind Suspense, after connection(). A failed check goes to error.tsx. */
async function Content() {
  await connection();
  const user = await getSessionUser();
  if (!user) return <SignInPrompt returnTo="/account" />;
  return (
    <div className={styles.main}>
      <h1>Account</h1>
      <p>Signed in as {user.email}</p>
      <h2>Delete account</h2>
      <p>
        This removes your account and everything in it: your portfolios, cards, watched items and
        settings. It cannot be undone.
      </p>
      <DeleteAccountForm />
    </div>
  );
}

export default function AccountPage() {
  return (
    <main>
      <Suspense fallback={<Loading />}>
        <Content />
      </Suspense>
    </main>
  );
}
