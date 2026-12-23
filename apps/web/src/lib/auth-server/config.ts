// Sign-in settings from the environment (SCRUM-126). Server only.

export function appUrl(): string {
  return (process.env.AUTH_URL || process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function googleClient(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}
