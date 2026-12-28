# TIKORA Lead Broadcast

Original TIKORA lead management and voice-campaign operations platform. The first deployed application foundation uses the existing Tikora Supabase Auth project with a dedicated `lead_broadcast_*` data model.

## Preview
[Open TIKORA Lead Broadcast](https://tikora-lead-broadcast.onrender.com)

This is a **free preview deployment**, not production hosting. The Render Free service spins down after inactivity. See [Deployment Setup](docs/DEPLOYMENT_SETUP.md).

## Implemented foundation
- Authenticated workspaces using existing TIKORA identity.
- Owner-isolated lead contacts and audit records.
- CSV/TSV import preview and transactional imports (up to 500 valid rows).
- Legacy 12-column mapping and preservation of unknown source fields.
- Explicit voice-consent evidence and durable number suppression.
- Draft campaign creation and a compliance eligibility view.
- Responsive operator interface and CI verification.

**Live calling is deliberately disabled.** No SIP/provider connection, campaign launch endpoint, outbound queue or call placement is included yet.

## Documents
- [Master Product Blueprint](docs/MASTER_PRODUCT_BLUEPRINT.md)
- [Implementation Status and verification](docs/IMPLEMENTATION_STATUS.md)
- [Deployment Setup](docs/DEPLOYMENT_SETUP.md)
- [Security](SECURITY.md)
- [Reference analysis](docs/REFERENCE_ANALYSIS/LEAD_KING_V24_OBSERVED_BEHAVIOR.md)

## Development
```sh
npm ci
npm run check
npm test
npm run build
npm start
```

Lead King is a workflow reference only. TIKORA uses original code, schemas and interface. Never copy proprietary binaries, SDKs, manuals or recordings.
