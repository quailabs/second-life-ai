import { pgTable, serial, text, real, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { consumptionProfilesTable } from "./consumption-profiles";
import { electricityTariffsTable } from "./electricity-tariffs";

export const simulationsTable = pgTable("simulations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  profileId: integer("profile_id").notNull().references(() => consumptionProfilesTable.id),
  tariffId: integer("tariff_id").notNull().references(() => electricityTariffsTable.id),
  batteryCapacityKwh: real("battery_capacity_kwh").notNull(),
  batteryPowerKw: real("battery_power_kw").notNull(),
  batteryEfficiency: real("battery_efficiency").notNull().default(0.9),
  businessModel: text("business_model").notNull(),
  batteryCostEurKwh: real("battery_cost_eur_kwh").notNull().default(350),
  annualSavingsEur: real("annual_savings_eur").notNull().default(0),
  roiYears: real("roi_years").notNull().default(0),
  peakReductionPct: real("peak_reduction_pct").notNull().default(0),
  selfConsumptionPct: real("self_consumption_pct").notNull().default(0),
  costWithoutBess: real("cost_without_bess").notNull().default(0),
  costWithBess: real("cost_with_bess").notNull().default(0),
  monthlyBreakdown: jsonb("monthly_breakdown").notNull().$type<{ month: number; costWithout: number; costWith: number; savings: number }[]>().default([]),
  hourlyData: jsonb("hourly_data").notNull().$type<{ hour: number; consumption: number; gridPurchase: number; batteryCharge: number; batteryDischarge: number; stateOfCharge: number; tariffPrice: number }[]>().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSimulationSchema = createInsertSchema(simulationsTable).omit({ id: true, createdAt: true, annualSavingsEur: true, roiYears: true, peakReductionPct: true, selfConsumptionPct: true, costWithoutBess: true, costWithBess: true, monthlyBreakdown: true, hourlyData: true });
export type InsertSimulation = z.infer<typeof insertSimulationSchema>;
export type Simulation = typeof simulationsTable.$inferSelect;
