import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useListSimulations, getListSimulationsQueryKey, useDeleteSimulation } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, Clock, Battery, Activity } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function SimulationsList() {
  const queryClient = useQueryClient();
  const { data: simulations, isLoading } = useListSimulations({
    query: { queryKey: getListSimulationsQueryKey() }
  });

  const deleteSim = useDeleteSimulation();

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirm("¿Eliminar esta simulación?")) return;
    
    try {
      await deleteSim.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListSimulationsQueryKey() });
      toast.success("Simulación eliminada");
    } catch (err) {
      toast.error("Error al eliminar la simulación");
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Simulaciones</h1>
            <p className="text-muted-foreground mt-1">Historial de análisis y configuraciones BESS.</p>
          </div>
          <Link href="/simulacion">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Simulación
            </Button>
          </Link>
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">Cargando...</div>
            ) : simulations?.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                No hay simulaciones. Crea una para empezar.
              </div>
            ) : (
              <div className="divide-y">
                {simulations?.map((sim) => (
                  <Link 
                    key={sim.id} 
                    href={`/simulacion/${sim.id}`}
                    className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors block"
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-base">{sim.name}</span>
                      <div className="flex items-center text-sm text-muted-foreground mt-1 gap-4">
                        <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1"/> {new Date(sim.createdAt).toLocaleDateString("es-ES")}</span>
                        <span className="flex items-center"><Battery className="w-3.5 h-3.5 mr-1"/> {sim.batteryCapacityKwh} kWh / {sim.batteryPowerKw} kW</span>
                        <span className="flex items-center"><Activity className="w-3.5 h-3.5 mr-1"/> {sim.profileName} - {sim.tariffName}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">+{formatCurrency(sim.annualSavingsEur)}/año</div>
                        <div className="text-sm text-muted-foreground">ROI: {sim.roiYears.toFixed(1)} años</div>
                      </div>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={(e) => handleDelete(sim.id, e)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
