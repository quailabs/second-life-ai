import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useListScenarios, getListScenariosQueryKey, useCreateScenario, useDeleteScenario } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, LineChart, Folder } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function ScenariosList() {
  const queryClient = useQueryClient();
  const { data: scenarios, isLoading } = useListScenarios({
    query: { queryKey: getListScenariosQueryKey() }
  });

  const createScenario = useCreateScenario();
  const deleteScenario = useDeleteScenario();
  
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = async () => {
    if (!name) return;
    try {
      await createScenario.mutateAsync({ data: { name, description } });
      queryClient.invalidateQueries({ queryKey: getListScenariosQueryKey() });
      toast.success("Escenario creado");
      setOpen(false);
      setName("");
      setDescription("");
    } catch (err) {
      toast.error("Error al crear escenario");
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirm("¿Eliminar este escenario?")) return;
    
    try {
      await deleteScenario.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListScenariosQueryKey() });
      toast.success("Escenario eliminado");
    } catch (err) {
      toast.error("Error al eliminar el escenario");
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Escenarios de Comparación</h1>
            <p className="text-muted-foreground mt-1">Agrupa simulaciones para compararlas lado a lado.</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Escenario
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crear Nuevo Escenario</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Comparativa de Capacidades" />
                </div>
                <div className="space-y-2">
                  <Label>Descripción (Opcional)</Label>
                  <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Breve descripción del propósito" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={!name || createScenario.isPending}>Crear</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full text-center p-8 text-muted-foreground">Cargando...</div>
          ) : scenarios?.length === 0 ? (
            <div className="col-span-full text-center p-12 text-muted-foreground bg-muted/20 border rounded-lg border-dashed">
              <Folder className="mx-auto h-12 w-12 opacity-20 mb-4" />
              No hay escenarios. Crea uno para agrupar simulaciones.
            </div>
          ) : (
            scenarios?.map((scenario) => (
              <Card key={scenario.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg line-clamp-1" title={scenario.name}>{scenario.name}</CardTitle>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive -mt-2 -mr-2" onClick={(e) => handleDelete(scenario.id, e)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardDescription className="line-clamp-2 min-h-10">{scenario.description || "Sin descripción"}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto pt-4 flex items-center justify-between border-t bg-muted/20">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <LineChart className="mr-2 h-4 w-4 text-primary" />
                    {scenario.simulationCount} simulaciones
                  </div>
                  <Link href={`/escenarios/${scenario.id}`}>
                    <Button variant="secondary" size="sm">Abrir</Button>
                  </Link>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
