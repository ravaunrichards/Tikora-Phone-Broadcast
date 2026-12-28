# TIKORA Lead Broadcast — Proposed Architecture

**Status:** proposed; no provider or production telephony integration has been selected or implemented.

## 1. Architectural direction

Build a provider-neutral, consent-first campaign platform with a desktop-first operator experience and a secure web administration layer. Reuse suitable TIKORA identity/SSO infrastructure where appropriate, but isolate Lead Broadcast tenant data, roles, secrets and policies. Hosting should align with the existing TIKORA platform only after service-level and telephony requirements are verified.

## 2. Logical components

1. Web management and operator console.
2. Identity, workspace, membership and authorization service.
3. Lead/contact service: import staging, normalization, deduplication, segmentation, consent and suppression.
4. Campaign service: audience snapshots, approval, message flows, schedules and pacing policies.
5. Durable dispatch queue and bounded dialer workers.
6. Provider adapter layer for SIP/CPaaS authentication, call control, DTMF, media, recording, transfer and provider events.
7. Media service for approved prompts, message blocks, renditions and protected voicemail.
8. Event/reporting service for immutable call history, metrics and reconciliation.
9. Admin/security service for secrets references, roles, audit, retention, jurisdiction policies and emergency controls.
10. Notification and integration service for email, in-app alerts, API clients and signed webhooks.

## 3. Provider adapter contract

Keep business logic independent of any one provider. A provider adapter should expose normalized capabilities and operations such as:
- Connection validation and health checks.
- Capability discovery: DTMF modes, media playback, recording, transfer types, caller-ID options, event/webhook support, geographic coverage and concurrency/rate limits.
- Start call, play media, receive keypad input, start/stop recording, transfer, hang up, and retrieve/reconcile call status.
- Webhook signature verification, replay protection, normalized event mapping and provider correlation.

Provider-specific requirements documented by Lead King (such as no proxy, one server, and blind-transfer support) are not universal TIKORA requirements. TIKORA should represent such differences in capability metadata and reject unsupported campaign actions before launch.

## 4. Core services and data boundaries

- **Workspace boundary:** every contact, list, import, consent, campaign, provider connection, media asset, call event, recording, report and audit event belongs to a workspace or explicitly approved platform scope.
- **Authorization boundary:** enforce permissions in backend APIs and database policies, not only in UI visibility.
- **Secrets boundary:** provider passwords, API keys, signing secrets and email credentials live in a managed secret store. Database rows contain references and metadata only.
- **Media boundary:** originals and derived files live in protected object storage; browser playback uses short-lived authorized URLs.
- **Event boundary:** append-only call/audit events are the source for reports; mutable status fields are derived projections.
- **Provider boundary:** provider webhooks are untrusted until signature, timestamp, correlation and replay checks pass.

## 5. Call lifecycle and event model

Suggested states: created, eligibility_check, suppressed, queued, ready, submitted, ringing, answered, playing_media, awaiting_keypad, transferring, voicemail_recording, completed, opted_out, failed, expired, cancelled, and provider_unknown.

Each transition records workspace, campaign, contact/number reference, attempt number, timestamp, source, provider correlation ID, idempotency key and reason code. Handle late and out-of-order provider events through reconciliation. Never assume a webhook arrives exactly once or in order.

## 6. Lead imports

Accept CSV, TSV and XLSX through staged background imports. Validate file size, encoding, headers, row count, data types and phone formats. Provide a mapping wizard, preview, duplicate review, row-level errors, chunked writes, progress, resumability, and downloadable rejected-row reports.

Compatibility behavior:
- Map the 12 named columns in the supplied sample.
- Accept the guide's three additional Undefined columns as optional unmapped fields.
- Preserve unknown source columns in an import staging/custom-field map only until an operator maps or discards them.
- Never infer consent from imported phone numbers or successful imports.
- Normalize numbers to E.164 only with explicit country context; retain original input and normalized form separately.

## 7. Media and voicemail

Keep these resource types distinct: introduction message, reusable recorded-message blocks, voicemail prompt, and incoming voicemail recordings. Record owner, workspace, language, source checksum, original format, derived rendition, duration, approval status, version and retention metadata.

Retain originals and generate tested provider renditions. The vendor guide's 8 kHz/32-bit note conflicts with inspected samples that were 8 kHz/16-bit PCM mono; use explicit format validation and provider-specific profiles instead of a single unverified hard-coded rule.

## 8. Transfer and routing

Model destinations as named routes with DTMF trigger, campaign scope, allowed markets, provider capability requirement, timeout, fallback, business-hours policy, and audit trail. Support attended or unattended transfer only when the chosen provider confirms it. Record each attempted route and its outcome.

## 9. Reliability and operational safety

Use durable queues, bounded retries, circuit breakers, provider-aware concurrency, backpressure, dead-letter queues, idempotent dispatch, pause/resume, campaign stop and global emergency stop. Re-check consent and suppression immediately before every provider submission. Automated tests use synthetic contacts and mocked/sandbox providers only.

## 10. Recommended stack direction (not yet locked)

- PostgreSQL for relational data and migrations.
- Existing TIKORA identity provider/SSO where appropriate, paired with tenant-aware authorization and row-level security.
- Protected object storage for media and voicemail.
- Separate web/API/worker processes and isolated development, staging, sandbox and production environments.
- Provider-neutral telephony adapter with a selected licensed SIP/CPaaS integration.
- Structured logging, metrics, traces, alerting, queue monitoring, provider correlation IDs and tested backup/restore.
- Keep secrets and telephony credentials strictly server-side.

