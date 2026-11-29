# SECOND LIFE AI — RENEW-BOOSTER Strand A / Challenge 3

**Applicant:** QuAI Labs (Spain)  
**PIC:** 862526620  
**Challenge owner:** Estabanell Impulsa  
**Call:** RENEW-BOOSTER Call 2, Strand A (challenge-driven)  
**Working title:** SECOND LIFE AI — AI-assisted assessment and optimisation for second-life industrial batteries

## 1. Starting point: verified existing functionality

The supplied Energy-System-Optimizer repository already contains a working BESS optimisation application. The accompanying QuAI Labs solution sheet describes:

- Main dashboard and recent simulations.
- Creation of new simulations.
- Scenario and comparative analysis modules.
- Comparison of load shifting, peak shaving and energy arbitrage.
- Annual savings, ROI, peak-reduction and self-consumption indicators.
- BESS charge/discharge and state-of-charge visualisations.
- A simulation engine and APIs for profiles, tariffs, simulations, scenarios and sensitivity analysis.

The original BESS optimiser remains in the codebase. The new Second-life Assessment page is an additional workstream, not a claim that battery diagnostics already exist.

## 2. Challenge need

Estabanell Impulsa's Challenge 3 seeks solutions that help:
1. Identify suitable second-life applications for industrial batteries.
2. Assess battery health and remaining useful life.
3. Establish a scalable and commercially viable battery repurposing model.

The project must connect the existing BESS simulation capabilities to these needs.

## 3. Proposed proof of concept

SECOND LIFE AI will extend the existing BESS software with a structured workflow:

### WP1 — Battery data intake and provenance
Capture asset identity, chemistry, manufacturer/model, first-life application, installation date, operating history, BMS data availability, test conditions and provenance.

### WP2 — Battery condition assessment
Develop a transparent assessment workflow using available test and operational data. The PoC may calculate capacity-retention indicators from measured and nominal capacity. A validated SOH or remaining-useful-life model must only be claimed after appropriate datasets, test protocols and specialist validation are available.

### WP3 — Second-life application matching
Compare battery characteristics with candidate stationary use cases, including commercial and industrial storage, renewable self-consumption, peak shaving, backup/UPS and microgrids. Suitability criteria and thresholds must be defined with technical experts and challenge-owner input.

### WP4 — BESS simulation and economic assessment
Reuse the existing BESS simulation engine to model selected second-life operating profiles and compare technical/economic scenarios. Include repurposing, diagnostics, transport, refurbishment, integration, monitoring and end-of-life assumptions when data is available.

### WP5 — Demonstration and validation
Demonstrate an end-to-end workflow using traceable test data. Document assumptions, limitations, test protocol, performance metrics and feedback. Real battery deployment is outside the scope unless separately validated and authorised.

## 4. What is already available vs. what remains to be built

| Capability | Status | Evidence / next action |
|---|---|---|
| BESS dashboard | Existing | Existing repository and solution-sheet screenshots |
| Simulation engine | Existing | `artifacts/api-server/src/lib/bess-engine.ts` |
| Load shifting / peak shaving / arbitrage | Existing | Existing BESS engine and UI |
| Economic indicators / ROI | Existing | Existing simulations |
| Scenario comparison | Existing | Existing scenarios module |
| Battery asset registry | To build | New assessment workflow |
| Battery passport / provenance fields | To build | Define data model and import format |
| BMS time-series ingestion | To build | Agree source formats and connectors |
| Capacity-retention calculation | Preliminary UI only | Validate test protocol and units |
| SOH estimation | Not implemented / unvalidated | Requires representative labelled datasets and expert validation |
| Remaining useful life (RUL) | Not implemented | Requires longitudinal operating/degradation data and validation |
| Safety assessment | Not implemented | Must be performed by qualified specialists; software is not a safety certification |
| Second-life application matching | To build | Define use-case constraints with battery experts |
| Repurposing business model | To develop | Cost, warranty, logistics, ownership and market assumptions |
| Industrial validation | Pending | Secure data access / validation pathway with Estabanell or another authorised operator |

## 5. PoC outputs and acceptance evidence

1. Battery data intake form and structured asset record.
2. Data-quality and provenance report.
3. Transparent capacity-retention indicator, clearly distinguished from certified SOH.
4. First version of second-life use-case comparison.
5. Reuse of the existing BESS simulation engine for selected scenarios.
6. Comparative technical/economic report.
7. Demonstration and validation report with assumptions and limitations.

Proposed measurable KPIs (final values to be set after data access is confirmed):
- Number of battery records processed.
- Percentage of records with complete minimum required fields.
- Number of second-life use cases compared per asset.
- Number of BESS scenarios simulated.
- Reproducibility of calculations from the same input data.
- Time required to generate an assessment report.
- Percentage of indicators traceable to source measurements or declared assumptions.

Do not invent numeric targets until the data scope and PoC test plan are agreed.

## 6. Data required

- Battery make, model, chemistry, serial/batch and nominal specifications.
- First-life application and installation/commissioning date.
- BMS exports: SOC, voltage, current, temperature, alarms and operating history.
- Cycle count and throughput, where available.
- Capacity test results with test protocol, temperature and discharge rate.
- Internal resistance / impedance measurements, with measurement method.
- Fault, maintenance and warranty history.
- Intended second-life use-case requirements.
- Cost assumptions: collection, transport, diagnostics, refurbishment, integration, monitoring and end-of-life handling.

## 7. Safety, regulatory and technical boundaries

- The software is a decision-support tool, not a battery safety certification.
- A simple capacity-retention ratio is not, by itself, a validated SOH estimate.
- Remaining useful life cannot be credibly predicted without appropriate degradation data and validation.
- Any battery testing, handling, transport, refurbishment and deployment must follow applicable requirements and be undertaken by qualified operators.
- Data access, ownership, confidentiality and permission to use industrial datasets must be documented.
- Regulatory requirements, including the EU Battery Regulation and relevant stationary storage safety requirements, must be checked by qualified specialists for the actual battery and use case.

## 8. Work plan (indicative three-week Stage 1 PoC)

| Period | Activity | Deliverable |
|---|---|---|
| Week 1 | Requirements, data schema, provenance, test protocol and baseline integration | D1 — Data model and assessment protocol |
| Week 2 | Assessment workflow, application comparison and BESS engine integration | D2 — Integrated prototype |
| Week 3 | Scenario demonstration, reproducibility checks, KPI measurement and reporting | D3 — Demonstration and validation report |

The final work plan must follow the grant agreement and official call instructions.

## 9. Funding and eligibility checks — do not assume

For Strand A Stage 1, the call information indicates €10,000 support and at least 20% private co-funding, with a target PoC maturity of TRL 6–7. The second stage is competitive and offers up to €50,000 with at least 40% co-funding for the selected SME per challenge, targeting TRL 8–9.

The co-funding must be a real private financial contribution; staff time, salaries and in-kind contributions do not replace the required cash contribution. Confirm the exact calculation base, evidence and payment conditions against the official call documents before submission.

**Important:** QuAI Labs previously indicated that it may not have the private cash required. This is a blocking eligibility issue until a credible and documented funding source is identified. Do not submit a declaration that is not true.

## 10. Evaluation narrative to address

### Excellence
- Explain the existing BESS prototype and what is genuinely new.
- Show feasibility within the PoC period.
- Describe the data and validation approach.
- Distinguish existing functions from planned development.

### Impact
- Explain how second-life deployment can extend useful battery service and support circularity.
- Connect the solution to European industrial resilience and clean-energy value chains.
- Describe the route to commercial deployment and measurable outcomes.

### Quality and efficiency of implementation
- Provide a realistic three-week plan, team roles, risks and mitigation.
- Justify each cost against an activity and deliverable.
- Show access to the required data, expertise and validation pathway.

## 11. Key risks and mitigation

| Risk | Mitigation |
|---|---|
| No access to real battery data | Secure written data access or an authorised dataset before claiming industrial validation |
| Inconsistent test conditions | Record protocols, temperature, discharge rate and measurement provenance |
| SOH/RUL overclaim | Keep outputs as screening indicators until independently validated |
| Safety / compliance uncertainty | Exclude safety certification from software scope; obtain qualified assessment |
| Insufficient co-funding | Verify cash source and evidence before submission |
| PoC scope too broad | Prioritise data intake, transparent screening, application comparison and BESS simulation |

## 12. Submission checklist

- [ ] Confirm SME eligibility and ownership / linked-enterprise data.
- [ ] Confirm PIC: 862526620.
- [ ] Confirm private co-funding availability and evidence.
- [ ] Verify the official Stage 1 budget template and eligible cost categories.
- [ ] Finalise the challenge-specific application form.
- [ ] Attach evidence of the existing BESS prototype.
- [ ] Define data source and permissions.
- [ ] Confirm project TRL at start and target TRL.
- [ ] Finalise KPIs and validation plan.
- [ ] Check CRMA / NZIA relevance using concrete, supportable claims.
- [ ] Submit through the official EU Survey process before the deadline.

---
Prepared from the supplied Energy-System-Optimizer source code, the supplied QuAI Labs BESS solution sheet, and public RENEW-BOOSTER Challenge 3 information. All unverified capabilities are marked as planned, pending or requiring validation.
