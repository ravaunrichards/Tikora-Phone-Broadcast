# TIKORA Lead Broadcast — Master Product Blueprint

**Document status:** consolidated product and engineering blueprint  
**Reference inspection date:** 2026-12-28  
**Implementation status:** planning and repository documentation; this document does not claim that a dialer, provider connection, or production campaign system has been implemented.

## 1. Product vision

TIKORA Lead Broadcast is an original, premium, voice-first lead engagement and campaign operations platform. It should combine the practical workflow observed in Lead King Phone Broadcast v.24 with a modern lead workspace, controlled campaign orchestration, reliable provider integrations, strong consent controls, useful reporting, and a polished desktop-first experience with responsive web administration.

The objective is not to reproduce Lead King's code, binaries, SDK, artwork, recordings, or proprietary implementation. Lead King is a workflow reference only. TIKORA must have its own architecture, source code, design system, data model, media, and properly licensed provider integrations.

**Product promise:** operators can organize eligible contacts, prepare approved voice experiences, schedule controlled campaigns, monitor every call, handle keypad choices and transfers, review voicemail, and understand outcomes from one well-governed workspace.

## 2. Product principles

1. **Consent before contact.** An explicit eligibility service must approve each recipient immediately before a call is released to a provider.
2. **Human control.** Campaigns require review and an authorized launch action. Pause, stop, and global emergency-stop controls must remain available.
3. **Provider independence.** SIP/CPaaS differences belong in adapters and capability profiles, not in campaign business logic.
4. **Accurate records.** Every import, consent change, call attempt, keypad action, transfer, recording, export, and administrative change must be attributable and auditable.
5. **Privacy by design.** Collect the minimum necessary data, protect credentials and recordings, restrict access, and apply retention/deletion policies.
6. **Original TIKORA implementation.** Recreate useful product outcomes, not the vendor's protected expression or internal implementation.
7. **Progressive delivery.** Build and verify a safe foundation before enabling live calling. No production dialling until provider, legal, security, and operational gates pass.

## 3. Reference application findings

The following items were observed in the running Lead King Phone Broadcast v.24 desktop interface or documented in the local vendor ReadMe. They are reference findings, not implementation requirements that TIKORA must copy exactly.

### 3.1 Operator and connection workspace

The inspected application showed an Offline connection state, lead and called counters, a calling-process/status area, a lead grid, and Start, Stop, Play Msg, Open, and Save controls. At inspection time there were zero leads and zero calls. No test call was made and no setting was changed.

TIKORA recommendation: replace a cramped single-form workflow with a clear campaign command center showing provider health, eligible audience size, campaign state, calls in progress, completion outcomes, suppression totals, recent errors, and an always-visible pause/stop control.

### 3.2 VoIP settings and credentials

The reference UI exposed configuration open/save and Test VoIP controls, plus file name, display name, username, register name, password, server, port, extension, force-hang-up duration, a US-call option, prepend-number field, and a recorded-message storage location.

TIKORA recommendation:
- Support multiple named provider connections and tenant/workspace ownership.
- Store secrets in a managed secret store; the application database holds secret references only.
- Provide a masked credential editor, connection diagnostics, capability discovery, provider status, and test-mode indicators.
- Support provider hostnames, proxies, regions, failover and multiple endpoints where the chosen provider supports them. Do not inherit the reference application's single-server/no-proxy limitation.
- Treat national dialing prefixes and caller-ID rules as country-specific configuration, not as a hidden global prepend string.
- Make call timeouts configurable within safe product limits and record the selected policy with each campaign.

### 3.3 Introduction message

The reference application had Open, Play, Stop, a replay keypad selection, an opt-out keypad selection, and a message path.

TIKORA recommendation: build a message studio with upload, preview, waveform, duration, language, voice/brand metadata, version history, approval state, campaign binding, playback tests, and keypad-flow simulation. The initial message should clearly identify the caller and purpose where required and make the opt-out path understandable and usable.

### 3.4 Additional recorded messages

Five separate message slots were visible, each with Open, Play, Stop, a file path, and a keypad selection.

TIKORA recommendation: support reusable, named message blocks and branching call flows rather than a hard-coded five-slot limit. Keep a simple five-slot compatibility preset for users migrating from the reference workflow. Each keypad option must have a unique, validated action and a clear fallback for invalid or timed-out input.

### 3.5 Voice-mail prompt and received voicemail

The reference UI exposed an audio prompt, Play/Stop, a keypad selection, an opt-out key, and a Send Email Notice option. The guide says incoming voicemail is stored in a selected folder and that email notification may include called-party information and a WAV attachment.

TIKORA recommendation:
- Keep the voicemail prompt separate from incoming voicemail recordings.
- Provide a secure voicemail inbox with filters, playback, download permissions, notes, assignment, disposition, and retention controls.
- Notify users with a secure authenticated link by default, not an attached recording. Make attachments an explicit, policy-controlled exception.
- Apply role-based access and an audit record to every recording playback, download, export, or deletion.
- Make recording notices and recording permission requirements configurable by the applicable market.

### 3.6 Call transfer

The reference interface showed two transfer destinations, each with a destination number and keypad trigger. The guide warns that transfer support depends on the VoIP provider and specifies blind/unattended transfer as a vendor compatibility requirement.

TIKORA recommendation:
- Support named routing destinations, multiple routes, business hours, queues, fallback destinations, transfer timeouts, and optional attended transfer where the provider supports it.
- Use provider capability profiles; do not assume blind transfer is available.
- Validate destination numbers, ownership/authorization, permitted markets, and provider permissions before a campaign can use a route.
- Record the initiating keypad action, route selected, provider result, transfer duration, and failure reason.

### 3.7 Schedule and operator controls

The reference UI showed Enable Schedule, Start Schedule, Start Date, Start Time, Stop Time, AM/PM, and Start/Stop controls. The guide states the start date/time must be in the future.

TIKORA recommendation: use explicit workspace and recipient time zones, a calendar preview, permitted contact windows, holidays, campaign expiration, quiet hours, schedule conflict warnings, daylight-saving handling, and an approval/launch confirmation. The scheduler must re-check eligibility at actual dial time, not rely only on the audience preview.

### 3.8 Lead grid and legacy import

The reference grid displayed Phone, Company, City, ST, Zip, ContactName, SICDescription, SICCode, DateDialed, Action, RecordedMessage, and CallLog, along with three additional columns described by the vendor guide as Undefined1, Undefined2, and Undefined3.

The guide describes a 15-column, tab-separated file. The supplied sample file header contains 12 named columns and does not include the three undefined fields. TIKORA must therefore support:
- A guided CSV/TSV/XLSX import with header detection, preview, field mapping, encoding checks, row-level validation, and duplicate review.
- A compatibility mapping for the 12 named columns.
- Optional preservation of extra legacy columns as unmapped/custom source fields until the operator maps or discards them.
- A rejected-row report with precise reasons; never silently drop rows.
- Chunked background processing with progress and resumable failure handling.
- Country-aware phone parsing and E.164 normalization using an explicitly selected/default country context.
- Import provenance, source file fingerprint, uploader, timestamp, and mapping version.

Do not assign business meaning to Undefined1–Undefined3 without further evidence.

### 3.9 Legacy call outcomes

The vendor guide describes these outcomes:
- **Dialed:** phone rang until the force-hang-up threshold.
- **Transfer:** recipient selected the call-transfer option.
- **Left Message:** recipient left a voicemail message.
- **Completed:** call was answered and the introduction message played.
- **OptOut:** prospect pressed the opt-out key.
- **Error:** invalid phone number.

TIKORA should retain these as migration labels while using a richer typed outcome model. For example, a provider/network failure, busy signal, no answer, voicemail, recipient opt-out, transfer success, transfer failure, completed playback, cancellation, and compliance suppression should not all be collapsed into a generic Error.

### 3.10 Reference file and audio-format notes

The vendor guide says WAV or MP3 is accepted and describes 8 kHz, 32-bit mono audio. The two sample WAV assets inspected separately were 8 kHz, mono, 16-bit PCM. This is a source inconsistency; TIKORA should not enforce either value as an unverified universal rule.

Recommended approach: retain the original upload, validate the source, generate provider-specific telephony renditions using a tested transcoding pipeline, and show the actual derived format and duration. Use a standard internal audio pipeline and validate codecs with each provider.

## 4. Recommended feature set

### 4.1 Lead and contact management
- Contact profiles with phone numbers, organization, name, location, custom fields, tags, notes, source, owner, and activity timeline.
- Multiple phone numbers per contact with type, verification, country, and preferred number.
- Lists, saved filters, dynamic segments, deduplication, merge review, import history, bulk actions, and exports.
- Contact-level and number-level consent records with source, scope, purpose, timestamp, notice version, evidence reference, and expiry/revocation state.
- Global and workspace suppression controls that cannot be bypassed by ordinary imports or campaign duplication.

### 4.2 Campaign builder
- Draft, review, approved, scheduled, running, paused, stopped, completed, and archived states.
- Audience selection with a live eligibility estimate and exclusion breakdown.
- Message-flow designer for introduction, repeat, opt-out, additional message, voicemail prompt, keypad options, transfer, and end-of-call actions.
- Campaign ownership, reviewer approvals, budget/capacity controls, time windows, attempt policies, frequency caps, and expiry.
- Pre-launch checklist and simulation using synthetic numbers before any live provider action.

### 4.3 Dialer and call operations
- Durable queue, controlled worker concurrency, per-provider limits, pacing, backpressure, retry policy, idempotency, and dead-letter handling.
- Real-time campaign monitoring with pause/resume/stop and global emergency stop.
- A state machine with timestamps, provider correlation IDs, retry lineage, and detailed reason codes.
- Per-number attempt caps and suppression rechecks immediately before provider submission.
- No automatic redial of opted-out, suppressed, invalid, or unresolved-consent contacts.

### 4.4 Provider and SIP management
- Provider profiles with credential references, regions, caller IDs, allowed destinations, capabilities, rate limits, health, and connection test history.
- A normalized adapter interface for call start, call control, DTMF input, media playback, recording, transfer, hang-up, and provider events.
- Webhook signature validation, replay protection, correlation IDs, provider event normalization, and reconciliation jobs.
- Sandbox/test credentials and synthetic test destinations separated from production.
- Provider compatibility matrix and operational runbooks.

### 4.5 Media and message management
- Original media library, derived renditions, waveform preview, format/duration validation, loudness checks, versioning, languages, approvals, campaign reuse, and deletion/retention.
- Separate resource types for introduction, reusable message blocks, voicemail prompts, and incoming voicemail.
- Optional text transcripts and searchable notes only when recording/transcription is permitted and access is controlled.
- No vendor sample media or proprietary recordings in TIKORA's shipped assets.

### 4.6 Transfer, voicemail and notifications
- DTMF menu simulator, transfer route management, capability-aware fallback, and detailed disposition.
- Voicemail inbox with team assignment, notes, playback controls, secure sharing, retention, and access audit.
- Email/in-app notifications with tenant templates, sender verification, retry visibility, and secure links.
- Notification preferences and no attachment of sensitive media by default.

### 4.7 Analytics and operational reporting
- Live campaign dashboard: total audience, eligible, excluded, queued, in progress, completed, opt-outs, transfers, voicemail, failures, and stopped.
- Outcome rates, attempt trends, provider health, average call duration, media completion, transfer success, and import quality.
- Breakdowns by campaign, list, provider, time zone, region, message version, and date.
- Export controls, field-level redaction, access audit, and retention-aware reports.
- Metrics must distinguish attempted, connected, answered, message completed, transferred, and opted-out; do not report them as equivalent.

### 4.8 Admin, teams and security
- Multi-tenant workspaces with owner, admin, campaign manager, operator, analyst, and read-only roles.
- Least-privilege permissions for imports, provider credentials, campaign approval/launch, voicemail, exports, recordings, and billing.
- SSO integration path with TIKORA identity, while keeping Lead Broadcast data and permissions isolated by tenant/workspace.
- Session security, MFA support, signed webhooks, secrets management, encryption, audit logs, rate limiting, abuse monitoring, backups, and incident controls.
- Admin settings for retention, permitted markets, approved providers, concurrency, retry limits, and emergency suspension.

### 4.9 Premium experience recommendations
- Desktop-first command center with clear navigation and dense-but-readable tables; responsive layouts for tablet and mobile monitoring.
- Saved operator workspaces, customizable columns, filters, keyboard shortcuts, bulk selection, and light/dark themes.
- Helpful empty states, guided setup, context-sensitive validation, live progress, searchable activity, and accessible controls.
- Multi-language message catalog and interface localization.
- AI-assisted summaries, campaign copy suggestions, translation drafts, and call/voicemail summaries only where lawful and permitted. AI must never invent consent, override suppression, approve a campaign, or initiate an unreviewed call.
- Future integrations: CRM, webhooks, API, email systems, and separately consented SMS channels. Keep voice as the first-class core and do not bundle unrelated channels into voice consent.

## 5. Recommended application experience

### Main navigation
1. Overview
2. Leads
3. Lists & Segments
4. Campaigns
5. Message Studio
6. Voicemail Inbox
7. Transfers & Routing
8. Provider Connections
9. Schedules
10. Reports & Analytics
11. Automations
12. Integrations & API
13. Team & Permissions
14. Compliance Center
15. Settings & Audit

### Campaign command center
The campaign detail screen should provide:
- Status and eligibility gate.
- Planned audience, eligible count, exclusions, and reasons.
- Provider readiness and capacity.
- Current queue, active calls, pacing, and progress.
- Live outcome stream and error grouping.
- Prominent pause, stop, and global-stop status.
- Message-flow preview and approved version.
- Operator activity and audit timeline.

### Lead detail
Show identity and organization, normalized numbers, source and tags, consent evidence, suppression state, campaign history, call history, notes, and data-rights actions. A lead marked suppressed must be visually unmistakable and excluded from every normal campaign selection.

## 6. Recommended technical architecture

**Recommended direction, subject to implementation review:**
- **Identity:** reuse TIKORA's supported identity/SSO provider where appropriate, with dedicated workspace authorization and tenant-scoped data access.
- **Database:** PostgreSQL with tenant-aware schema design, row-level security, migrations, indexes, and immutable event/audit records.
- **Application:** web management console plus a desktop-friendly operator workspace. A desktop shell can be considered after the web workflow is stable.
- **Backend:** authenticated API and domain services for contacts, consent, campaigns, media, providers, call sessions, reporting, and administration.
- **Workers:** durable queue workers for imports, campaign dispatch, call events, notifications, and reporting. Worker concurrency must be bounded and observable.
- **Telephony:** provider adapter boundary for SIP/CPaaS; keep call state and campaign logic provider-neutral.
- **Media:** protected object storage for original uploads, renditions, and voicemail; signed, short-lived access links.
- **Hosting:** align with the existing TIKORA deployment platform where operationally appropriate. Separate web/API/worker processes and environments; do not expose provider secrets to the browser.
- **Observability:** structured logs, metrics, traces, provider correlation IDs, alerts, queue-age monitoring, and incident runbooks.

### Core domain records
At minimum define: Workspace, Membership, Role, Contact, ContactNumber, LeadSource, List, Segment, ImportJob, ImportRowIssue, ConsentRecord, SuppressionEntry, Campaign, CampaignAudienceSnapshot, MessageAsset, MessageVersion, MessageFlow, ProviderConnection, ProviderCapability, CallerId, CallJob, CallSession, CallEvent, KeypadAction, TransferRoute, VoicemailRecording, Notification, AuditEvent, RetentionPolicy, and JurisdictionPolicy.

### Call lifecycle
Suggested states: created, eligibility_check, suppressed, queued, ready, submitted, ringing, answered, playing_media, awaiting_keypad, transferring, voicemail_recording, completed, opted_out, failed, expired, cancelled, and provider_unknown.

Every transition must include a timestamp, workspace, campaign, contact/number reference, attempt number, correlation ID, actor/source, and reason code. Webhook retries must be idempotent; provider events may arrive late or out of order and need reconciliation.

## 7. Mandatory safety and compliance gates

Before live calling is enabled:
- Capture campaign owner, purpose, recipient market, caller identity, and approved message.
- Verify and retain required consent evidence for the particular recipient, purpose, channel, and applicable jurisdiction.
- Screen global, workspace, campaign, and applicable external suppression sources.
- Re-check suppression immediately before each provider submission.
- Enforce recipient-local contact windows, holidays, frequency/attempt caps, and campaign expiry.
- Validate caller ID, disclosures, opt-out, recording and transfer behavior for the market and provider.
- Enforce an operator approval step and visible emergency-stop controls.
- Obtain qualified legal review for each target market; this blueprint is an engineering baseline, not legal advice.

Opt-outs must apply immediately, be durable, and survive re-import, list copying, campaign cloning, and contact merges. Never infer consent from silence, a failed call, or an absent keypad response. Automated tests must use synthetic contacts and mocked/sandbox providers only.

## 8. Recommended delivery sequence and exit gates

### Phase 0 — Rights, repository and product boundary
Review vendor files and repository visibility, identify licensed provider interfaces, keep secrets/media out of source control, and formalize original-product boundaries.
**Exit:** rights/visibility review documented; no proprietary binary or unlicensed vendor asset is required by the implementation.

### Phase 1 — Product contracts and design
Approve product navigation, user roles, workflows, domain model, API contracts, import mappings, event codes, consent model, audit and retention rules.
**Exit:** reviewed contracts, wireframes, threat model, and acceptance tests.

### Phase 2 — Identity, workspace and lead foundation
Build authentication, tenant isolation, roles, contacts, lists, import staging, validation, normalization, deduplication, consent records, suppression and exports.
**Exit:** synthetic bulk import, data isolation, re-import suppression and audit tests pass.

### Phase 3 — Media and call-flow studio
Build original media management, audio validation/transcoding, introduction and reusable messages, voicemail prompts, keypad flow simulation, versioning and approvals.
**Exit:** provider test renditions and access/retention tests pass.

### Phase 4 — Provider adapter and sandbox dialer
Implement provider profiles, secrets references, health diagnostics, durable call queue, call state machine, event/webhook handling, pacing, pause/resume and emergency stop.
**Exit:** sandbox-only call lifecycle, retry, webhook replay and provider failure tests pass. Production calling remains disabled.

### Phase 5 — Scheduling, transfers and notifications
Implement recipient-local scheduling, capability-aware transfers, voicemail inbox, secure notifications, and jurisdiction configuration.
**Exit:** full synthetic workflow and provider sandbox transfer/recording tests pass.

### Phase 6 — Operator console, admin and analytics
Deliver campaign command center, lead workspace, admin, audit, reporting, exports, API/webhooks, accessibility and responsive behavior.
**Exit:** role-based end-to-end workflows, load tests and operator acceptance pass.

### Phase 7 — Production readiness and controlled pilot
Run security review, penetration testing, load/soak/failover, backup/restore, incident drills, legal/provider reviews, monitoring, and a limited authorized pilot.
**Exit:** signed readiness decision, support runbooks, approved provider/market scope, and rollback plan. No public live-calling launch without this gate.

## 9. Acceptance criteria

The product is not complete merely because screens render. The release must demonstrate:
- Tenant isolation and permission enforcement for every protected operation.
- Import correctness, clear rejected rows, duplicate handling, and scalable chunked processing.
- Suppression and consent gates cannot be bypassed through imports, APIs, retries, campaign cloning, or race conditions.
- Campaign pacing respects configured provider capacity and contact windows.
- Pause, stop, and global emergency stop take effect and are observable.
- Call events and provider webhooks are authenticated, idempotent, correlated, and recoverable.
- Media playback, keypad choices, voicemail, transfer, and fallback behavior pass provider-specific sandbox tests.
- Recordings and credentials are protected; access, exports, and deletion are audited.
- Dashboards reconcile against underlying event records.
- Backups restore successfully; alerts and operator runbooks are tested.
- No automated test places a real call or uses real customer data.

## 10. Known unknowns and items requiring confirmation

- The three legacy import columns named Undefined1–Undefined3 have no documented meaning in the inspected guide.
- The guide's 8 kHz/32-bit mono recommendation conflicts with the inspected sample WAV files, which were 8 kHz/16-bit PCM mono.
- The vendor's SIP/transfer constraints are specific to the vendor application and should not be treated as universal provider requirements.
- A production provider, country coverage, permitted use case, caller-ID setup, transfer capabilities, and contractual limits have not yet been selected or verified.
- The supplied VoIP settings file is a legacy vendor configuration format, not a TIKORA configuration contract. Do not import its credential fields directly into a new system.
- The installed vendor SDK observed on the desktop is 32-bit x86; no verified x64 SDK binary was supplied. Do not relabel or assume compatibility.
- The current repository is a documentation/organization baseline. No working dialer, live provider connection, transfer workflow, voicemail pipeline, or production deployment is claimed.

## 11. Final recommendations

1. Build the lead, consent, suppression, workspace, and audit foundation first. It protects every later feature.
2. Make the campaign command center the signature TIKORA experience: clear readiness, eligibility, pacing, provider health, progress, outcomes, and immediate controls.
3. Keep the system provider-neutral and select a provider only after a capability, market coverage, support, pricing, and compliance evaluation.
4. Use an original, reusable message-flow builder instead of copying fixed vendor slots; provide a five-slot compatibility preset only as an import convenience.
5. Treat voicemail and recordings as sensitive data with secure links, narrow permissions, explicit retention and auditable access.
6. Build migration compatibility for the vendor's named data fields, but never depend on undocumented columns or copy its SDK/binaries.
7. Keep production calling disabled until sandbox verification, qualified market/legal review, security review, and operational readiness are signed off.
8. Prioritize a reliable, professional core before adding AI, SMS, elaborate automation, or advanced predictive features. Add those as separately gated capabilities.

---
This blueprint is the consolidated source of truth for product scope and recommended direction. Implementation status must be updated against the phase exit gates with test evidence; planned features must never be presented as shipped.
