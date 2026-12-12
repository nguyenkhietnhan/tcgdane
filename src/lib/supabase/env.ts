/** The two public Supabase settings. Fails with a clear message when one is missing. */
export function supabaseEnv(
  env: Record<string, string | undefined> = process.env,
): { url: string; anonKey: string } {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const missing = [
    !url && "NEXT_PUBLIC_SUPABASE_URL",
    !anonKey && "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  ].filter(Boolean);
  if (!url || !anonKey) {
    throw new Error(`Missing environment variable: ${missing.join(", ")}`);
  }
  return { url, anonKey };
}
