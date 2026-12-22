import { connect, safe } from '../probe/db.js';

export const dynamic = 'force-dynamic'; // read at request time, not at build time

async function readMessage() {
  try {
    const { client, mode } = await connect();
    try {
      const { rows } = await client.query('select message from public.probe_hello where id = 1');
      return { message: rows[0]?.message ?? 'No row yet: run setup', mode };
    } finally {
      await client.end();
    }
  } catch (error) {
    console.error(safe(error)); // the server log only; the page shows no details
    return { message: 'Database not reachable', mode: 'none' };
  }
}

export default async function Page() {
  const { message, mode } = await readMessage();
  return (
    <main>
      <h1>Vibe Host trial</h1>
      <p>{message}</p>
      <p>Node {process.version}</p>
      <p>Database connection: {mode}</p>
    </main>
  );
}
