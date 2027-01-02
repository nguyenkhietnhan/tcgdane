import Link from "next/link";
import { withReturnPath } from "@/lib/return-path";
import styles from "@/app/sign-up/sign-up.module.css";

/** Shown instead of an account page or action when the visitor is signed out. */
export function SignInPrompt({ returnTo, heading: Heading = "h1" }: { returnTo: string; heading?: "h1" | "h2" }) {
  return (
    <section className={styles.main} aria-labelledby="sign-in-prompt-title">
      <Heading id="sign-in-prompt-title">Sign in to continue</Heading>
      <p>You need an account to do this. Browsing the catalog stays open to everyone.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Link href={withReturnPath("/sign-in", returnTo)} className={styles.submit}>
          Sign in
        </Link>
        <Link href={withReturnPath("/sign-up", returnTo)}>Create an account</Link>
      </div>
    </section>
  );
}
