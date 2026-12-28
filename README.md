# TIKORA Lead Broadcast

Original TIKORA lead management and voice-campaign operations platform. The first application foundation uses the existing Tikora Supabase Auth project with a dedicated `lead_broadcast_*` data model.

## Implemented foundation
- Secure user authentication against the existing TIKORA project.
- Owner-isolated workspaces and lead contacts.
- CSV/TSV import preview, legacy field mapping and transactional import (up to 500 valid rows).
- Explicit voice-consent evidence and durable number suppression.
- Draft campaign creation and a compliance eligibility view.
- Responsive operator interface and CI checks.

**Live calling is deliberately disabled.** No SIP/provider connection, campaign launch endpoint, outbound queue or call placement is included yet.

## Documents
- [Master Product Blueprint](docs/MASTER_PRODUCT_BLUEPRINT.md)
- [Implementation Status](docs/IMPLEMENTATION_STATUS.md)
- [Deployment Setup](docs/DEPLOYMENT_SETUP.md)
- [Security](SECURITY.md)
- [Reference analysis](docs/REFERENCE_ANALYSIS/LEAD_KING_V24_OBSERVED_BEHAVIOR.md)
- [Architecture](docs/ARCHITECTURE/TIKORA_LEAD_BROADCAST_ARCHITECTURE.md)

## Development
```sh
npm ci
npm run check
npm test
npm run build
npm start
```

Lead King is a workflow reference only. TIKORA uses original code, schemas and interface. Never copy proprietary binaries, SDKs, manuals or recordings.
