import { useParams, Link } from "wouter";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGetSimulation, useGetSimulationHourly, getGetSimulationQueryKey, getGetSimulationHourlyQueryKey } from "@workspace/api-client-react";
import { formatCurrency, downloadCsv } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area, Legend, ComposedChart, Bar, BarChart } from "recharts";
import { Loader2, Euro, Activity, Zap, TrendingDown, Download, Copy } from "lucide-react";

export default function SimulationDetail() {
  const { id } = useParams();
  const simId = id ? parseInt(id, 10) : 0;

  const { data: sim, isLoading: isLoadingSim } = useGetSimulation(simId, {
    query: { enabled: !!simId, queryKey: getGetSimulationQueryKey(simId) }
  });

  const { data: hourlyData, isLoading: isLoadingHourly } = useGetSimulationHourly(simId, {
    query: { enabled: !!simId, queryKey: getGetSimulationHourlyQueryKey(simId) }
  });

  if (isLoadingSim) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!sim) {
    return (
      <Layout>
        <div className="p-8 text-center text-muted-foreground">Simulación no encontrada.</div>
      </Layout>
    );
  }

  const formatPercent = (val: number) => new Intl.NumberFormat("es-ES", { style: "percent", maximumFractionDigits: 1 }).format(val / 100);

  const chartData = (hourlyData?.slice(0, 168) || []).map(d => ({
    ...d,
    stateOfCharge: sim ? (d.stateOfCharge / sim.batteryCapacityKwh) * 100 : d.stateOfCharge,
  }));

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{sim.name}</h1>
            <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2">
              <span className="font-medium text-foreground">{sim.batteryCapacityKwh} kWh / {sim.batteryPowerKw} kW</span>
              <span>•</span>
              <span>Perfil: {sim.profileName}</span>
              <span>•</span>
              <span>Tarifa: {sim.tariffName}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/simulacion?duplicate=${sim.id}`}
              className="inline-flex"
            >
              <Button variant="outline" size="sm">
                <Copy className="mr-2 h-4 w-4" />
                Duplicar
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const rows: Record<string, string | number>[] = [
                  { Métrica: "Nombre", Valor: sim.name },
                  { Métrica: "Perfil", Valor: sim.profileName },
                  { Métrica: "Tarifa", Valor: sim.tariffName },
                  { Métrica: "Capacidad (kWh)", Valor: sim.batteryCapacityKwh },
                  { Métrica: "Potencia (kW)", Valor: sim.batteryPowerKw },
                  { Métrica: "Eficiencia", Valor: sim.batteryEfficiency },
                  { Métrica: "Modelo de Negocio", Valor: sim.businessModel },
                  { Métrica: "CAPEX (€/kWh)", Valor: sim.batteryCostEurKwh },
                  { Métrica: "Ahorro Anual (€)", Valor: sim.annualSavingsEur },
                  { Métrica: "Coste sin BESS (€)", Valor: sim.costWithoutBess },
                  { Métrica: "Coste con BESS (€)", Valor: sim.costWithBess },
                  { Métrica: "ROI (años)", Valor: sim.roiYears },
                  { Métrica: "Reducción de Pico (%)", Valor: sim.peakReductionPct },
                  { Métrica: "Autoconsumo (%)", Valor: sim.selfConsumptionPct },
                ];
                const safeName = sim.name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
                downloadCsv(`bess_${safeName}_resumen.csv`, rows);
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              Resumen CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!hourlyData || hourlyData.length === 0}
              onClick={() => {
                if (!hourlyData) return;
                const safeName = sim.name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
                downloadCsv(
                  `bess_${safeName}_horario.csv`,
                  hourlyData.map(d => ({
                    hora: d.hour,
                    consumo_kwh: d.consumption,
                    compra_red_kwh: d.gridPurchase,
                    carga_bateria_kwh: d.batteryCharge,
                    descarga_bateria_kwh: d.batteryDischarge,
                    soc_kwh: d.stateOfCharge,
                    precio_eur_kwh: d.tariffPrice,
                  }))
                );
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              Horario CSV
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ahorro Anual</CardTitle>
              <Euro className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(sim.annualSavingsEur)}</div>
              <p className="text-xs text-muted-foreground">
                Frente a {formatCurrency(sim.costWithoutBess)} original
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Payback (ROI)</CardTitle>
              <Activity className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sim.roiYears.toFixed(1)} años</div>
              <p className="text-xs text-muted-foreground">
                CAPEX: {formatCurrency(sim.batteryCapacityKwh * sim.batteryCostEurKwh)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reducción de Pico</CardTitle>
              <TrendingDown className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPercent(sim.peakReductionPct)}</div>
              <p className="text-xs text-muted-foreground">
                Reducción de potencia máxima
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Autoconsumo</CardTitle>
              <Zap className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPercent(sim.selfConsumptionPct)}</div>
              <p className="text-xs text-muted-foreground">
                Uso directo de la batería
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="charts" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="charts">Gráficas de Operación</TabsTrigger>
            <TabsTrigger value="monthly">Desglose Mensual</TabsTrigger>
          </TabsList>
          
          <TabsContent value="charts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Perfil de Operación BESS (1 Semana)</CardTitle>
                <CardDescription>Carga/descarga de la batería y consumo de red en kW</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] w-full">
                  {isLoadingHourly ? (
                    <div className="h-full flex items-center justify-center text-muted-foreground">Cargando datos horarios...</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: 'var(--radius)' }}
                        />
                        <Legend />
                        <Area type="monotone" dataKey="consumption" name="Consumo Original" fill="hsl(var(--muted))" stroke="hsl(var(--muted-foreground))" fillOpacity={0.3} />
                        <Line type="monotone" dataKey="gridPurchase" name="Compra a Red" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                        <Bar dataKey="batteryCharge" name="Carga Batería" fill="hsl(var(--chart-3))" stackId="b" />
                        <Bar dataKey="batteryDischarge" name="Descarga Batería" fill="hsl(var(--chart-2))" stackId="b" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Estado de Carga (SOC) vs Precio Tarifa</CardTitle>
                <CardDescription>Correlación entre el nivel de batería y el coste de la energía</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  {isLoadingHourly ? (
                    <div className="h-full flex items-center justify-center">Cargando...</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                        <YAxis yAxisId="left" orientation="left" domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} unit="€" />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: 'var(--radius)' }}
                        />
                        <Legend />
                        <Area yAxisId="left" type="step" dataKey="stateOfCharge" name="SOC (%)" fill="hsl(var(--primary))" fillOpacity={0.2} stroke="hsl(var(--primary))" />
                        <Line yAxisId="right" type="step" dataKey="tariffPrice" name="Precio (€/kWh)" stroke="hsl(var(--destructive))" dot={false} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="monthly">
            <Card>
              <CardHeader>
                <CardTitle>Desglose Económico Mensual</CardTitle>
                <CardDescription>Ahorro generado mes a mes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sim.monthlyBreakdown} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tickFormatter={(val) => `€${(val/1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
                      <RechartsTooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: 'var(--radius)' }}
                      />
                      <Legend />
                      <Bar dataKey="costWithout" name="Coste sin BESS" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="costWith" name="Coste con BESS" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="savings" name="Ahorro" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      </div>
    </Layout>
  );
}
