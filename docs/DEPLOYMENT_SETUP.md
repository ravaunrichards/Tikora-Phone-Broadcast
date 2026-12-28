# Deployment Setup

## Runtime
Node.js 26.15.1 and npm. This foundation uses built-in Node HTTP/fetch and has no runtime npm dependencies.

## Environment
Copy `.env.example` to `.env` locally and set:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

Use the existing TIKORA Supabase project. This app never needs the service-role key.

## Local run
```sh
npm ci
npm run check
npm test
npm run build
npm start
```
Open `http://localhost:3000`; health endpoint: `/api/health`.

## Render
`render.yaml` defines one Node web service and manual deploys (`autoDeploy: false`). Review the Starter plan and region before creating the service. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` as secrets/environment values. HTTPS is required in production.

## Supabase migration
Apply `supabase/migrations/20261228100000_lead_broadcast_core.sql` to the existing Tikora project only after review. It creates feature-prefixed tables and a private Storage bucket. It does not alter existing personal contacts, profiles, calls, wallets or Auth records.

Initial import is limited to 500 valid rows per transaction. Background batch jobs and telephony are not yet implemented.
