import { signInWithGoogle } from "@/app/sign-in/actions";
import styles from "@/app/sign-up/sign-up.module.css";

/** Shown only when the owner's Google client is configured. */
export function GoogleButton({ next }: { next: string | null }) {
  return (
    <form action={signInWithGoogle} className={styles.form}>
      {next && <input type="hidden" name="next" value={next} />}
      <button type="submit" className={styles.secondary}>
        Continue with Google
      </button>
    </form>
  );
}
