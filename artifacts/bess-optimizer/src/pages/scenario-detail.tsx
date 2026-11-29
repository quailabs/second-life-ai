import { useParams } from "wouter";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useGetScenario, getGetScenarioQueryKey, useListSimulations, getListSimulationsQueryKey, useAddSimulationToScenario } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2, Plus, Battery, Activity, Zap, Euro, TrendingDown } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";

export default function ScenarioDetail() {
  const { id } = useParams();
  const scenarioId = id ? parseInt(id, 10) : 0;
  const queryClient = useQueryClient();

  const { data: scenario, isLoading: isLoadingScenario } = useGetScenario(scenarioId, {
    query: { enabled: !!scenarioId, queryKey: getGetScenarioQueryKey(scenarioId) }
  });

  const { data: allSimulations } = useListSimulations({
    query: { queryKey: getListSimulationsQueryKey() }
  });

  const addSimulation = useAddSimulationToScenario();
  const [selectedSimId, setSelectedSimId] = useState<string>("");

  const handleAddSimulation = async () => {
    if (!selectedSimId) return;
    try {
      await addSimulation.mutateAsync({
        id: scenarioId,
        data: { simulationId: parseInt(selectedSimId, 10) }
      });
      queryClient.invalidateQueries({ queryKey: getGetScenarioQueryKey(scenarioId) });
      toast.success("Simulación añadida al escenario");
      setSelectedSimId("");
    } catch (err) {
      toast.error("Error al añadir la simulación");
    }
  };

  if (isLoadingScenario) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!scenario) {
    return (
      <Layout>
        <div className="p-8 text-center text-muted-foreground">Escenario no encontrado.</div>
      </Layout>
    );
  }

  // Filter out simulations already in the scenario
  const availableSimulations = allSimulations?.filter(
    sim => !scenario.simulations.some(s => s.id === sim.id)
  ) || [];

  const formatPercent = (val: number) => new Intl.NumberFormat("es-ES", { style: "percent", maximumFractionDigits: 1 }).format(val / 100);

  // Prepare chart data comparing simulations
  const comparisonData = scenario.simulations.map(sim => ({
    name: `${sim.batteryCapacityKwh}kWh - ${sim.businessModel.replace('_', ' ')}`,
    ahorro: sim.annualSavingsEur,
    roi: sim.roiYears,
    reduccion: sim.peakReductionPct,
    simName: sim.name
  }));

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{scenario.name}</h1>
          <p className="text-muted-foreground mt-1">{scenario.description || "Análisis comparativo de simulaciones"}</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 w-full">
                <Select value={selectedSimId} onValueChange={setSelectedSimId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una simulación para añadir..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSimulations.map(sim => (
                      <SelectItem key={sim.id} value={sim.id.toString()}>
                        {sim.name} ({sim.batteryCapacityKwh}kWh)
                      </SelectItem>
                    ))}
                    {availableSimulations.length === 0 && (
                      <SelectItem value="none" disabled>No hay simulaciones disponibles</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddSimulation} disabled={!selectedSimId || addSimulation.isPending} className="w-full sm:w-auto">
                {addSimulation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Añadir al Escenario
              </Button>
            </div>
          </CardContent>
        </Card>

        {scenario.simulations.length > 0 ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Comparativa de Ahorros</CardTitle>
                <CardDescription>Ahorro anual estimado (EUR) por configuración</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tickFormatter={(val) => `€${(val/1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
                      <RechartsTooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label, payload) => payload[0]?.payload.simName || label}
                        contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: 'var(--radius)' }}
                      />
                      <Bar dataKey="ahorro" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={50} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {scenario.simulations.map(sim => (
                <Card key={sim.id} className="relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{sim.name}</CardTitle>
                    <CardDescription>{sim.profileName} • {sim.tariffName}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div>
                        <div className="text-sm text-muted-foreground flex items-center"><Battery className="w-3 h-3 mr-1" /> Capacidad</div>
                        <div className="font-medium">{sim.batteryCapacityKwh} kWh</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground flex items-center"><Activity className="w-3 h-3 mr-1" /> Potencia</div>
                        <div className="font-medium">{sim.batteryPowerKw} kW</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground flex items-center"><Euro className="w-3 h-3 mr-1" /> Ahorro</div>
                        <div className="font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(sim.annualSavingsEur)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground flex items-center"><TrendingDown className="w-3 h-3 mr-1" /> ROI</div>
                        <div className="font-medium">{sim.roiYears.toFixed(1)} años</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground flex items-center"><Zap className="w-3 h-3 mr-1" /> Reduc. Pico</div>
                        <div className="font-medium">{formatPercent(sim.peakReductionPct)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground flex items-center"><Zap className="w-3 h-3 mr-1" /> Autoconsumo</div>
                        <div className="font-medium">{formatPercent(sim.selfConsumptionPct)}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16 bg-muted/10 border rounded-lg border-dashed">
            <LineChart className="mx-auto h-12 w-12 text-muted-foreground opacity-20 mb-4" />
            <h3 className="text-lg font-medium">Escenario Vacío</h3>
            <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
              Añade simulaciones usando el selector de arriba para comenzar a comparar sus resultados.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
