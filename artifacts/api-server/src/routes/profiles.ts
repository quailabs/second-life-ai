import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { consumptionProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListProfilesResponse,
  GetProfileParams,
  GetProfileResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/profiles", async (_req, res): Promise<void> => {
  const profiles = await db.select({
    id: consumptionProfilesTable.id,
    name: consumptionProfilesTable.name,
    type: consumptionProfilesTable.type,
    peakKw: consumptionProfilesTable.peakKw,
    avgKw: consumptionProfilesTable.avgKw,
    annualKwh: consumptionProfilesTable.annualKwh,
    description: consumptionProfilesTable.description,
  }).from(consumptionProfilesTable);
  res.json(ListProfilesResponse.parse(profiles));
});

router.get("/profiles/:id", async (req, res): Promise<void> => {
  const params = GetProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [profile] = await db.select().from(consumptionProfilesTable).where(eq(consumptionProfilesTable.id, params.data.id));
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json(GetProfileResponse.parse({
    ...profile,
    hourlyData: profile.hourlyData,
  }));
});

export default router;
