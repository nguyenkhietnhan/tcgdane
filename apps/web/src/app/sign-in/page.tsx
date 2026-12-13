import type { Metadata } from "next";
import { SignInForm } from "./SignInForm";
import styles from "../sign-up/sign-up.module.css";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main className={styles.main}>
      <h1>Sign in</h1>
      <p>Welcome back. Sign in to see your collection.</p>
      <SignInForm />
    </main>
  );
}
