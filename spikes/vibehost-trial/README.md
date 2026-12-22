# Vibe Host trial (SCRUM-108), throwaway

Probe scripts and a one-page app for the 7-day host trial. Not part of the product and not an npm
workspace. Design: `specs/SCRUM-108-trial-host-gate/`.

Needs one variable, `TRIAL_DATABASE_URL`, in an untracked `.env` file here (or in the host's
secret settings). Never commit it and never paste it anywhere.

```bash
npm ci
npm run abilities   # Q1: run on an empty database only
npm run connect     # Q2
npm run setup       # tables for the app and the scheduled job
npm run tick        # Q3: the scheduled job
npm run build && npm start
```
