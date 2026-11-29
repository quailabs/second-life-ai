import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { electricityTariffsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListTariffsResponse,
  GetTariffParams,
  GetTariffResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tariffs", async (_req, res): Promise<void> => {
  const tariffs = await db.select({
    id: electricityTariffsTable.id,
    name: electricityTariffsTable.name,
    description: electricityTariffsTable.description,
    type: electricityTariffsTable.type,
  }).from(electricityTariffsTable);
  res.json(ListTariffsResponse.parse(tariffs));
});

router.get("/tariffs/:id", async (req, res): Promise<void> => {
  const params = GetTariffParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [tariff] = await db.select().from(electricityTariffsTable).where(eq(electricityTariffsTable.id, params.data.id));
  if (!tariff) {
    res.status(404).json({ error: "Tariff not found" });
    return;
  }

  res.json(GetTariffResponse.parse({
    ...tariff,
    periods: tariff.periods,
  }));
});

export default router;
