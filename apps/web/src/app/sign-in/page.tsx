import type { Metadata } from "next";
import { Suspense } from "react";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { MESSAGES } from "@/lib/auth";
import { googleClient } from "@/lib/auth-server/config";
import { firstParam, safeReturnPath } from "@/lib/return-path";
import { SignInForm } from "./SignInForm";
import styles from "../sign-up/sign-up.module.css";

export const metadata: Metadata = { title: "Sign in" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// Reading searchParams is request data, so it sits behind a Suspense boundary.
async function Form({ searchParams }: { searchParams: SearchParams }) {
  const { next, reset, google } = await searchParams;
  const path = safeReturnPath(firstParam(next));
  return (
    <>
      {reset === "1" && <p role="status">{MESSAGES.passwordChanged}</p>}
      {google === "failed" && (
        <p role="alert" className={styles.error}>
          {MESSAGES.googleFailed}
        </p>
      )}
      <SignInForm next={path} />
      {googleClient() && <GoogleButton next={path} />}
    </>
  );
}

export default function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className={styles.main}>
      <h1>Sign in</h1>
      <p>Welcome back. Sign in to see your collection.</p>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
