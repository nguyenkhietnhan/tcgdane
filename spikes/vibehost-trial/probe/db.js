import pg from 'pg';

// Tried in order. The next one is used only when the server cannot do the current one.
const MODES = [
  { name: 'encrypted, certificate verified', ssl: { rejectUnauthorized: true } },
  { name: 'encrypted, certificate NOT verified', ssl: { rejectUnauthorized: false } },
  { name: 'NOT encrypted', ssl: false },
];

function target() {
  const raw = process.env.TRIAL_DATABASE_URL;
  if (!raw) throw new Error('TRIAL_DATABASE_URL is not set');
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error('TRIAL_DATABASE_URL is not a valid postgres:// URL');
  }
  url.searchParams.delete('sslmode'); // the modes above decide
  return url;
}

// Error text without the host, user, password or database name.
export function safe(error) {
  let text = [error.code, error.message].filter(Boolean).join(': ');
  try {
    const url = target();
    const parts = [url.password, url.hostname, url.username, url.pathname.slice(1)];
    for (const part of parts.flatMap((p) => [p, decodeURIComponent(p)])) {
      if (part) text = text.split(part).join('***');
    }
  } catch {
    // no usable URL, so nothing to hide
  }
  return text.replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, '***');
}

function cannotUseMode(error) {
  const text = `${error.code} ${error.message}`;
  return /does not support SSL|CERT|certificate|self[- ]signed|ALTNAME/i.test(text);
}

export async function connect() {
  const connectionString = target().toString();
  for (const [index, mode] of MODES.entries()) {
    const client = new pg.Client({ connectionString, ssl: mode.ssl, connectionTimeoutMillis: 15000 });
    try {
      await client.connect();
      return { client, mode: mode.name };
    } catch (error) {
      await client.end().catch(() => {});
      if (index === MODES.length - 1 || !cannotUseMode(error)) throw error;
    }
  }
}
