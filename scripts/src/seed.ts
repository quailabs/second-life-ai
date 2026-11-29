import { db, pool } from "@workspace/db";
import { consumptionProfilesTable, electricityTariffsTable, simulationsTable, scenariosTable, scenarioSimulationsTable } from "@workspace/db";
import { runBessSimulation } from "../../artifacts/api-server/src/lib/bess-engine";

function generateOfficeProfile(): { hour: number; kwh: number }[] {
  const data: { hour: number; kwh: number }[] = [];
  for (let h = 0; h < 24; h++) {
    let kwh: number;
    if (h >= 8 && h <= 18) {
      kwh = 45 + Math.sin(((h - 8) / 10) * Math.PI) * 25 + (Math.random() - 0.5) * 5;
    } else if (h >= 6 && h < 8) {
      kwh = 15 + (h - 6) * 12 + (Math.random() - 0.5) * 3;
    } else if (h > 18 && h <= 20) {
      kwh = 35 - (h - 18) * 10 + (Math.random() - 0.5) * 3;
    } else {
      kwh = 8 + (Math.random() - 0.5) * 2;
    }
    data.push({ hour: h, kwh: Math.round(kwh * 100) / 100 });
  }
  return data;
}

function generateFactoryProfile(): { hour: number; kwh: number }[] {
  const data: { hour: number; kwh: number }[] = [];
  for (let h = 0; h < 24; h++) {
    let kwh: number;
    if (h >= 6 && h <= 22) {
      kwh = 120 + Math.sin(((h - 6) / 16) * Math.PI) * 60 + (Math.random() - 0.5) * 15;
      if (h >= 10 && h <= 14) kwh += 30;
    } else {
      kwh = 25 + (Math.random() - 0.5) * 5;
    }
    data.push({ hour: h, kwh: Math.round(kwh * 100) / 100 });
  }
  return data;
}

function generateCommerceProfile(): { hour: number; kwh: number }[] {
  const data: { hour: number; kwh: number }[] = [];
  for (let h = 0; h < 24; h++) {
    let kwh: number;
    if (h >= 9 && h <= 21) {
      kwh = 30 + Math.sin(((h - 9) / 12) * Math.PI) * 20 + (Math.random() - 0.5) * 4;
      if (h >= 17 && h <= 20) kwh += 15;
    } else if (h >= 7 && h < 9) {
      kwh = 10 + (h - 7) * 8 + (Math.random() - 0.5) * 2;
    } else {
      kwh = 5 + (Math.random() - 0.5) * 1;
    }
    data.push({ hour: h, kwh: Math.round(kwh * 100) / 100 });
  }
  return data;
}

async function seed() {
  console.log("Seeding database...");

  await db.delete(scenarioSimulationsTable);
  await db.delete(scenariosTable);
  await db.delete(simulationsTable);
  await db.delete(electricityTariffsTable);
  await db.delete(consumptionProfilesTable);

  const officeHourly = generateOfficeProfile();
  const factoryHourly = generateFactoryProfile();
  const commerceHourly = generateCommerceProfile();

  const officePeak = Math.max(...officeHourly.map(h => h.kwh));
  const officeAvg = officeHourly.reduce((s, h) => s + h.kwh, 0) / 24;
  const factoryPeak = Math.max(...factoryHourly.map(h => h.kwh));
  const factoryAvg = factoryHourly.reduce((s, h) => s + h.kwh, 0) / 24;
  const commercePeak = Math.max(...commerceHourly.map(h => h.kwh));
  const commerceAvg = commerceHourly.reduce((s, h) => s + h.kwh, 0) / 24;

  const [officeProfile, factoryProfile, commerceProfile] = await db.insert(consumptionProfilesTable).values([
    {
      name: "Oficina Corporativa",
      type: "oficina",
      peakKw: Math.round(officePeak * 10) / 10,
      avgKw: Math.round(officeAvg * 10) / 10,
      annualKwh: Math.round(officeAvg * 24 * 365),
      description: "Perfil tipico de oficina corporativa con horario 8:00-18:00. Consumo concentrado en horas laborales con picos de climatizacion.",
      hourlyData: officeHourly,
    },
    {
      name: "Fabrica Industrial",
      type: "fabrica",
      peakKw: Math.round(factoryPeak * 10) / 10,
      avgKw: Math.round(factoryAvg * 10) / 10,
      annualKwh: Math.round(factoryAvg * 24 * 365),
      description: "Perfil de nave industrial con produccion continua 6:00-22:00. Alto consumo base con picos en turnos de produccion.",
      hourlyData: factoryHourly,
    },
    {
      name: "Centro Comercial",
      type: "comercio",
      peakKw: Math.round(commercePeak * 10) / 10,
      avgKw: Math.round(commerceAvg * 10) / 10,
      annualKwh: Math.round(commerceAvg * 24 * 365),
      description: "Perfil de centro comercial con horario extendido 9:00-21:00. Picos por iluminacion y climatizacion en horario de tarde.",
      hourlyData: commerceHourly,
    },
  ]).returning();

  const [tariff20TD, tariff30TD, tariff61TD] = await db.insert(electricityTariffsTable).values([
    {
      name: "Tarifa 2.0TD",
      description: "Tarifa regulada para suministros de baja tension hasta 15 kW. Tres periodos horarios.",
      type: "2.0TD",
      periods: [
        { period: "Punta", priceEurKwh: 0.187, startHour: 10, endHour: 14 },
        { period: "Llano", priceEurKwh: 0.143, startHour: 8, endHour: 10 },
        { period: "Llano", priceEurKwh: 0.143, startHour: 14, endHour: 18 },
        { period: "Valle", priceEurKwh: 0.089, startHour: 0, endHour: 8 },
        { period: "Llano", priceEurKwh: 0.143, startHour: 18, endHour: 22 },
        { period: "Valle", priceEurKwh: 0.089, startHour: 22, endHour: 24 },
      ],
    },
    {
      name: "Tarifa 3.0TD",
      description: "Tarifa para suministros de baja tension con potencia superior a 15 kW. Seis periodos horarios.",
      type: "3.0TD",
      periods: [
        { period: "P1-Punta", priceEurKwh: 0.215, startHour: 10, endHour: 14 },
        { period: "P2-Llano Alto", priceEurKwh: 0.178, startHour: 8, endHour: 10 },
        { period: "P3-Llano", priceEurKwh: 0.152, startHour: 14, endHour: 18 },
        { period: "P4-Llano Bajo", priceEurKwh: 0.132, startHour: 18, endHour: 22 },
        { period: "P5-Valle", priceEurKwh: 0.098, startHour: 22, endHour: 24 },
        { period: "P6-Supervalle", priceEurKwh: 0.072, startHour: 0, endHour: 8 },
      ],
    },
    {
      name: "Tarifa 6.1TD",
      description: "Tarifa para suministros de alta tension. Seis periodos con diferenciacion estacional.",
      type: "6.1TD",
      periods: [
        { period: "P1-Punta", priceEurKwh: 0.245, startHour: 10, endHour: 14 },
        { period: "P2-Llano Alto", priceEurKwh: 0.198, startHour: 8, endHour: 10 },
        { period: "P3-Llano", priceEurKwh: 0.165, startHour: 14, endHour: 18 },
        { period: "P4-Llano Bajo", priceEurKwh: 0.142, startHour: 18, endHour: 22 },
        { period: "P5-Valle", priceEurKwh: 0.105, startHour: 22, endHour: 24 },
        { period: "P6-Supervalle", priceEurKwh: 0.068, startHour: 0, endHour: 8 },
      ],
    },
  ]).returning();

  const sim1Result = runBessSimulation(
    officeHourly,
    tariff30TD.periods as any,
    { batteryCapacityKwh: 100, batteryPowerKw: 50, batteryEfficiency: 0.92, businessModel: "load_shifting", batteryCostEurKwh: 350 }
  );

  const sim2Result = runBessSimulation(
    factoryHourly,
    tariff61TD.periods as any,
    { batteryCapacityKwh: 250, batteryPowerKw: 100, batteryEfficiency: 0.9, businessModel: "peak_shaving", batteryCostEurKwh: 320 }
  );

  const sim3Result = runBessSimulation(
    commerceHourly,
    tariff30TD.periods as any,
    { batteryCapacityKwh: 150, batteryPowerKw: 75, batteryEfficiency: 0.91, businessModel: "arbitrage", batteryCostEurKwh: 340 }
  );

  const [sim1, sim2, sim3] = await db.insert(simulationsTable).values([
    {
      name: "Oficina - Load Shifting 100kWh",
      profileId: officeProfile.id,
      tariffId: tariff30TD.id,
      batteryCapacityKwh: 100,
      batteryPowerKw: 50,
      batteryEfficiency: 0.92,
      businessModel: "load_shifting",
      batteryCostEurKwh: 350,
      ...sim1Result,
    },
    {
      name: "Fabrica - Peak Shaving 250kWh",
      profileId: factoryProfile.id,
      tariffId: tariff61TD.id,
      batteryCapacityKwh: 250,
      batteryPowerKw: 100,
      batteryEfficiency: 0.9,
      businessModel: "peak_shaving",
      batteryCostEurKwh: 320,
      ...sim2Result,
    },
    {
      name: "Comercio - Arbitraje 150kWh",
      profileId: commerceProfile.id,
      tariffId: tariff30TD.id,
      batteryCapacityKwh: 150,
      batteryPowerKw: 75,
      batteryEfficiency: 0.91,
      businessModel: "arbitrage",
      batteryCostEurKwh: 340,
      ...sim3Result,
    },
  ]).returning();

  const [scenario] = await db.insert(scenariosTable).values({
    name: "Comparativa Modelos de Negocio",
    description: "Comparacion entre load shifting, peak shaving y arbitraje para diferentes tipos de instalaciones C&I",
  }).returning();

  await db.insert(scenarioSimulationsTable).values([
    { scenarioId: scenario.id, simulationId: sim1.id },
    { scenarioId: scenario.id, simulationId: sim2.id },
    { scenarioId: scenario.id, simulationId: sim3.id },
  ]);

  console.log("Seed complete!");
  console.log(`  - ${3} consumption profiles`);
  console.log(`  - ${3} electricity tariffs`);
  console.log(`  - ${3} simulations`);
  console.log(`  - ${1} scenario with ${3} simulations`);

  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
