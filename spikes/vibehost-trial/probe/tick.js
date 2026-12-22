// Q3: the scheduled job. Shows it can reach the internet and write to the database.
import { connect, safe } from './db.js';

let status = -1; // -1: the outside request failed
try {
  const response = await fetch('https://example.com', {
    headers: { 'user-agent': 'vibehost-probe' },
    signal: AbortSignal.timeout(15000),
  });
  status = response.status;
} catch (error) {
  console.log(`fetch failed: ${error.message}`);
}

try {
  const { client } = await connect();
  await client.query('insert into public.probe_tick (status) values ($1)', [status]);
  const { rows } = await client.query('select count(*) as n from public.probe_tick');
  console.log(`tick written (fetch status ${status}), ${rows[0].n} rows so far`);
  await client.end();
} catch (error) {
  console.log(`tick failed: ${safe(error)}`);
  process.exitCode = 1;
}
