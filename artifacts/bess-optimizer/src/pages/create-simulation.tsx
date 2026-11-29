import { useEffect } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useListProfiles, useListTariffs, useCreateSimulation, useGetSimulation, getListProfilesQueryKey, getListTariffsQueryKey, getGetSimulationQueryKey } from "@workspace/api-client-react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  profileId: z.coerce.number().min(1, "Selecciona un perfil"),
  tariffId: z.coerce.number().min(1, "Selecciona una tarifa"),
  batteryCapacityKwh: z.coerce.number().min(1, "Debe ser mayor a 0").max(50000, "Capacidad excesiva"),
  batteryPowerKw: z.coerce.number().min(1, "Debe ser mayor a 0").max(20000, "Potencia excesiva"),
  batteryEfficiency: z.coerce.number().min(0.5, "Mínimo 0.5").max(1, "Máximo 1").optional(),
  businessModel: z.string().min(1, "Selecciona un modelo"),
  batteryCostEurKwh: z.coerce.number().min(50, "Mínimo 50 €/kWh").max(2000, "Máximo 2000 €/kWh").optional()
}).refine((data) => data.batteryPowerKw <= data.batteryCapacityKwh * 2, {
  message: "La potencia inversor no debería superar 2x la capacidad (relación C-rate alta)",
  path: ["batteryPowerKw"],
});

export default function CreateSimulation() {
  const [, setLocation] = useLocation();
  const { data: profiles } = useListProfiles({ query: { queryKey: getListProfilesQueryKey() } });
  const { data: tariffs } = useListTariffs({ query: { queryKey: getListTariffsQueryKey() } });
  const createSimulation = useCreateSimulation();

  // Read ?duplicate=<id> from URL search params
  const search = typeof window !== "undefined" ? window.location.search : "";
  const duplicateId = new URLSearchParams(search).get("duplicate");
  const dupId = duplicateId ? parseInt(duplicateId, 10) : 0;
  const { data: sourceSim } = useGetSimulation(dupId, {
    query: { enabled: !!dupId, queryKey: getGetSimulationQueryKey(dupId) },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      profileId: 0,
      tariffId: 0,
      batteryCapacityKwh: 500,
      batteryPowerKw: 250,
      batteryEfficiency: 0.9,
      businessModel: "peak_shaving",
      batteryCostEurKwh: 350
    }
  });

  useEffect(() => {
    if (sourceSim) {
      form.reset({
        name: `${sourceSim.name} (copia)`,
        profileId: sourceSim.profileId,
        tariffId: sourceSim.tariffId,
        batteryCapacityKwh: sourceSim.batteryCapacityKwh,
        batteryPowerKw: sourceSim.batteryPowerKw,
        batteryEfficiency: sourceSim.batteryEfficiency,
        businessModel: sourceSim.businessModel,
        batteryCostEurKwh: sourceSim.batteryCostEurKwh,
      });
    }
  }, [sourceSim, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const result = await createSimulation.mutateAsync({
        data: values
      });
      toast.success("Simulación completada");
      setLocation(`/simulacion/${result.id}`);
    } catch (err) {
      toast.error("Error al ejecutar la simulación");
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Nueva Simulación BESS</h1>
          <p className="text-muted-foreground mt-1">Configura los parámetros del sistema de almacenamiento.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Parámetros de Configuración</CardTitle>
            <CardDescription>Define el caso de uso y las características del hardware</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de la Simulación</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Industria Textil - BESS 500kWh" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="profileId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Perfil de Consumo</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona un perfil" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {profiles?.map((p) => (
                              <SelectItem key={p.id} value={p.id.toString()}>{p.name} ({p.annualKwh.toLocaleString('es-ES')} kWh/año)</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tariffId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tarifa Eléctrica</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona una tarifa" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {tariffs?.map((t) => (
                              <SelectItem key={t.id} value={t.id.toString()}>{t.name} ({t.type})</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="batteryCapacityKwh"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Capacidad Batería (kWh)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="batteryPowerKw"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Potencia Inversor (kW)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessModel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Modelo de Negocio</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona estrategia" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="peak_shaving">Reducción de Picos (Peak Shaving)</SelectItem>
                            <SelectItem value="load_shifting">Desplazamiento (Load Shifting)</SelectItem>
                            <SelectItem value="arbitrage">Arbitraje</SelectItem>
                            <SelectItem value="surplus">Autoconsumo Excedentes</SelectItem>
                            <SelectItem value="temporal_decoupling">Desacoplamiento Temporal</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="batteryCostEurKwh"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Coste CAPEX (€/kWh)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="batteryEfficiency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Eficiencia RTE (0-1)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createSimulation.isPending} className="w-full md:w-auto">
                    {createSimulation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Ejecutar Simulación
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
