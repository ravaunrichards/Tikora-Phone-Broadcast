# TIKORA Lead Broadcast

A planned, independently implemented lead-management and voice-broadcast dialer. The goal is a professional desktop-first campaign system with a secure web management layer—not a repackaged copy of Lead King.

## Reference inspection (2026-12-28)
Lead King Phone Broadcast v.24 was open on the owner's Windows desktop. Its visible UI included a lead grid and counters; VoIP credentials and server settings; an introduction recording; a voicemail prompt and storage selector; five additional recorded-message slots; two transfer destinations with keypad keys; a schedule panel; and Start/Stop/Play controls. The screen showed **Offline** and zero leads/calls at inspection time. No call was placed and no setting was changed.

The supplied guide describes a tab-separated call-list import, keypad actions, voicemail recording, email notification, force-hang-up duration and call outcomes: Dialed, Transfer, Left Message, Completed, OptOut and Error.

## Product scope
- Bulk lead import, validation, deduplication, segmentation and campaign assignment.
- Campaign scheduling, pacing, provider capacity limits, pause/resume and emergency stop.
- Secure SIP/provider profiles and credential vault references.
- Separate Introduction Message, reusable Recorded Messages, Voice Mail Prompt and incoming Voice Mail Recordings.
- Keypad/DTMF actions, provider-validated call transfer, call logs and analytics.
- Consent evidence, do-not-call screening, opt-out suppression and jurisdiction-specific rules.

## Important licensing and visibility warning
The supplied Lead King EULA identifies its software and associated materials as proprietary, restricts transfer of software rights, and prohibits reverse engineering/decompilation/disassembly. Do not copy, modify, decompile or redistribute Lead King executables, DLLs, SDK binaries, installers, manuals, sample recordings or artwork. TIKORA must use original code/assets and properly licensed provider interfaces.

GitHub currently reports this repository as **public**. It already contains legacy vendor files at the root. Review their redistribution rights and repository visibility before further public distribution. This commit does not move, delete or duplicate those files.

## Security baseline
Never commit SIP passwords, API tokens, private keys, email passwords, customer lead lists or production recordings. Use secret-store references and placeholder-only examples. Test with synthetic leads and mocked/sandbox providers. A campaign must pass consent, suppression, local-time, provider-capacity and opt-out checks before dialing.

## Status
This commit establishes repository organization, reference notes, an architecture proposal and delivery gates. It does not claim that the dialer engine, SIP integration, bulk calling, transfer, voicemail or production deployment is implemented or verified.
