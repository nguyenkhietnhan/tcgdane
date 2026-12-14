import Link from "next/link";
import { withReturnPath } from "@/lib/return-path";
import styles from "@/app/sign-up/sign-up.module.css";

/** Shown instead of an account page or action when the visitor is signed out. */
export function SignInPrompt({ returnTo }: { returnTo: string }) {
  return (
    <section className={styles.main} aria-labelledby="sign-in-prompt-title">
      <h1 id="sign-in-prompt-title">Sign in to continue</h1>
      <p>You need an account to do this. Browsing the catalog stays open to everyone.</p>
      <p>
        <Link href={withReturnPath("/sign-in", returnTo)} className={styles.submit}>
          Sign in
        </Link>{" "}
        <Link href={withReturnPath("/sign-up", returnTo)}>Create an account</Link>
      </p>
    </section>
  );
}
