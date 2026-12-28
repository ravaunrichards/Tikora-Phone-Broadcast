# TIKORA Lead Broadcast

TIKORA Lead Broadcast is an original, planned lead-management and voice-campaign platform. It is intended to deliver a premium desktop-first operator experience and a secure web management layer, with stronger governance, provider independence, campaign visibility, and reporting than the legacy workflow used as a reference.

## Product blueprint

- **[Master Product Blueprint](docs/MASTER_PRODUCT_BLUEPRINT.md)** — consolidated product vision, inspected workflow inventory, complete feature scope, premium experience recommendations, architecture direction, safety gates, acceptance criteria, and final recommendations.
- [Reference analysis](docs/REFERENCE_ANALYSIS/LEAD_KING_V24_OBSERVED_BEHAVIOR.md) — read-only observations of Lead King Phone Broadcast v.24 plus documented import, setup, call outcome and audio details.
- [Architecture proposal](docs/ARCHITECTURE/TIKORA_LEAD_BROADCAST_ARCHITECTURE.md) — provider-neutral services, domain boundaries, call lifecycle, imports, media, transfer, security and reliability.
- [Calling guardrails](docs/SECURITY_AND_COMPLIANCE/CALLING_GUARDRAILS.md) — consent, suppression, time windows, opt-outs, capacity, recording and release controls.
- [Implementation roadmap](docs/ROADMAP/IMPLEMENTATION_PHASES.md) — phase gates and evidence required before live calling.

## Reference inspection (2026-12-28)

The running Lead King v.24 UI showed a lead grid and counters; VoIP settings; introduction recording; five additional recorded-message slots; voicemail prompt and storage; two transfer destinations; schedule controls; and Start/Stop/Play controls. The app showed Offline and zero leads/calls during inspection. No calls were placed and no settings were changed.

The vendor ReadMe describes a 15-column tab-separated call list, but the supplied sample header contains 12 named columns. It also recommends 8 kHz/32-bit mono audio, while the two sample WAV files inspected were 8 kHz/16-bit PCM mono. The TIKORA import and media workflows must explicitly handle these discrepancies instead of assuming undocumented behavior.

## Product scope

The product direction includes lead/contact management; country-aware imports; consent evidence and durable suppression; campaign builder and approvals; provider profiles and diagnostics; controlled call queues and pacing; introduction and reusable message studio; DTMF actions; voicemail inbox; capability-aware call transfer; recipient-local scheduling; analytics; team permissions; API/webhooks; audit, security and retention.

## Licensing and repository visibility

Lead King is a workflow reference only. Its EULA identifies its software and associated materials as proprietary and restricts reverse engineering/decompilation/disassembly and transfer of software rights. Do not copy, modify, decompile or redistribute Lead King executables, DLLs, SDK binaries, installers, manuals, sample recordings or artwork. TIKORA must use original code/assets and properly licensed provider interfaces.

The repository has previously been reported as public and contains legacy vendor-related files at the root. Review each file's redistribution rights and repository visibility before further public distribution. Do not assume that a file being present in the repository means it is cleared for redistribution. Existing files have not been deleted or modified as part of this documentation consolidation.

## Security baseline

Never commit SIP passwords, API tokens, private keys, email passwords, customer lead lists or production recordings. Use secret-store references and placeholder-only examples. Test with synthetic leads and mocked/sandbox providers. A campaign must pass consent, suppression, recipient-local time, provider-capacity and opt-out checks before dialing.

## Status

This repository remains a product organization and documentation baseline. It does not claim that the dialer engine, SIP integration, bulk calling, transfer, voicemail, analytics, or production deployment is implemented or verified. Follow the roadmap exit gates and attach test evidence as implementation progresses.
