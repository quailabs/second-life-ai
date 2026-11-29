import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { consumptionProfilesTable, electricityTariffsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RunSensitivityAnalysisBody, RunSensitivityAnalysisResponse } from "@workspace/api-zod";
import { runSensitivitySweep } from "../lib/bess-engine";

const router: IRouter = Router();

router.post("/simulations/sensitivity", async (req, res): Promise<void> => {
  const parsed = RunSensitivityAnalysisBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db
    .select()
    .from(consumptionProfilesTable)
    .where(eq(consumptionProfilesTable.id, parsed.data.profileId));
  if (!profile) {
    res.status(400).json({ error: "Profile not found" });
    return;
  }

  const [tariff] = await db
    .select()
    .from(electricityTariffsTable)
    .where(eq(electricityTariffsTable.id, parsed.data.tariffId));
  if (!tariff) {
    res.status(400).json({ error: "Tariff not found" });
    return;
  }

  if (parsed.data.maxCapacityKwh <= parsed.data.minCapacityKwh) {
    res.status(400).json({ error: "maxCapacityKwh must be greater than minCapacityKwh" });
    return;
  }

  const points = runSensitivitySweep(
    profile.hourlyData as { hour: number; kwh: number }[],
    tariff.periods as { period: string; priceEurKwh: number; startHour: number; endHour: number }[],
    {
      batteryPowerKw: parsed.data.batteryPowerKw,
      batteryEfficiency: parsed.data.batteryEfficiency ?? 0.9,
      businessModel: parsed.data.businessModel,
      batteryCostEurKwh: parsed.data.batteryCostEurKwh ?? 350,
    },
    parsed.data.minCapacityKwh,
    parsed.data.maxCapacityKwh,
    parsed.data.steps
  );

  const validPoints = points.filter(p => p.annualSavingsEur > 0 && p.roiYears < 99);
  const optimal = validPoints.length > 0
    ? validPoints.reduce((best, cur) => (cur.roiYears < best.roiYears ? cur : best))
    : points[0];

  res.json(RunSensitivityAnalysisResponse.parse({
    profileName: profile.name,
    tariffName: tariff.name,
    businessModel: parsed.data.businessModel,
    points,
    optimalCapacityKwh: optimal.capacityKwh,
  }));
});

export default router;
