import { useState } from "react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  useListProfiles,
  useListTariffs,
  useRunSensitivityAnalysis,
  getListProfilesQueryKey,
  getListTariffsQueryKey,
} from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { Loader2, TrendingUp, Award } from "lucide-react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";

const BUSINESS_MODELS = [
  { value: "peak_shaving", label: "Reducción de Picos (Peak Shaving)" },
  { value: "load_shifting", label: "Desplazamiento (Load Shifting)" },
  { value: "arbitrage", label: "Arbitraje" },
  { value: "surplus", label: "Autoconsumo Excedentes" },
  { value: "temporal_decoupling", label: "Desacoplamiento Temporal" },
];

export default function SensitivityAnalysis() {
  const { data: profiles } = useListProfiles({ query: { queryKey: getListProfilesQueryKey() } });
  const { data: tariffs } = useListTariffs({ query: { queryKey: getListTariffsQueryKey() } });
  const sensitivity = useRunSensitivityAnalysis();

  const [profileId, setProfileId] = useState<string>("");
  const [tariffId, setTariffId] = useState<string>("");
  const [businessModel, setBusinessModel] = useState("peak_shaving");
  const [batteryPowerKw, setBatteryPowerKw] = useState(100);
  const [batteryCostEurKwh, setBatteryCostEurKwh] = useState(350);
  const [minCapacityKwh, setMinCapacityKwh] = useState(50);
  const [maxCapacityKwh, setMaxCapacityKwh] = useState(500);
  const [steps, setSteps] = useState(10);
  const [results, setResults] = useState<Awaited<ReturnType<typeof sensitivity.mutateAsync>> | null>(null);

  const handleRun = async () => {
    if (!profileId || !tariffId) {
      toast.error("Selecciona perfil y tarifa");
      return;
    }
    if (maxCapacityKwh <= minCapacityKwh) {
      toast.error("La capacidad máxima debe ser mayor que la mínima");
      return;
    }
    try {
      const data = await sensitivity.mutateAsync({
        data: {
          profileId: parseInt(profileId, 10),
          tariffId: parseInt(tariffId, 10),
          businessModel,
          batteryPowerKw,
          batteryEfficiency: 0.9,
          batteryCostEurKwh,
          minCapacityKwh,
          maxCapacityKwh,
          steps,
        },
      });
      setResults(data);
      toast.success(`Análisis completado: óptimo en ${data.optimalCapacityKwh} kWh`);
    } catch (err) {
      toast.error("Error al ejecutar el análisis");
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Análisis de Sensibilidad</h1>
          <p className="text-muted-foreground mt-1">
            Encuentra el dimensionamiento óptimo de la batería barriendo la capacidad y comparando ROI vs ahorro.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Configuración del Barrido</CardTitle>
            <CardDescription>Define el rango de capacidades a evaluar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Perfil de Consumo</Label>
                <Select value={profileId} onValueChange={setProfileId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un perfil" />
                  </SelectTrigger>
                  <SelectContent>
                    {profiles?.map((p) => (
                      <SelectItem key={p.id} value={p.id.toString()}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tarifa Eléctrica</Label>
                <Select value={tariffId} onValueChange={setTariffId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una tarifa" />
                  </SelectTrigger>
                  <SelectContent>
                    {tariffs?.map((t) => (
                      <SelectItem key={t.id} value={t.id.toString()}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Modelo de Negocio</Label>
                <Select value={businessModel} onValueChange={setBusinessModel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_MODELS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Potencia Inversor (kW)</Label>
                <Input
                  type="number"
                  value={batteryPowerKw}
                  onChange={(e) => setBatteryPowerKw(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="space-y-2">
                <Label>Coste CAPEX (€/kWh)</Label>
                <Input
                  type="number"
                  value={batteryCostEurKwh}
                  onChange={(e) => setBatteryCostEurKwh(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="space-y-2">
                <Label>Pasos del Barrido (2-20)</Label>
                <Input
                  type="number"
                  min={2}
                  max={20}
                  value={steps}
                  onChange={(e) => setSteps(parseInt(e.target.value, 10) || 2)}
                />
              </div>

              <div className="space-y-2">
                <Label>Capacidad Mínima (kWh)</Label>
                <Input
                  type="number"
                  value={minCapacityKwh}
                  onChange={(e) => setMinCapacityKwh(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="space-y-2">
                <Label>Capacidad Máxima (kWh)</Label>
                <Input
                  type="number"
                  value={maxCapacityKwh}
                  onChange={(e) => setMaxCapacityKwh(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="flex items-end">
                <Button onClick={handleRun} disabled={sensitivity.isPending} className="w-full">
                  {sensitivity.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <TrendingUp className="mr-2 h-4 w-4" />
                  )}
                  Ejecutar Barrido
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {results && (
          <>
            <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-900">
              <CardContent className="p-6 flex items-center gap-4">
                <Award className="h-10 w-10 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <div>
                  <div className="text-sm text-muted-foreground">Capacidad Óptima Recomendada</div>
                  <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                    {results.optimalCapacityKwh} kWh
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {results.profileName} • {results.tariffName} • {results.businessModel.replace("_", " ")}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Curva de Ahorro vs Capacidad</CardTitle>
                <CardDescription>Ahorro anual y payback (ROI) según el tamaño de la batería</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={results.points} margin={{ top: 20, right: 50, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis
                        dataKey="capacityKwh"
                        tick={{ fontSize: 12 }}
                        label={{ value: "Capacidad (kWh)", position: "insideBottom", offset: -5, fontSize: 12 }}
                      />
                      <YAxis
                        yAxisId="left"
                        tickFormatter={(v) => `€${(v / 1000).toFixed(0)}k`}
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tickFormatter={(v) => `${v}a`}
                        tick={{ fontSize: 12 }}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "var(--radius)",
                        }}
                        formatter={(value: number, name: string) => {
                          if (name === "Ahorro Anual") return formatCurrency(value);
                          if (name === "ROI (años)") return `${value.toFixed(1)} años`;
                          return value;
                        }}
                      />
                      <Legend />
                      <ReferenceLine
                        x={results.optimalCapacityKwh}
                        yAxisId="left"
                        stroke="hsl(var(--chart-3))"
                        strokeDasharray="4 4"
                        label={{ value: "Óptimo", position: "top", fontSize: 11, fill: "hsl(var(--chart-3))" }}
                      />
                      <Bar
                        yAxisId="left"
                        dataKey="annualSavingsEur"
                        name="Ahorro Anual"
                        fill="hsl(var(--primary))"
                        radius={[4, 4, 0, 0]}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="roiYears"
                        name="ROI (años)"
                        stroke="hsl(var(--destructive))"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tabla de Resultados</CardTitle>
                <CardDescription>Detalle numérico de cada punto del barrido</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-muted/40 text-muted-foreground">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium">Capacidad</th>
                        <th className="text-right px-4 py-3 font-medium">CAPEX</th>
                        <th className="text-right px-4 py-3 font-medium">Ahorro Anual</th>
                        <th className="text-right px-4 py-3 font-medium">ROI</th>
                        <th className="text-right px-4 py-3 font-medium">Reduc. Pico</th>
                        <th className="text-right px-4 py-3 font-medium">Autoconsumo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.points.map((p) => {
                        const isOptimal = p.capacityKwh === results.optimalCapacityKwh;
                        return (
                          <tr
                            key={p.capacityKwh}
                            className={`border-b last:border-0 ${
                              isOptimal ? "bg-emerald-50 dark:bg-emerald-950/30 font-medium" : ""
                            }`}
                          >
                            <td className="px-4 py-2.5">
                              {p.capacityKwh} kWh {isOptimal && <Award className="inline h-3.5 w-3.5 text-emerald-600 ml-1" />}
                            </td>
                            <td className="text-right px-4 py-2.5">{formatCurrency(p.capexEur)}</td>
                            <td className="text-right px-4 py-2.5 text-emerald-600 dark:text-emerald-400">
                              {formatCurrency(p.annualSavingsEur)}
                            </td>
                            <td className="text-right px-4 py-2.5">{p.roiYears.toFixed(1)} años</td>
                            <td className="text-right px-4 py-2.5">{p.peakReductionPct.toFixed(1)}%</td>
                            <td className="text-right px-4 py-2.5">{p.selfConsumptionPct.toFixed(1)}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}
