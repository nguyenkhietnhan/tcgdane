// The database for the tests that need a real one (SCRUM-131). They make and delete accounts, so
// only a database on this computer is accepted. `npm run test:accounts` sets the addresses.

const HERE = ["127.0.0.1", "localhost", "[::1]"];

export function localOnly(url: string): string {
  const { hostname, search } = new URL(url);
  // The driver lets "?host=..." override the host in the address.
  if (!HERE.includes(hostname) || search) {
    throw new Error("database tests run only against a database on this computer");
  }
  return url;
}

/** The app's login and the owner's, or null when the tests are to be skipped. */
export function testDatabase(): { app: string; admin: string } | null {
  const app = process.env.OWNERSHIP_DATABASE_URL;
  const admin = process.env.OWNERSHIP_ADMIN_URL;
  return app && admin ? { app: localOnly(app), admin: localOnly(admin) } : null;
}
