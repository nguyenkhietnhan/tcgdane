import type { Metadata } from "next";
import { Suspense } from "react";
import { firstParam, safeReturnPath } from "@/lib/return-path";
import { SignUpForm } from "./SignUpForm";
import styles from "./sign-up.module.css";

export const metadata: Metadata = { title: "Sign up" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// Reading searchParams is request data, so it sits behind a Suspense boundary.
async function Form({ searchParams }: { searchParams: SearchParams }) {
  const { error, next } = await searchParams;
  return <SignUpForm linkExpired={error === "link"} next={safeReturnPath(firstParam(next))} />;
}

export default function SignUpPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className={styles.main}>
      <h1>Create your account</h1>
      <p>Save your collection and see it on every device.</p>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
