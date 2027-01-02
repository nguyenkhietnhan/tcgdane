# Quickstart: check the local environment

Prerequisites: Docker running, Node 24, `npm ci`.

1. `npm run db:up` - both services become healthy.
2. `npm run db:psql -- -c "select version()"` - PostgreSQL 16. `-c "\dt"` - no tables.
3. Open http://localhost:8025 - the inbox.
4. `npm run db:psql -- -c "create table t(id int)"`, `npm run db:reset`, `-c "\dt"` - no tables.
5. `npm run db:down` - both stop, data kept.
6. From a fresh clone without `.env.local`: `npm run db:up`, `npm run dev` - home page at http://localhost:3000.
