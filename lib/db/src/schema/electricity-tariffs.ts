import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const electricityTariffsTable = pgTable("electricity_tariffs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(),
  periods: jsonb("periods").notNull().$type<{ period: string; priceEurKwh: number; startHour: number; endHour: number }[]>(),
});

export const insertElectricityTariffSchema = createInsertSchema(electricityTariffsTable).omit({ id: true });
export type InsertElectricityTariff = z.infer<typeof insertElectricityTariffSchema>;
export type ElectricityTariff = typeof electricityTariffsTable.$inferSelect;
