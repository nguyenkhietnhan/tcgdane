import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpForm } from "./SignUpForm";
import styles from "./sign-up.module.css";

export const metadata: Metadata = { title: "Sign up" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// Reading searchParams is request data, so it sits behind a Suspense boundary.
async function Form({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  return <SignUpForm linkExpired={error === "link"} />;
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
