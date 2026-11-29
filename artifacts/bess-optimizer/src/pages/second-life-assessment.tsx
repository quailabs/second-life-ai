import { useMemo, useState } from "react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Battery, ClipboardCheck, Gauge, Info, Recycle, ShieldAlert, Sparkles } from "lucide-react";

type BatteryForm = {
  assetId: string;
  chemistry: string;
  firstLifeUse: string;
  nominalCapacity: string;
  measuredCapacity: string;
  nominalVoltage: string;
  measuredVoltage: string;
  cycleCount: string;
  installationYear: string;
  resistanceNew: string;
  resistanceCurrent: string;
  targetUse: string;
};

const initialForm: BatteryForm = {
  assetId: "BAT-001",
  chemistry: "LFP",
  firstLifeUse: "Industrial BESS",
  nominalCapacity: "100",
  measuredCapacity: "82",
  nominalVoltage: "512",
  measuredVoltage: "508",
  cycleCount: "2500",
  installationYear: "2021",
  resistanceNew: "",
  resistanceCurrent: "",
  targetUse: "Stationary energy storage",
};

const numberValue = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export default function SecondLifeAssessment() {
  const [form, setForm] = useState<BatteryForm>(initialForm);
  const [showMethod, setShowMethod] = useState(false);

  const capacityRetention = useMemo(() => {
    const nominal = numberValue(form.nominalCapacity);
    const measured = numberValue(form.measuredCapacity);
    if (nominal <= 0 || measured < 0) return null;
    return Math.min(150, (measured / nominal) * 100);
  }, [form.nominalCapacity, form.measuredCapacity]);

  const resistanceChange = useMemo(() => {
    const baseline = numberValue(form.resistanceNew);
    const current = numberValue(form.resistanceCurrent);
    if (baseline <= 0 || current <= 0) return null;
    return ((current - baseline) / baseline) * 100;
  }, [form.resistanceNew, form.resistanceCurrent]);

  const update = (key: keyof BatteryForm, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const downloadAssessment = () => {
    const report = {
      project: "SECOND LIFE AI",
      applicant: "QuAI Labs",
      assessmentType: "Preliminary data-entry and capacity-retention screening",
      generatedAt: new Date().toISOString(),
      inputs: form,
      calculatedIndicators: {
        capacityRetentionPercent: capacityRetention,
        resistanceChangePercent: resistanceChange,
      },
      limitations: [
        "This output is not a certified State of Health (SOH) diagnosis.",
        "No remaining useful life (RUL) prediction is produced.",
        "Safety, thermal, electrical and regulatory tests must be performed by qualified specialists.",
        "Results depend on the accuracy and provenance of the entered data.",
      ],
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${form.assetId || "battery"}-preliminary-assessment.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const fieldClass = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-ring";
  const labelClass = "text-sm font-medium text-foreground";

  return (
    <Layout>
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Recycle className="h-4 w-4" /> RENEW-BOOSTER · STRAND A · CHALLENGE 3
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Second-life Battery Assessment</h1>
            <p className="mt-1 max-w-3xl text-muted-foreground">
              Extend the existing BESS optimisation prototype with a structured workflow for screening industrial batteries
              and comparing potential second-life applications.
            </p>
          </div>
          <button onClick={downloadAssessment} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
            Export preliminary assessment
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Existing BESS foundation</CardTitle>
              <Battery className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">Available</div><p className="text-xs text-muted-foreground">Simulation, scenarios and economic KPIs</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assessment workflow</CardTitle>
              <ClipboardCheck className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">PoC module</div><p className="text-xs text-muted-foreground">Initial data capture and screening</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Health diagnosis</CardTitle>
              <Gauge className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">Not validated</div><p className="text-xs text-muted-foreground">Requires test data and specialist validation</p></CardContent>
          </Card>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <Card>
            <CardHeader>
              <CardTitle>Battery data intake</CardTitle>
              <CardDescription>Enter available first-life and test information. Unknown values can be left blank.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>Battery / asset ID<input className={fieldClass} value={form.assetId} onChange={(e) => update("assetId", e.target.value)} /></label>
              <label className={labelClass}>Chemistry<select className={fieldClass} value={form.chemistry} onChange={(e) => update("chemistry", e.target.value)}><option>LFP</option><option>NMC</option><option>NCA</option><option>LTO</option><option>Lead-acid</option><option>Other / unknown</option></select></label>
              <label className={labelClass}>First-life application<input className={fieldClass} value={form.firstLifeUse} onChange={(e) => update("firstLifeUse", e.target.value)} /></label>
              <label className={labelClass}>Potential second-life use<select className={fieldClass} value={form.targetUse} onChange={(e) => update("targetUse", e.target.value)}><option>Stationary energy storage</option><option>Commercial & industrial peak shaving</option><option>Renewable self-consumption</option><option>Backup / UPS</option><option>Microgrid / off-grid</option><option>To be determined</option></select></label>
              <label className={labelClass}>Nominal capacity (kWh)<input type="number" min="0" className={fieldClass} value={form.nominalCapacity} onChange={(e) => update("nominalCapacity", e.target.value)} /></label>
              <label className={labelClass}>Measured capacity (kWh)<input type="number" min="0" className={fieldClass} value={form.measuredCapacity} onChange={(e) => update("measuredCapacity", e.target.value)} /></label>
              <label className={labelClass}>Nominal voltage (V)<input type="number" min="0" className={fieldClass} value={form.nominalVoltage} onChange={(e) => update("nominalVoltage", e.target.value)} /></label>
              <label className={labelClass}>Measured voltage (V)<input type="number" min="0" className={fieldClass} value={form.measuredVoltage} onChange={(e) => update("measuredVoltage", e.target.value)} /></label>
              <label className={labelClass}>Reported cycle count<input type="number" min="0" className={fieldClass} value={form.cycleCount} onChange={(e) => update("cycleCount", e.target.value)} /></label>
              <label className={labelClass}>Installation year<input type="number" min="1990" max="2100" className={fieldClass} value={form.installationYear} onChange={(e) => update("installationYear", e.target.value)} /></label>
              <label className={labelClass}>New / reference resistance (mΩ)<input type="number" min="0" className={fieldClass} placeholder="Optional" value={form.resistanceNew} onChange={(e) => update("resistanceNew", e.target.value)} /></label>
              <label className={labelClass}>Current measured resistance (mΩ)<input type="number" min="0" className={fieldClass} placeholder="Optional" value={form.resistanceCurrent} onChange={(e) => update("resistanceCurrent", e.target.value)} /></label>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Preliminary indicators</CardTitle>
                <CardDescription>Calculated only from the values entered on the left.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <p className="text-sm text-muted-foreground">Capacity retention indicator</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{capacityRetention === null ? "—" : `${capacityRetention.toFixed(1)}%`}</span>
                    <span className="text-xs text-muted-foreground">measured / nominal capacity</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(0, Math.min(100, capacityRetention || 0))}%` }} />
                  </div>
                </div>
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-sm font-medium">Internal resistance change</p>
                  <p className="mt-1 text-2xl font-semibold">{resistanceChange === null ? "Not available" : `${resistanceChange >= 0 ? "+" : ""}${resistanceChange.toFixed(1)}%`}</p>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
                  <div className="flex items-center gap-2 font-semibold"><ShieldAlert className="h-4 w-4 text-amber-600" /> Screening only</div>
                  <p className="mt-1 text-muted-foreground">Capacity retention is not a certified SOH result. No remaining useful life, safety status or repurposing approval is inferred.</p>
                </div>
                <button onClick={() => setShowMethod((v) => !v)} className="text-sm font-medium text-primary underline underline-offset-4">
                  {showMethod ? "Hide calculation notes" : "Show calculation notes"}
                </button>
                {showMethod && <p className="text-xs leading-relaxed text-muted-foreground">Capacity retention = measured capacity ÷ nominal capacity × 100. This simple ratio does not account for temperature, test protocol, discharge rate, balancing, measurement uncertainty, chemistry-specific behaviour or pack-level safety. It must not be labelled as a validated State of Health (SOH).</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /> Second-life decision workflow</CardTitle>
                <CardDescription>Planned PoC capabilities – not yet implemented as validated algorithms.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {["Data completeness and provenance checks", "Battery health and remaining-capacity assessment", "Application suitability comparison", "BESS operational simulation using the existing engine", "Economic comparison and business-case export"].map((item, index) => (
                  <div key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{index + 1}</span>
                    <span>{item}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Info className="h-5 w-5 text-primary" /> Data and validation still required</CardTitle>
            <CardDescription>These items are explicitly separated from the existing prototype to keep the PoC scope honest.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {[
              ["Battery passport / provenance", "Manufacturer, model, serial or batch, chemistry, first-life history and ownership / chain-of-custody information."],
              ["Time-series operating data", "Voltage, current, temperature, SOC, alarms, operating profile and available BMS exports."],
              ["Capacity and resistance tests", "Documented test protocol, measured capacity, internal resistance and test conditions."],
              ["Safety and compliance evidence", "Inspection, thermal and electrical safety checks, fault history and specialist approval for any intended deployment."],
              ["Second-life application requirements", "Power, energy, duty cycle, response time, operating environment and warranty expectations."],
              ["Commercial assumptions", "Collection, transport, diagnostics, refurbishment, integration, monitoring and end-of-life costs."]
            ].map(([title, description]) => (
              <div key={title} className="rounded-lg border p-3">
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Research prototype only. This module does not certify battery safety, compliance, State of Health, remaining useful life,
          or suitability for installation. Any real-world decision requires validated test procedures and qualified battery specialists.
        </p>
      </div>
    </Layout>
  );
}
