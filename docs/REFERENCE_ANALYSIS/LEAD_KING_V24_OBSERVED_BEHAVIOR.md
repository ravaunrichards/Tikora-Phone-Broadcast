# Lead King Phone Broadcast v.24 — Observed Reference

**Inspection:** 2026-12-28; read-only desktop inspection plus supplied local ReadMe, sample TSV list and VoIP settings text.

## Visible modules
- Calling Process/status panel.
- VoIP Settings: file open/save/test; display name, username, register name, password, server and port; force-hang-up; US-call/prepend options; voicemail storage selector.
- Introduction Message: open/play/stop, replay keypad key and opt-out keypad key.
- Voice Mail Message Prompt: open/play/stop, leave-message keypad key, opt-out key and email-notice option.
- Recorded Message slots 1–5: open/play/stop and keypad selection.
- Call Transfer: two destination rows, each with a keypad key.
- Schedule: enable, start date, start time, stop time and start-schedule action.
- Lead grid: Phone, Company, City, ST, Zip, ContactName, SICDescription, SICCode, DateDialed, Action, RecordedMessage, CallLog and three undefined columns; total-lead and total-called counters.
- Operator controls: Start, Stop, Play Msg, Open and Save.

The UI displayed Offline and zero leads/calls during inspection. No calls were placed and no settings were changed.

## Legacy list and outcomes
The supplied example is tab-separated and contains ten illustrative rows. The guide describes 15 columns: Phone, Company, City, ST, Zip, ContactName, SICDescription, SICCode, DateDialed, Action, RecordedMessage, CallLog, Undefined1, Undefined2 and Undefined3. The legacy guide describes 10-digit US-style numbers; TIKORA should use country-aware validation and E.164 normalization.

Observed terminal outcomes: Dialed, Transfer, Left Message, Completed, OptOut and Error. TIKORA should map these meanings into typed event codes with detailed reason values.

## Interaction behavior
The introduction can be replayed by a keypad key; a separate key can opt out. A separate prompt invites voicemail. Five extra message slots can be assigned keypad selections. Transfer destinations are selected by keypad input. A configurable force-hang-up duration prevents calls remaining active indefinitely. Voicemail is stored in a selected location, and an email notice can be configured.

## TIKORA decisions
- Build an original product; do not copy or reverse-engineer Lead King.
- Keep introduction, optional recorded messages, voicemail prompt and received voicemail as separate resources.
- Store SIP credentials in a managed secret store, never in Git or lead-import files.
- Make consent, suppression and opt-out checks hard pre-dial gates.
- Use chunked imports, progress, deduplication and explicit rejected-row reports.
- Treat the legacy schema as an import mapping, not TIKORA's final data model.

## Licensing boundary
The supplied EULA says the vendor retains proprietary rights, restricts transfer of software rights and prohibits modifying, reverse-engineering, decompiling or disassembling the software. This document records observed behavior; it is not permission to copy vendor code, binaries, manuals or media.
