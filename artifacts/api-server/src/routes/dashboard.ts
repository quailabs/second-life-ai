import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { simulationsTable, scenariosTable, consumptionProfilesTable, electricityTariffsTable } from "@workspace/db";
import { desc, sql, eq } from "drizzle-orm";
import {
  GetDashboardSummaryResponse,
  GetRecentSimulationsQueryParams,
  GetRecentSimulationsResponse,
  GetSavingsByModelResponse,
} from "@workspace/api-zod";
import { serializeSimulation, serializeSimulations } from "../lib/serialize";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const simulations = await db.select({
    annualSavingsEur: simulationsTable.annualSavingsEur,
    roiYears: simulationsTable.roiYears,
    peakReductionPct: simulationsTable.peakReductionPct,
    selfConsumptionPct: simulationsTable.selfConsumptionPct,
  }).from(simulationsTable);

  const scenarioCount = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(scenariosTable);

  const totalSimulations = simulations.length;
  const totalScenarios = scenarioCount[0]?.count ?? 0;

  let avgSavingsEur = 0;
  let avgRoiYears = 0;
  let avgPeakReduction = 0;
  let avgSelfConsumption = 0;

  if (totalSimulations > 0) {
    avgSavingsEur = simulations.reduce((s, sim) => s + sim.annualSavingsEur, 0) / totalSimulations;
    avgRoiYears = simulations.reduce((s, sim) => s + sim.roiYears, 0) / totalSimulations;
    avgPeakReduction = simulations.reduce((s, sim) => s + sim.peakReductionPct, 0) / totalSimulations;
    avgSelfConsumption = simulations.reduce((s, sim) => s + sim.selfConsumptionPct, 0) / totalSimulations;
  }

  let bestSimulation = null;
  if (totalSimulations > 0) {
    const [best] = await db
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
      .orderBy(desc(simulationsTable.annualSavingsEur))
      .limit(1);
    bestSimulation = best ? serializeSimulation(best as any) : null;
  }

  res.json(GetDashboardSummaryResponse.parse({
    totalSimulations,
    totalScenarios,
    avgSavingsEur: Math.round(avgSavingsEur * 100) / 100,
    avgRoiYears: Math.round(avgRoiYears * 10) / 10,
    avgPeakReduction: Math.round(avgPeakReduction * 10) / 10,
    avgSelfConsumption: Math.round(avgSelfConsumption * 10) / 10,
    bestSimulation,
  }));
});

router.get("/dashboard/recent-simulations", async (req, res): Promise<void> => {
  const queryParams = GetRecentSimulationsQueryParams.safeParse(req.query);
  const limit = queryParams.success ? (queryParams.data.limit ?? 5) : 5;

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
    .orderBy(desc(simulationsTable.createdAt))
    .limit(limit);

  res.json(GetRecentSimulationsResponse.parse(serializeSimulations(simulations as any)));
});

router.get("/dashboard/savings-by-model", async (_req, res): Promise<void> => {
  const results = await db
    .select({
      businessModel: simulationsTable.businessModel,
      totalSavings: sql<number>`cast(sum(${simulationsTable.annualSavingsEur}) as real)`,
      simulationCount: sql<number>`cast(count(*) as int)`,
      avgRoiYears: sql<number>`cast(avg(${simulationsTable.roiYears}) as real)`,
    })
    .from(simulationsTable)
    .groupBy(simulationsTable.businessModel);

  res.json(GetSavingsByModelResponse.parse(results.map(r => ({
    ...r,
    totalSavings: Math.round((r.totalSavings ?? 0) * 100) / 100,
    avgRoiYears: Math.round((r.avgRoiYears ?? 0) * 10) / 10,
  }))));
});

export default router;
