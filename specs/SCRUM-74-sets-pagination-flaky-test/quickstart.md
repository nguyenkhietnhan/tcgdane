# Quickstart

Needs Docker: `npx supabase start`, then set the app's Supabase variables and `E2E_SUPABASE_URL`, `E2E_SUPABASE_SERVICE_ROLE_KEY` from `npx supabase status -o env` (see `.github/workflows/ci.yml`).

Run the cases in [planning/testcases/SCRUM-74_TestCases.md](../../planning/testcases/SCRUM-74_TestCases.md). Expected: `SCRUM-23 TC-004` is the last test of every run and passes.
