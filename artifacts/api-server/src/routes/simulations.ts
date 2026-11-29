import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { simulationsTable, consumptionProfilesTable, electricityTariffsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListSimulationsResponse,
  CreateSimulationBody,
  GetSimulationParams,
  GetSimulationResponse,
  DeleteSimulationParams,
  GetSimulationHourlyParams,
  GetSimulationHourlyResponse,
} from "@workspace/api-zod";
import { runBessSimulation } from "../lib/bess-engine";
import { serializeSimulation, serializeSimulations } from "../lib/serialize";

const router: IRouter = Router();

router.get("/simulations", async (_req, res): Promise<void> => {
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
    .from(simulationsTable)
    .leftJoin(consumptionProfilesTable, eq(simulationsTable.profileId, consumptionProfilesTable.id))
    .leftJoin(electricityTariffsTable, eq(simulationsTable.tariffId, electricityTariffsTable.id))
    .orderBy(desc(simulationsTable.createdAt));

  res.json(ListSimulationsResponse.parse(serializeSimulations(simulations as any)));
});

router.post("/simulations", async (req, res): Promise<void> => {
  const parsed = CreateSimulationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db.select().from(consumptionProfilesTable).where(eq(consumptionProfilesTable.id, parsed.data.profileId));
  if (!profile) {
    res.status(400).json({ error: "Profile not found" });
    return;
  }

  const [tariff] = await db.select().from(electricityTariffsTable).where(eq(electricityTariffsTable.id, parsed.data.tariffId));
  if (!tariff) {
    res.status(400).json({ error: "Tariff not found" });
    return;
  }

  const result = runBessSimulation(
    profile.hourlyData as { hour: number; kwh: number }[],
    tariff.periods as { period: string; priceEurKwh: number; startHour: number; endHour: number }[],
    {
      batteryCapacityKwh: parsed.data.batteryCapacityKwh,
      batteryPowerKw: parsed.data.batteryPowerKw,
      batteryEfficiency: parsed.data.batteryEfficiency ?? 0.9,
      businessModel: parsed.data.businessModel,
      batteryCostEurKwh: parsed.data.batteryCostEurKwh ?? 350,
    }
  );

  const [simulation] = await db.insert(simulationsTable).values({
    name: parsed.data.name,
    profileId: parsed.data.profileId,
    tariffId: parsed.data.tariffId,
    batteryCapacityKwh: parsed.data.batteryCapacityKwh,
    batteryPowerKw: parsed.data.batteryPowerKw,
    batteryEfficiency: parsed.data.batteryEfficiency ?? 0.9,
    businessModel: parsed.data.businessModel,
    batteryCostEurKwh: parsed.data.batteryCostEurKwh ?? 350,
    annualSavingsEur: result.annualSavingsEur,
    roiYears: result.roiYears,
    peakReductionPct: result.peakReductionPct,
    selfConsumptionPct: result.selfConsumptionPct,
    costWithoutBess: result.costWithoutBess,
    costWithBess: result.costWithBess,
    monthlyBreakdown: result.monthlyBreakdown,
    hourlyData: result.hourlyData,
  }).returning();

  res.status(201).json(GetSimulationResponse.parse(serializeSimulation({
    ...simulation,
    profileName: profile.name,
    tariffName: tariff.name,
    monthlyBreakdown: simulation.monthlyBreakdown,
  } as any)));
});

router.get("/simulations/:id", async (req, res): Promise<void> => {
  const params = GetSimulationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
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
      costWithoutBess: simulationsTable.costWithoutBess,
      costWithBess: simulationsTable.costWithBess,
      monthlyBreakdown: simulationsTable.monthlyBreakdown,
      profileName: consumptionProfilesTable.name,
      tariffName: electricityTariffsTable.name,
      createdAt: simulationsTable.createdAt,
    })
    .from(simulationsTable)
    .leftJoin(consumptionProfilesTable, eq(simulationsTable.profileId, consumptionProfilesTable.id))
    .leftJoin(electricityTariffsTable, eq(simulationsTable.tariffId, electricityTariffsTable.id))
    .where(eq(simulationsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Simulation not found" });
    return;
  }

  res.json(GetSimulationResponse.parse(serializeSimulation(row as any)));
});

router.delete("/simulations/:id", async (req, res): Promise<void> => {
  const params = DeleteSimulationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(simulationsTable).where(eq(simulationsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Simulation not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/simulations/:id/hourly", async (req, res): Promise<void> => {
  const params = GetSimulationHourlyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [simulation] = await db.select({ hourlyData: simulationsTable.hourlyData }).from(simulationsTable).where(eq(simulationsTable.id, params.data.id));
  if (!simulation) {
    res.status(404).json({ error: "Simulation not found" });
    return;
  }

  res.json(GetSimulationHourlyResponse.parse(simulation.hourlyData));
});

export default router;
