import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { scenariosTable, scenarioSimulationsTable, simulationsTable, consumptionProfilesTable, electricityTariffsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  ListScenariosResponse,
  CreateScenarioBody,
  GetScenarioParams,
  GetScenarioResponse,
  DeleteScenarioParams,
  AddSimulationToScenarioParams,
  AddSimulationToScenarioBody,
  AddSimulationToScenarioResponse,
} from "@workspace/api-zod";
import { serializeSimulations, serializeScenario } from "../lib/serialize";

const router: IRouter = Router();

router.get("/scenarios", async (_req, res): Promise<void> => {
  const scenarios = await db
    .select({
      id: scenariosTable.id,
      name: scenariosTable.name,
      description: scenariosTable.description,
      createdAt: scenariosTable.createdAt,
      simulationCount: sql<number>`cast(count(${scenarioSimulationsTable.id}) as int)`,
    })
    .from(scenariosTable)
    .leftJoin(scenarioSimulationsTable, eq(scenariosTable.id, scenarioSimulationsTable.scenarioId))
    .groupBy(scenariosTable.id)
    .orderBy(desc(scenariosTable.createdAt));

  res.json(ListScenariosResponse.parse(scenarios.map(s => serializeScenario(s as any))));
});

router.post("/scenarios", async (req, res): Promise<void> => {
  const parsed = CreateScenarioBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [scenario] = await db.insert(scenariosTable).values({
    name: parsed.data.name,
    description: parsed.data.description ?? null,
  }).returning();

  res.status(201).json(ListScenariosResponse.element.parse(serializeScenario({
    ...scenario,
    simulationCount: 0,
  } as any)));
});

router.get("/scenarios/:id", async (req, res): Promise<void> => {
  const params = GetScenarioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [scenario] = await db.select().from(scenariosTable).where(eq(scenariosTable.id, params.data.id));
  if (!scenario) {
    res.status(404).json({ error: "Scenario not found" });
    return;
  }

  const simulations = await db
    .select({
      id: simulationsTable.id,
      name: simulationsTable.name,
      profileId: simulationsTable.profileId,
      tariffId: simulationsTable.tariffId,
      batteryCapacityKwh: simulationsTable.batteryCapacityKwh,
      batteryPowerKw: simulationsTable.batteryPowerKw,
      batteryEfficiency: simulationsTable.batteryEfficiency,
      businessModel: simulationsTable.businessModel,
      batteryCostEurKwh: simulationsTable.batteryCostEurKwh,
      annualSavingsEur: simulationsTable.annualSavingsEur,
      roiYears: simulationsTable.roiYears,
      peakReductionPct: simulationsTable.peakReductionPct,
      selfConsumptionPct: simulationsTable.selfConsumptionPct,
      profileName: consumptionProfilesTable.name,
      tariffName: electricityTariffsTable.name,
      createdAt: simulationsTable.createdAt,
    })
    .from(scenarioSimulationsTable)
    .innerJoin(simulationsTable, eq(scenarioSimulationsTable.simulationId, simulationsTable.id))
    .leftJoin(consumptionProfilesTable, eq(simulationsTable.profileId, consumptionProfilesTable.id))
    .leftJoin(electricityTariffsTable, eq(simulationsTable.tariffId, electricityTariffsTable.id))
    .where(eq(scenarioSimulationsTable.scenarioId, params.data.id));

  res.json(GetScenarioResponse.parse(serializeScenario({
    ...scenario,
    simulations: serializeSimulations(simulations as any),
  } as any)));
});

router.delete("/scenarios/:id", async (req, res): Promise<void> => {
  const params = DeleteScenarioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(scenariosTable).where(eq(scenariosTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Scenario not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/scenarios/:id/simulations", async (req, res): Promise<void> => {
  const params = AddSimulationToScenarioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AddSimulationToScenarioBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [scenario] = await db.select().from(scenariosTable).where(eq(scenariosTable.id, params.data.id));
  if (!scenario) {
    res.status(400).json({ error: "Scenario not found" });
    return;
  }

  const [simulation] = await db.select().from(simulationsTable).where(eq(simulationsTable.id, parsed.data.simulationId));
  if (!simulation) {
    res.status(400).json({ error: "Simulation not found" });
    return;
  }

  await db.insert(scenarioSimulationsTable).values({
    scenarioId: params.data.id,
    simulationId: parsed.data.simulationId,
  });

  const simulations = await db
    .select({
      id: simulationsTable.id,
      name: simulationsTable.name,
      profileId: simulationsTable.profileId,
      tariffId: simulationsTable.tariffId,
      batteryCapacityKwh: simulationsTable.batteryCapacityKwh,
      batteryPowerKw: simulationsTable.batteryPowerKw,
      batteryEfficiency: simulationsTable.batteryEfficiency,
      businessModel: simulationsTable.businessModel,
      batteryCostEurKwh: simulationsTable.batteryCostEurKwh,
      annualSavingsEur: simulationsTable.annualSavingsEur,
      roiYears: simulationsTable.roiYears,
      peakReductionPct: simulationsTable.peakReductionPct,
      selfConsumptionPct: simulationsTable.selfConsumptionPct,
      profileName: consumptionProfilesTable.name,
      tariffName: electricityTariffsTable.name,
      createdAt: simulationsTable.createdAt,
    })
    .from(scenarioSimulationsTable)
    .innerJoin(simulationsTable, eq(scenarioSimulationsTable.simulationId, simulationsTable.id))
    .leftJoin(consumptionProfilesTable, eq(simulationsTable.profileId, consumptionProfilesTable.id))
    .leftJoin(electricityTariffsTable, eq(simulationsTable.tariffId, electricityTariffsTable.id))
    .where(eq(scenarioSimulationsTable.scenarioId, params.data.id));

  res.json(AddSimulationToScenarioResponse.parse(serializeScenario({
    ...scenario,
    simulations: serializeSimulations(simulations as any),
  } as any)));
});

export default router;
