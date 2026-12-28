# TIKORA Lead Broadcast — Proposed Architecture

**Status:** proposed; provider and implementation stack remain to be selected.

## Components
1. Operator desktop application and web management.
2. Lead service for staged imports, normalization, deduplication, segmentation, consent and suppression.
3. Campaign service for approvals, audiences, schedules and pacing.
4. Durable call queue and bounded dialer workers.
5. SIP/provider adapters for authentication, call control, DTMF, transfer and provider events.
6. Media service for approved messages and protected voicemail.
7. Event/reporting service for immutable call history and metrics.
8. Admin/security layer for roles, secret references, audit and retention.

## Call lifecycle
Suggested states: queued, eligibility_check, ready, dialing, ringing, answered, playing_message, awaiting_keypad, transferring, recording_voicemail, completed, opted_out, failed and cancelled. Every transition needs a timestamp, campaign/lead reference, provider correlation ID and reason code. Use idempotency keys for webhook retries.

## Large lead lists
Accept CSV/TSV/XLSX through staged background imports. Validate headers, encoding, row count and phone format; normalize to E.164 with country context; deduplicate; show rejected rows; process in chunks; expose progress. Bound concurrency by provider capacity and apply backpressure.

## Message resources
Keep four resource types separate: Introduction Message; reusable Recorded Messages; Voice Mail Prompt; and incoming Voice Mail Recordings. Store owner, language, format, duration, checksum, approval, version and retention metadata.

## Transfer
A route includes destination, campaign scope, DTMF trigger, provider capability, timeout, fallback and event trail. Validate attended/unattended transfer behavior in a sandbox; do not assume every provider supports blind transfer.

## Reliability and security
Use durable queues, bounded retries, circuit breakers, dead-letter handling, pause/resume and an emergency stop. Keep credentials in a vault and only store secret references in the database. Encrypt lead/recording data, enforce least privilege, redact logs and audit exports and recording access.
