// The two tables the app and the scheduled job use.
import { connect, safe } from './db.js';

try {
  const { client } = await connect();
  await client.query('create table if not exists public.probe_hello (id int primary key, message text not null)');
  await client.query(
    "insert into public.probe_hello values (1, 'Hello from the trial database') on conflict (id) do nothing",
  );
  await client.query(
    'create table if not exists public.probe_tick (at timestamptz not null default now(), status int not null)',
  );
  console.log('probe_hello and probe_tick are ready');
  await client.end();
} catch (error) {
  console.log(`setup failed: ${safe(error)}`);
  process.exitCode = 1;
}
