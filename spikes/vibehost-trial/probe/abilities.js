// Q1: the database abilities the current schema relies on. Run on an empty database.
import { connect, safe } from './db.js';

const ROLES = ['anon', 'authenticated', 'service_role'];
const results = {};
const cleanup = []; // only what this run created, undone in reverse order

const { client, mode } = await connect().catch((error) => {
  console.log(`not connected: ${safe(error)}`);
  process.exit(1);
});
const sql = (text, values) => client.query(text, values);

async function check(key, label, run) {
  try {
    await run();
    results[key] = true;
    console.log(`works  ${label}`);
  } catch (error) {
    await sql('rollback').catch(() => {});
    results[key] = false;
    console.log(`fails  ${label}: ${safe(error)}`);
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

// Runs `query` as `role` with the session user id set, then rolls back.
async function as(role, user, query) {
  await sql('begin');
  try {
    await sql(`set local role ${role}`);
    await sql("select set_config('app.user_id', $1, true)", [user]);
    return await sql(query);
  } finally {
    await sql('rollback');
  }
}

const owners = (result) => result.rows.map((row) => row.owner).join(',');

async function main() {
  console.log(`connected: ${mode}`);
  const version = (await sql('select version()')).rows[0].version;
  const major = Math.floor(Number((await sql('show server_version_num')).rows[0].server_version_num) / 10000);
  console.log(version);

  const taken = await sql(
    `select nspname as name from pg_namespace where nspname = 'auth'
     union all select rolname from pg_roles where rolname = any($1)
     union all select 'public.probe_item' where to_regclass('public.probe_item') is not null`,
    [ROLES],
  );
  if (taken.rowCount > 0) {
    console.log(`stopped, nothing changed: already there: ${taken.rows.map((r) => r.name).join(', ')}`);
    process.exitCode = 1;
    return;
  }

  for (const role of ROLES) {
    await check(`role_${role}`, `create role ${role}`, async () => {
      await sql(`create role ${role} nologin`);
      cleanup.push(`drop role ${role}`);
    });
  }

  await check('bypass', 'let service_role bypass row-level security', () =>
    sql('alter role service_role bypassrls'),
  );

  await check('switch', 'switch into a user role', async () => {
    for (const role of ROLES) {
      // PostgreSQL 16+: the creator of a role cannot switch into it without SET
      await sql(`grant ${role} to current_user${major >= 16 ? ' with set true' : ''}`);
      await as(role, 'a', 'select 1');
    }
  });

  await check('grants', 'create a table and revoke/grant on it', async () => {
    await sql('create table public.probe_item (owner text not null)');
    cleanup.push('drop table public.probe_item');
    await sql("insert into public.probe_item values ('a'), ('b')");
    await sql('revoke all on public.probe_item from public, anon, authenticated');
    await sql('grant select, insert on public.probe_item to authenticated');
    await sql('grant select on public.probe_item to service_role');
    const denied = await as('anon', 'a', 'select * from public.probe_item').then(
      () => false,
      (error) => error.code === '42501',
    );
    expect(denied, 'anon could read a table it has no grant on');
  });

  await check('rls', 'row-level security keeps users apart', async () => {
    await sql('alter table public.probe_item enable row level security');
    await sql(
      `create policy probe_own on public.probe_item to authenticated
       using (owner = current_setting('app.user_id', true))
       with check (owner = current_setting('app.user_id', true))`,
    );
    const seen = owners(await as('authenticated', 'a', 'select owner from public.probe_item'));
    expect(seen === 'a', `user a saw: ${seen || 'nothing'}`);
    const refused = await as('authenticated', 'a', "insert into public.probe_item values ('b')").then(
      () => false,
      (error) => error.code === '42501',
    );
    expect(refused, "user a could write user b's row");
  });

  const allRows = async () => {
    const seen = await as('service_role', '', 'select owner from public.probe_item order by owner');
    expect(owners(seen) === 'a,b', `service_role saw: ${owners(seen) || 'nothing'}`);
  };
  if (results.bypass) {
    await check('service', 'service_role reads every row', allRows);
  } else {
    await check('fallback', 'workaround: a policy for service_role reads every row', async () => {
      await sql('create policy probe_service on public.probe_item to service_role using (true)');
      await allRows();
    });
  }

  await check('definer', "function that runs with its owner's rights", async () => {
    await sql(
      `create function public.probe_count() returns bigint language sql security definer
       set search_path = '' as 'select count(*) from public.probe_item'`,
    );
    cleanup.push('drop function public.probe_count()');
    const result = await as('authenticated', 'a', 'select public.probe_count() as n');
    expect(result.rows[0].n === '2', `counted ${result.rows[0].n} rows, expected 2`);
  });

  await check('unaccent', 'extension unaccent in schema extensions', async () => {
    const before = await sql(
      `select exists (select 1 from pg_namespace where nspname = 'extensions') as schema,
              exists (select 1 from pg_extension where extname = 'unaccent') as extension`,
    );
    if (!before.rows[0].schema) {
      await sql('create schema extensions');
      cleanup.push('drop schema extensions');
    }
    if (!before.rows[0].extension) {
      await sql('create extension unaccent with schema extensions');
      cleanup.push('drop extension unaccent');
    }
    const result = await sql("select extensions.unaccent('é') as plain");
    expect(result.rows[0].plain === 'e', 'unaccent returned the wrong text');
  });

  const core = [...ROLES.map((r) => `role_${r}`), 'switch', 'grants', 'rls'];
  const all = Object.values(results).every(Boolean);
  const coreWorks = core.every((key) => results[key]) && (results.bypass ? results.service : results.fallback);
  console.log(`Q1: ${all ? 'yes' : coreWorks ? 'partly' : 'no'}`);
  if (!all) process.exitCode = 1;
}

try {
  await main();
} catch (error) {
  console.log(`stopped: ${safe(error)}`);
  process.exitCode = 1;
} finally {
  await sql('rollback').catch(() => {});
  for (const statement of cleanup.reverse()) {
    await sql(statement).catch((error) => console.log(`left behind (${statement}): ${safe(error)}`));
  }
  await client.end();
}
