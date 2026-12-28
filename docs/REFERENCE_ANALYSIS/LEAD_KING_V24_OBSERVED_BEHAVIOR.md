# Lead King Phone Broadcast v.24 — Observed Reference

**Inspection date:** 2026-12-28  
**Evidence sources:** running desktop application inspected read-only; local vendor ReadMe.txt; sample call-list text; sample VoIP settings text; sample WAV metadata.  
**Purpose:** record reference workflows for an original TIKORA implementation, not authorize copying proprietary material.

## 1. Running application observation

The actual Windows desktop application was open during inspection. It showed Lead King Phone Broadcast v.24, with a Calling Process/status panel, lead grid and counters, VoIP settings, audio sections, transfer destinations, schedule controls, and Start/Stop/Play Msg/Open/Save controls. Status was Offline; Total Leads and Total Called were both zero. No calls were placed and no settings were changed.

## 2. Visible UI inventory

### VoIP settings and credentials
Configuration Open/Save and Test VoIP; file name; display name; username; register name; password; VoIP server; port; extension; Force Hang Up in Seconds; US-call checkbox; prepend number; recorded-message storage location.

### Introduction message
Open audio file, Play, Stop, replay keypad selection, opt-out keypad selection, and message path.

### Recorded messages
Five independent message slots, each with Open, Play, Stop, file path, and keypad selection.

### Voice-mail prompt and received recordings
Open audio prompt, Play/Stop, keypad selection to leave a message, opt-out keypad selection, and Send Email Notice option. The vendor guide says messages left by recipients are stored in a selected folder and email notices may include recipient information and a WAV attachment.

### Call transfer
Two destination rows, each with a phone-number field and a keypad trigger.

### Schedule
Enable Schedule, Start Schedule, Start Date, Start Time, Stop Time, AM/PM selection, and Start Schedule action.

### Lead grid and operator controls
Visible named columns: Phone, Company, City, ST, Zip, ContactName, SICDescription, SICCode, DateDialed, Action, RecordedMessage, CallLog. The guide documents three more fields: Undefined1, Undefined2, Undefined3. Counters included Total Leads and Total Called. Operator controls included Start, Stop, Play Msg, Open, and Save.

## 3. Vendor guide details

The guide's setup sequence covers loading a VoIP configuration, loading a call list, loading an introduction WAV, assigning replay and opt-out keypad keys, loading a voicemail prompt, setting a force-hang-up duration, selecting voicemail storage, configuring two call-transfer destinations, configuring a future start date/time and stop time, and configuring email notification credentials.

The guide states:
- Force Hang Up should be 10 seconds longer than the introduction-message length.
- The call schedule start date/time must be in the future.
- The legacy call list is a tab-separated text file and the guide recommends Excel for preparing it.
- Legacy phone numbers are entered in a 10-digit US format.
- The vendor says its VoIP provider must support blind/unattended transfer, supply SIP softphone credentials, avoid a proxy server, use one server, and support specified softphone products. These are vendor-specific requirements, not universal TIKORA requirements.
- The guide says audio may be WAV or MP3 and recommends 8 kHz, 32-bit mono.

## 4. Import schema discrepancy

The vendor guide claims 15 tab-separated columns:
1. Phone
2. Company
3. City
4. ST
5. Zip
6. ContactName
7. SICDescription
8. SICCode
9. DateDialed
10. Action
11. RecordedMessage
12. CallLog
13. Undefined1
14. Undefined2
15. Undefined3

The supplied sample file's actual header contains only the first 12 named fields. The three undefined fields are not present in the sample header and have no documented meaning. TIKORA should import/map the 12 known names and preserve extra columns as unmapped source data until a user chooses what to do with them. Do not invent semantics.

## 5. Legacy action codes

- **Dialed:** phone rang until the force-hang-up threshold.
- **Transfer:** recipient selected call transfer.
- **Left Message:** recipient left a voicemail message.
- **Completed:** call was answered and the introduction message was played.
- **OptOut:** prospect pressed the opt-out key.
- **Error:** invalid phone number.

TIKORA should preserve these meanings in a compatibility mapping while adopting richer typed call outcomes and reason codes.

## 6. Audio sample metadata and discrepancy

The two sample WAV files inspected separately were:
- Introduction sample: approximately 15.03 seconds, mono, 8 kHz, 16-bit PCM.
- Leave-your-message prompt: approximately 2.66 seconds, mono, 8 kHz, 16-bit PCM.

This conflicts with the guide's 8 kHz, 32-bit mono recommendation. TIKORA should validate and transcode uploads into provider-tested renditions rather than assume the vendor note is universally correct.

## 7. Files present in the vendor application folder

The inspected folder included the vendor executable, VoIP SDK DLL, sample VoIP settings, sample call list, sample audio files, AVI guide, ReadMe, EULA, installer, and third-party utilities. These were inspected only as reference materials. Do not copy vendor executables, SDK binaries, installers, manuals, recordings, artwork, or other proprietary assets into the TIKORA product or public repository without explicit redistribution rights.

The installed SDK DLL observed on the desktop was 32-bit x86. No verified 64-bit SDK was supplied; do not rename or claim the x86 file as x64.

## 8. TIKORA design decisions derived from the inspection

- Implement a new product with original code, UI, database model, assets, and licensed provider integration.
- Preserve the useful workflows: lead import, provider configuration, introduction, reusable messages, voicemail, DTMF, transfers, scheduling, call outcomes, and operator controls.
- Replace hard-coded limitations with provider capability profiles, reusable message blocks, multi-route transfers, country-aware number handling, and robust analytics.
- Treat the legacy 12-field sample as a compatibility import format, not the final schema.
- Keep consent and suppression as mandatory pre-dial gates; apply opt-outs immediately and durably.
- Store credentials in a managed secret store and protect voicemail/recordings with role-based access, audit and retention policies.

