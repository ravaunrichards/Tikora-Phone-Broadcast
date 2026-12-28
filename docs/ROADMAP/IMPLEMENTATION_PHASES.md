# TIKORA Lead Broadcast — Implementation Roadmap

The roadmap is governed by the [Master Product Blueprint](../MASTER_PRODUCT_BLUEPRINT.md). Complete each phase's exit gate with evidence before enabling the next production capability. A planned feature is not complete merely because its UI exists.

## Phase 0 — Rights, repository and product boundary
Review vendor files and repository visibility; confirm licensed provider/API boundaries; keep vendor executables, SDKs, manuals, sample media, credentials and lead data out of product releases unless redistribution rights are established. Add secret scanning and branch protection.
**Exit:** documented rights and visibility review, approved architecture boundary, no proprietary binary dependency.

## Phase 1 — Product contracts and design
Approve workflows, navigation, roles, data schemas, API contracts, import mappings, call event codes, consent/suppression model, audit and retention rules, threat model and acceptance tests.
**Exit:** reviewed contracts and UI designs, with the 12-column sample / 15-column guide discrepancy explicitly handled.

## Phase 2 — Identity, workspace and lead foundation
Build authentication, workspace/tenant isolation, membership and permissions, contacts, lists, import staging, validation, country-aware normalization, deduplication, consent records, durable suppression, and exports.
**Exit:** synthetic bulk-import tests pass; tenant isolation is proven; suppressed contacts cannot re-enter through imports, merges, cloning or APIs.

## Phase 3 — Media and call-flow studio
Build original media management, source validation, provider-specific audio renditions, introduction, reusable message blocks, voicemail prompt, DTMF flow designer/simulator, versioning and approvals.
**Exit:** playback and format tests pass; media access, audit and retention policies are enforced.

## Phase 4 — Provider adapter and sandbox dialer
Select a licensed provider after capability and market review. Implement provider profiles, secret references, diagnostics, durable call queue, call state machine, webhook verification, event normalization, pacing, pause/resume, stop and global emergency stop.
**Exit:** sandbox-only lifecycle, failure, retry, webhook replay, idempotency and emergency-stop tests pass. Production calling remains disabled.

## Phase 5 — Scheduling, transfers, voicemail and notifications
Implement recipient-local schedules, contact windows, holidays, attempt caps, capability-aware transfer, transfer fallbacks, voicemail inbox, secure notifications and jurisdiction configuration.
**Exit:** complete synthetic workflows and provider sandbox tests pass, including unsupported-transfer behavior and fallback.

## Phase 6 — Operator console, administration and analytics
Deliver campaign command center, lead workspace, provider readiness, admin controls, audit views, reporting, exports, API/webhooks, accessibility, responsive layouts and operational runbooks.
**Exit:** role-based end-to-end workflows, dashboard reconciliation, load tests and operator acceptance pass.

## Phase 7 — Production readiness and controlled pilot
Run security review, penetration testing, load/soak/failover, backup/restore, incident drills, qualified legal review for each target market, provider approvals, monitoring and a limited authorized pilot.
**Exit:** signed readiness review, defined approved markets/use cases, support runbooks, rollback plan and pilot authorization.

## Global release gates
- No automated test places real calls or uses real customer data.
- No live campaign can bypass consent, suppression, local-time, provider-capacity or opt-out checks.
- Every call event and administrative action is traceable.
- Campaign pause/stop and global emergency stop are tested.
- Credentials are secret-store references, never source-controlled.
- Recording and voicemail access is permissioned, audited and retention-controlled.
- Production activation requires provider, legal, security and operations approval.
