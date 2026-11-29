# SECOND LIFE AI

A QuAI Labs proof-of-concept workstream built on the supplied Energy-System-Optimizer repository for RENEW-BOOSTER Strand A, Challenge 3 (industrial battery second-life use).

## What changed
- Preserved the existing BESS optimiser and simulation engine.
- Added a new `Second-life Assessment` navigation item and route at `/second-life`.
- Added an initial battery data intake and preliminary screening page.
- Added export of the entered assessment as JSON.
- Added project documentation, challenge mapping, gaps, data requirements, validation boundaries and PoC plan in `docs/SECOND-LIFE-AI-RENEW-BOOSTER-PLAN.md`.

## Run locally
From the repository root:
```bash
pnpm install
pnpm --filter @workspace/bess-optimizer dev
```

## Important limitations
The new page is a scaffold for PoC development. Capacity retention is calculated as measured capacity / nominal capacity. It is not a certified State of Health (SOH) diagnosis, remaining useful life (RUL) estimate, safety assessment or approval for repurposing. No battery-health ML model or BMS connector has been implemented.

The existing BESS engine simulates energy-storage operation and economics; it does not, by itself, diagnose battery degradation.

## Main project identifiers
- Applicant: QuAI Labs
- PIC: 862526620
- Working title: SECOND LIFE AI
- Challenge: Estabanell Impulsa — Second-life use of industrial batteries
