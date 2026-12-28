# Repository Structure

Numbered top-level folders separate product management, leads, dialing, VoIP, audio, transfers, scheduling, analytics, integrations, compliance, applications, testing and operations. Each managed folder has a README describing its scope.

| Folder | Responsibility |
|---|---|
| 01_Project_Management | Charter, roadmap, decisions, releases |
| 02_Lead_Management | Imports, validation, lists, suppression |
| 03_Dialer_Engine | Campaigns, queues, sessions, pacing |
| 04_VoIP_Settings_And_Credentials | SIP/provider profiles and secret references |
| 05_Introduction_Message | Primary campaign introduction |
| 06_Recorded_Messages | Reusable prerecorded message slots |
| 07_Voice_Mail_Message | Voicemail prompt and inbound recordings |
| 08_Call_Transfer | Destinations, DTMF and provider compatibility |
| 09_Scheduling | Campaign times, timezones and quiet hours |
| 10_Call_Logs_And_Analytics | Events, reports and exports |
| 11_Integrations | SIP/media, CRM and notifications |
| 12_Admin_And_Security | Access, audit and key management |
| 13_Compliance_And_Consent | Consent, DNC, opt-out and local rules |
| 14_Desktop_Application | Operator desktop UI and packaging |
| 15_Web_Management | Dashboard and campaign management |
| 16_Testing_And_Quality | Unit, integration, load and resilience tests |
| 17_Deployment_And_Operations | Environments, monitoring and recovery |
| 18_Original_Assets | TIKORA-owned branding, audio and UI |
| 19_Reference_Archive | Observations only; no vendor binaries |

Use descriptive PascalCase names, placeholder-only templates, synthetic fixtures and numbered ADRs/migrations. Never put secrets or production lead/recording data in Git.
