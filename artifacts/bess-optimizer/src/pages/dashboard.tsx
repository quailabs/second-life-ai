import { useGetDashboardSummary, useGetRecentSimulations, useGetSavingsByModel, getGetDashboardSummaryQueryKey, getGetRecentSimulationsQueryKey, getGetSavingsByModelQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Battery, Euro, TrendingDown, Activity, Clock } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() }
  });
  
  const { data: recentSimulations, isLoading: isLoadingRecent } = useGetRecentSimulations({ limit: 5 }, {
    query: { queryKey: getGetRecentSimulationsQueryKey({ limit: 5 }) }
  });

  const { data: savingsByModel, isLoading: isLoadingSavings } = useGetSavingsByModel({
    query: { queryKey: getGetSavingsByModelQueryKey() }
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(val);
  };

  const formatPercent = (val: number) => {
    return new Intl.NumberFormat("es-ES", { style: "percent", maximumFractionDigits: 1 }).format(val / 100);
  };

  const modelNames: Record<string, string> = {
    load_shifting: "Desplazamiento de Carga",
    peak_shaving: "Reducción de Picos",
    arbitrage: "Arbitraje",
    surplus: "Autoconsumo Excedentes",
    temporal_decoupling: "Desacoplamiento Temporal"
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard Principal</h1>
          <p className="text-muted-foreground mt-1">Resumen de rendimiento y métricas clave de sistemas BESS.</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ahorro Medio Anual</CardTitle>
              <Euro className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoadingSummary ? "..." : formatCurrency(summary?.avgSavingsEur || 0)}</div>
              <p className="text-xs text-muted-foreground">En todas las simulaciones</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ROI Medio</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoadingSummary ? "..." : `${(summary?.avgRoiYears || 0).toFixed(1)} años`}</div>
              <p className="text-xs text-muted-foreground">Retorno de inversión estimado</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reducción de Pico</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoadingSummary ? "..." : formatPercent(summary?.avgPeakReduction || 0)}</div>
              <p className="text-xs text-muted-foreground">Media de reducción de potencia</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Simulaciones Totales</CardTitle>
              <Battery className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoadingSummary ? "..." : summary?.totalSimulations || 0}</div>
              <p className="text-xs text-muted-foreground">{summary?.totalScenarios || 0} escenarios creados</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Ahorros por Modelo de Negocio</CardTitle>
              <CardDescription>Comparativa de rentabilidad media según estrategia</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                {isLoadingSavings ? (
                  <div className="h-full flex items-center justify-center text-muted-foreground">Cargando datos...</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={savingsByModel || []} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="businessModel" 
                        tickFormatter={(val) => modelNames[val] || val}
                        tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        tickFormatter={(val) => `€${(val/1000).toFixed(0)}k`}
                        tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label: string) => modelNames[label] || label}
                        cursor={{ fill: 'hsl(var(--muted))' }}
                        contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: 'var(--radius)' }}
                      />
                      <Bar dataKey="totalSavings" radius={[4, 4, 0, 0]}>
                        {(savingsByModel || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill="hsl(var(--primary))" />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Simulations */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Simulaciones Recientes</CardTitle>
              <CardDescription>Últimos análisis realizados en el sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {isLoadingRecent ? (
                  <div className="text-center py-4 text-muted-foreground">Cargando simulaciones...</div>
                ) : recentSimulations?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No hay simulaciones recientes.</div>
                ) : (
                  recentSimulations?.map((sim) => (
                    <Link key={sim.id} href={`/simulacion/${sim.id}`} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                      <div className="flex flex-col">
                        <span className="font-medium text-sm">{sim.name}</span>
                        <div className="flex items-center text-xs text-muted-foreground mt-1 gap-2">
                          <span className="flex items-center"><Clock className="w-3 h-3 mr-1"/> {new Date(sim.createdAt).toLocaleDateString("es-ES")}</span>
                          <span>•</span>
                          <span>{sim.batteryCapacityKwh} kWh / {sim.batteryPowerKw} kW</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-sm text-emerald-600 dark:text-emerald-400">+{formatCurrency(sim.annualSavingsEur)}/año</div>
                        <div className="text-xs text-muted-foreground">ROI: {sim.roiYears.toFixed(1)} años</div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
