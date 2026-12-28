# Implementation Roadmap

## Phase 0 — Repository and rights
Review existing vendor files and repository visibility; confirm licensed SDK/API boundaries; add secret scanning and branch protection.
**Exit:** approved product boundary and no unresolved redistribution assumptions.

## Phase 1 — Product/data contracts
Define lead, consent, campaign, message, provider, call-event and transfer schemas; import mapping; roles; audit and retention.
**Exit:** reviewed schemas and acceptance tests.

## Phase 2 — Lead management
Build staged bulk import, international normalization, deduplication, segmentation, suppression and exports.
**Exit:** large synthetic imports pass and suppressed leads cannot enter a live queue.

## Phase 3 — Audio workflows
Build introduction, additional messages, voicemail prompt and incoming voicemail as separate managed resources.
**Exit:** playback and access tests pass.

## Phase 4 — Provider/dialer foundation
Select a licensed provider; implement vault references, sandbox diagnostics, durable queue, state machine, pacing, pause/resume and stop.
**Exit:** sandbox lifecycle passes; production calling remains disabled.

## Phase 5 — Transfer and scheduling
Implement provider-validated DTMF transfer, recipient-local time windows, schedules and secure notifications.
**Exit:** end-to-end provider tests pass.

## Phase 6 — Operator applications and reports
Build desktop workspace, web management, progress, outcomes, analytics and audit views.
**Exit:** authorization and usability checks pass.

## Phase 7 — Readiness
Run security, load, soak, failover, backup/restore and compliance tests; complete legal/provider/operations approvals.
**Exit:** signed readiness review and controlled pilot authorization.
