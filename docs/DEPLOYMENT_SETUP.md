# Deployment Setup

## Current preview
- URL: https://tikora-lead-broadcast.onrender.com
- Render service: `srv-dcp3snh42hec738iupeg`
- Region: Virginia
- Plan: Free preview; automatic deploys disabled.
- Live deployment `dep-dcp3so142hec738iuqpg` succeeded.
- Health check: `/api/health`.

The free tier is for preview only. Render documents that free web services spin down after 15 minutes without inbound traffic and take about a minute to start again. They are not suitable for production. The current Render pricing lists the smallest paid web compute at US$7/month. Obtain approval before upgrading or incurring recurring costs.

## Runtime
Node.js 26.15.1 and npm. The application uses built-in Node HTTP/fetch and has no runtime npm dependencies.

## Environment
Copy `.env.example` to `.env` locally and set:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

Use the existing TIKORA Supabase project. This application uses a publishable key only; never configure a service-role or secret key in the browser or web service.

## Local run
```sh
npm ci
npm run check
npm test
npm run build
npm start
```
Open `http://localhost:3000`; health endpoint: `/api/health`. The start script loads the local `.env` file when present.

## Render service configuration
The checked-in `render.yaml` matches the free preview deployment, with auto-deploy disabled. Review the plan and region before changing it. Configure `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` as service environment variables. Render terminates HTTPS at the edge and passes the assigned port to the Node process.

## Supabase migration
Applied to the existing Tikora project as migration `lead_broadcast_core`, database version `20261228104653`. Source file: `supabase/migrations/20261228104653_lead_broadcast_core.sql`.

It creates feature-prefixed tables and a private Storage bucket; it does not alter existing personal contacts, profiles, calls, wallets or Auth records. Migration metadata, eight tables with RLS, the security-invoker eligibility view, and private bucket status were verified after application.

## Scope limits
Initial imports are limited to 500 valid rows per transaction; background imports are not implemented. Telephony, live call control, message delivery, call transfer, voicemail, live scheduling and campaign launch are not available. Live calling is deliberately disabled.
