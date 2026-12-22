// Q2: can this machine reach the database?
import { connect, safe } from './db.js';

try {
  const { client, mode } = await connect();
  await client.query('select 1');
  console.log(`connected: ${mode}`);
  await client.end();
} catch (error) {
  console.log(`not connected: ${safe(error)}`);
  process.exitCode = 1;
}
