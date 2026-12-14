import type { Metadata } from "next";
import { Suspense } from "react";
import { firstParam, safeReturnPath } from "@/lib/return-path";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import styles from "../sign-up/sign-up.module.css";

export const metadata: Metadata = { title: "Reset your password" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// Reading searchParams is request data, so it sits behind a Suspense boundary.
async function Form({ searchParams }: { searchParams: SearchParams }) {
  const { error, next } = await searchParams;
  return (
    <ForgotPasswordForm linkInvalid={error === "link"} next={safeReturnPath(firstParam(next))} />
  );
}

export default function ForgotPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className={styles.main}>
      <h1>Reset your password</h1>
      <p>Enter your email and we will send you a link to choose a new password.</p>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
