# Security — TIKORA Lead Broadcast

This first implementation supports authenticated lead workspaces, contact management, CSV/TSV imports, append-only consent evidence, durable suppression and draft campaigns. It deliberately has **no provider connection, campaign launch endpoint or live dialer**.

- Browser and API use the existing TIKORA Supabase project and a publishable key only.
- Each protected API request is verified against Supabase Auth `/auth/v1/user`.
- Every feature table is protected by RLS and owner-scoped `auth.uid()`; relational composite keys prevent cross-workspace references.
- Consent and suppression records are append-only through this application. Imports never create consent.
- The storage bucket is private and owner-folder scoped.
- Never commit service-role keys, provider credentials, real leads, voicemail, recordings or consent artifacts.
- Configure hosting rate limits, HTTPS, backup, retention and incident response before production use.
- Live calling must remain disabled until the provider adapter, per-market policies, suppression recheck, local-time enforcement, pacing, opt-out, recording notices, pause/stop and global emergency stop pass sandbox and qualified legal review.

The inherited repository contains vendor and reference files whose redistribution rights have not been cleared. This feature's code does not depend on them; repository visibility/licensing review remains necessary. Existing files have not been removed.
