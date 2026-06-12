# Payer Intelligence & Risk Scoring Engine

This is a working product prototype of the payer intelligence engine blueprint. It uses synthetic provider data, explainable weighted scoring, peer anomaly heuristics, rule findings, graph relationship risk, financial leakage estimates, claim drilldowns, case workflow, upload support, and payer action recommendations.

## What is included

- Provider portfolio dashboard
- Provider category filters
- Performance score and risk score
- Final provider classification
- Claims quality, billing integrity, documentation, FWA, care outcome, and graph-risk pillars
- Rule-based findings and recommended payer actions
- Claim-level drilldown with export
- Six-month trend views
- Peer comparison charts
- Relationship graph visualization
- Financial leakage and recovery estimates
- Audit/SIU case creation with local persistence
- Configurable scoring weights
- JSON or CSV provider data upload
- Audit queue and case CSV exports
- Synthetic sample data that can be replaced with payer extracts

## Run

On Windows, double-click:

```text
start-engine.bat
```

Or from this folder:

```powershell
node server.mjs
```

Then open:

```text
http://localhost:8080
```

For another device on the same Wi-Fi, use the `Network URL` printed in the terminal window. Windows may ask whether to allow Node.js through the firewall; allow it for private networks if you want phone/tablet/other laptop access.

To validate the scoring engine:

```powershell
node scripts/smoke-test.mjs
```

## Upload data

Use `sample-provider-upload.csv` as a flat-file template. The app also accepts a JSON array shaped like `data/providers.js`.

Important CSV columns include:

- `id`, `name`, `specialty`, `region`, `providerType`, `claimVolume`
- Claims: `denialRate`, `duplicateClaimRate`, `authorizationMismatchRate`, `codingErrorRate`
- Billing: `avgBilledAmount`, `peerAvgBilledAmount`, `upcodingRatio`, `dmeBillingRatio`
- Documentation: `documentSupportScore`, `unsupportedProcedureRate`, `medicalNecessityScore`
- FWA: `auditFindingRate`, `relationshipRisk`, `suspiciousReferralNetwork`
- Outcomes: `readmissionRate`, `followUpAdherence`, `memberComplaintRate`
- Graph: `sharedMembersWithLab`, `sharedMembersWithPharmacy`, `sharedMembersWithDmeSupplier`

## Main files

- `index.html` - app shell
- `styles.css` - dashboard styling
- `data/providers.js` - synthetic provider data and scoring thresholds
- `src/scoring-engine.js` - scoring, rules, anomaly, graph risk, and recommendations
- `src/product-analytics.js` - claim drilldowns, trends, peers, graph, upload parsing, and exports
- `src/app.js` - dashboard rendering and filters
- `server.mjs` - local static server
- `start-engine.bat` - double-click Windows launcher
- `start-engine.ps1` - PowerShell launcher
- `scripts/smoke-test.mjs` - scoring engine smoke test
- `sample-provider-upload.csv` - upload template

## Production hardening checklist

- Replace synthetic data with payer provider, claims, authorization, payment, audit, complaint, outcome, document, and relationship data.
- Add provider identity resolution and peer group governance.
- Calibrate thresholds by specialty, region, provider type, patient complexity, and claim volume.
- Train supervised models on confirmed audit and recovery outcomes.
- Add document AI pipelines for OCR, NLP, and medical necessity evidence extraction.
- Add graph database or graph analytics service for provider-member-lab-pharmacy-DME network scoring.
- Add model governance, audit trails, fairness testing, explainability review, and SIU workflow controls.
