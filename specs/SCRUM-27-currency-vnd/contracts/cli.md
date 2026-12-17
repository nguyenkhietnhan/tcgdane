# `npm run ingest:fx`

Settings: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. No arguments.

Exit 0 done; 1 any failure (source unreachable, unusable value, database error) or no rate stored at all; 2 arguments or a missing setting. Setting values are never printed. A day the source does not have (404 on both hosts) is skipped. After 5 failed days in a row the run stops.
