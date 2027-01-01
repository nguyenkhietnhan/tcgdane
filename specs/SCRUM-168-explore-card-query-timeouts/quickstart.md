# Check it

1. `npm run db:up`, `npm run db:migrate`, `npm run db:test`, `npm test`.
2. Compare `search_cards` results and timings with the "before" values in research.md.
3. `explain (analyze, buffers)` the history of one printing as `anon`: an index-only scan with far fewer pages.

Host (owner): apply the migrations, then redeploy (`planning/vibehost-deploy-steps.md`, step 2); check the runtime log for 57014.
