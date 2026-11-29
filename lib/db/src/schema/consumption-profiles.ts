import { pgTable, serial, text, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const consumptionProfilesTable = pgTable("consumption_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  peakKw: real("peak_kw").notNull(),
  avgKw: real("avg_kw").notNull(),
  annualKwh: real("annual_kwh").notNull(),
  description: text("description").notNull(),
  hourlyData: jsonb("hourly_data").notNull().$type<{ hour: number; kwh: number }[]>(),
});

export const insertConsumptionProfileSchema = createInsertSchema(consumptionProfilesTable).omit({ id: true });
export type InsertConsumptionProfile = z.infer<typeof insertConsumptionProfileSchema>;
export type ConsumptionProfile = typeof consumptionProfilesTable.$inferSelect;
