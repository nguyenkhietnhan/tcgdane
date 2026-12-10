import styles from "./states.module.css";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className={styles.state} role="status">
      <p className={styles.message}>{label}</p>
    </div>
  );
}
