interface HourlyConsumption {
  hour: number;
  kwh: number;
}

interface TariffPeriod {
  period: string;
  priceEurKwh: number;
  startHour: number;
  endHour: number;
}

interface BessParams {
  batteryCapacityKwh: number;
  batteryPowerKw: number;
  batteryEfficiency: number;
  businessModel: string;
  batteryCostEurKwh: number;
}

interface HourlyResult {
  hour: number;
  consumption: number;
  gridPurchase: number;
  batteryCharge: number;
  batteryDischarge: number;
  stateOfCharge: number;
  tariffPrice: number;
}

interface MonthlyBreakdown {
  month: number;
  costWithout: number;
  costWith: number;
  savings: number;
}

interface SimulationOutput {
  annualSavingsEur: number;
  roiYears: number;
  peakReductionPct: number;
  selfConsumptionPct: number;
  costWithoutBess: number;
  costWithBess: number;
  monthlyBreakdown: MonthlyBreakdown[];
  hourlyData: HourlyResult[];
}

function getTariffPrice(hour: number, periods: TariffPeriod[]): number {
  for (const p of periods) {
    if (p.startHour <= p.endHour) {
      if (hour >= p.startHour && hour < p.endHour) return p.priceEurKwh;
    } else {
      if (hour >= p.startHour || hour < p.endHour) return p.priceEurKwh;
    }
  }
  return periods[0]?.priceEurKwh ?? 0.1;
}

function simulateLoadShifting(
  hourlyConsumption: HourlyConsumption[],
  periods: TariffPeriod[],
  params: BessParams
): { hourlyResults: HourlyResult[]; costWithout: number; costWith: number } {
  const results: HourlyResult[] = [];
  let soc = 0;
  let costWithout = 0;
  let costWith = 0;

  const sortedPrices = hourlyConsumption.map((h) => ({
    hour: h.hour,
    price: getTariffPrice(h.hour, periods),
  })).sort((a, b) => a.price - b.price);

  const cheapHours = new Set(sortedPrices.slice(0, 8).map((h) => h.hour));

  for (const h of hourlyConsumption) {
    const price = getTariffPrice(h.hour, periods);
    const consumption = h.kwh;
    let charge = 0;
    let discharge = 0;

    costWithout += consumption * price;

    if (cheapHours.has(h.hour)) {
      const availableCapacity = params.batteryCapacityKwh - soc;
      charge = Math.min(params.batteryPowerKw, availableCapacity, consumption * 0.5);
      soc += charge * params.batteryEfficiency;
    } else {
      const availableEnergy = Math.min(soc, params.batteryPowerKw);
      discharge = Math.min(availableEnergy, consumption);
      soc -= discharge;
    }

    const gridPurchase = consumption - discharge + charge;
    costWith += gridPurchase * price;

    results.push({
      hour: h.hour,
      consumption,
      gridPurchase: Math.max(0, gridPurchase),
      batteryCharge: charge,
      batteryDischarge: discharge,
      stateOfCharge: soc,
      tariffPrice: price,
    });
  }

  return { hourlyResults: results, costWithout, costWith };
}

function simulatePeakShaving(
  hourlyConsumption: HourlyConsumption[],
  periods: TariffPeriod[],
  params: BessParams
): { hourlyResults: HourlyResult[]; costWithout: number; costWith: number } {
  const results: HourlyResult[] = [];
  let soc = params.batteryCapacityKwh * 0.8;
  let costWithout = 0;
  let costWith = 0;

  const avgConsumption = hourlyConsumption.reduce((s, h) => s + h.kwh, 0) / hourlyConsumption.length;
  const peakThreshold = avgConsumption * 1.2;

  for (const h of hourlyConsumption) {
    const price = getTariffPrice(h.hour, periods);
    const consumption = h.kwh;
    let charge = 0;
    let discharge = 0;

    costWithout += consumption * price;

    if (consumption > peakThreshold) {
      const excessPower = consumption - peakThreshold;
      discharge = Math.min(excessPower, soc, params.batteryPowerKw);
      soc -= discharge;
    } else if (consumption < avgConsumption * 0.7) {
      const availableCapacity = params.batteryCapacityKwh - soc;
      charge = Math.min(params.batteryPowerKw * 0.5, availableCapacity);
      soc += charge * params.batteryEfficiency;
    }

    const gridPurchase = consumption - discharge + charge;
    costWith += gridPurchase * price;

    results.push({
      hour: h.hour,
      consumption,
      gridPurchase: Math.max(0, gridPurchase),
      batteryCharge: charge,
      batteryDischarge: discharge,
      stateOfCharge: soc,
      tariffPrice: price,
    });
  }

  return { hourlyResults: results, costWithout, costWith };
}

function simulateArbitrage(
  hourlyConsumption: HourlyConsumption[],
  periods: TariffPeriod[],
  params: BessParams
): { hourlyResults: HourlyResult[]; costWithout: number; costWith: number } {
  const results: HourlyResult[] = [];
  let soc = 0;
  let costWithout = 0;
  let costWith = 0;

  const prices = hourlyConsumption.map((h) => getTariffPrice(h.hour, periods));
  const avgPrice = prices.reduce((s, p) => s + p, 0) / prices.length;

  for (const h of hourlyConsumption) {
    const price = getTariffPrice(h.hour, periods);
    const consumption = h.kwh;
    let charge = 0;
    let discharge = 0;

    costWithout += consumption * price;

    if (price < avgPrice * 0.8) {
      const availableCapacity = params.batteryCapacityKwh - soc;
      charge = Math.min(params.batteryPowerKw, availableCapacity);
      soc += charge * params.batteryEfficiency;
    } else if (price > avgPrice * 1.2 && soc > 0) {
      discharge = Math.min(soc, params.batteryPowerKw, consumption);
      soc -= discharge;
    }

    const gridPurchase = consumption - discharge + charge;
    costWith += gridPurchase * price;

    results.push({
      hour: h.hour,
      consumption,
      gridPurchase: Math.max(0, gridPurchase),
      batteryCharge: charge,
      batteryDischarge: discharge,
      stateOfCharge: soc,
      tariffPrice: price,
    });
  }

  return { hourlyResults: results, costWithout, costWith };
}

function simulateSurplus(
  hourlyConsumption: HourlyConsumption[],
  periods: TariffPeriod[],
  params: BessParams
): { hourlyResults: HourlyResult[]; costWithout: number; costWith: number } {
  const results: HourlyResult[] = [];
  let soc = 0;
  let costWithout = 0;
  let costWith = 0;

  for (const h of hourlyConsumption) {
    const price = getTariffPrice(h.hour, periods);
    const consumption = h.kwh;
    let charge = 0;
    let discharge = 0;

    const solarFactor = h.hour >= 8 && h.hour <= 18
      ? Math.sin(((h.hour - 8) / 10) * Math.PI) * consumption * 0.6
      : 0;

    const netConsumption = consumption - solarFactor;
    costWithout += consumption * price;

    if (netConsumption < 0) {
      const surplus = Math.abs(netConsumption);
      const availableCapacity = params.batteryCapacityKwh - soc;
      charge = Math.min(surplus, params.batteryPowerKw, availableCapacity);
      soc += charge * params.batteryEfficiency;
      costWith += 0;
    } else {
      if (soc > 0 && h.hour >= 18) {
        discharge = Math.min(soc, params.batteryPowerKw, netConsumption);
        soc -= discharge;
      }
      costWith += (netConsumption - discharge) * price;
    }

    results.push({
      hour: h.hour,
      consumption,
      gridPurchase: Math.max(0, consumption - solarFactor - discharge + charge),
      batteryCharge: charge,
      batteryDischarge: discharge,
      stateOfCharge: soc,
      tariffPrice: price,
    });
  }

  return { hourlyResults: results, costWithout, costWith };
}

function simulateTemporalDecoupling(
  hourlyConsumption: HourlyConsumption[],
  periods: TariffPeriod[],
  params: BessParams
): { hourlyResults: HourlyResult[]; costWithout: number; costWith: number } {
  const results: HourlyResult[] = [];
  let soc = params.batteryCapacityKwh * 0.5;
  let costWithout = 0;
  let costWith = 0;

  for (const h of hourlyConsumption) {
    const price = getTariffPrice(h.hour, periods);
    const consumption = h.kwh;
    let charge = 0;
    let discharge = 0;

    costWithout += consumption * price;

    if (h.hour >= 0 && h.hour < 8) {
      const availableCapacity = params.batteryCapacityKwh - soc;
      charge = Math.min(params.batteryPowerKw * 0.8, availableCapacity);
      soc += charge * params.batteryEfficiency;
    } else if (h.hour >= 10 && h.hour < 14) {
      discharge = Math.min(soc * 0.3, params.batteryPowerKw, consumption);
      soc -= discharge;
    } else if (h.hour >= 18 && h.hour < 22) {
      discharge = Math.min(soc * 0.5, params.batteryPowerKw, consumption);
      soc -= discharge;
    }

    const gridPurchase = consumption - discharge + charge;
    costWith += gridPurchase * price;

    results.push({
      hour: h.hour,
      consumption,
      gridPurchase: Math.max(0, gridPurchase),
      batteryCharge: charge,
      batteryDischarge: discharge,
      stateOfCharge: soc,
      tariffPrice: price,
    });
  }

  return { hourlyResults: results, costWithout, costWith };
}

export function runBessSimulation(
  hourlyConsumption: HourlyConsumption[],
  periods: TariffPeriod[],
  params: BessParams
): SimulationOutput {
  let simulationFn: typeof simulateLoadShifting;

  switch (params.businessModel) {
    case "load_shifting":
      simulationFn = simulateLoadShifting;
      break;
    case "peak_shaving":
      simulationFn = simulatePeakShaving;
      break;
    case "arbitrage":
      simulationFn = simulateArbitrage;
      break;
    case "surplus":
      simulationFn = simulateSurplus;
      break;
    case "temporal_decoupling":
      simulationFn = simulateTemporalDecoupling;
      break;
    default:
      simulationFn = simulateLoadShifting;
  }

  const { hourlyResults, costWithout, costWith } = simulationFn(hourlyConsumption, periods, params);

  const dailySavings = costWithout - costWith;
  const annualSavingsEur = Math.round(dailySavings * 365 * 100) / 100;

  const totalInvestment = params.batteryCapacityKwh * params.batteryCostEurKwh;
  const roiYears = annualSavingsEur > 0 ? Math.round((totalInvestment / annualSavingsEur) * 10) / 10 : 99;

  const originalPeak = Math.max(...hourlyConsumption.map((h) => h.kwh));
  const newPeak = Math.max(...hourlyResults.map((h) => h.gridPurchase));
  const peakReductionPct = originalPeak > 0
    ? Math.round(((originalPeak - newPeak) / originalPeak) * 1000) / 10
    : 0;

  const totalConsumption = hourlyConsumption.reduce((s, h) => s + h.kwh, 0);
  const totalDischarge = hourlyResults.reduce((s, h) => s + h.batteryDischarge, 0);
  const selfConsumptionPct = totalConsumption > 0
    ? Math.round((totalDischarge / totalConsumption) * 1000) / 10
    : 0;

  const monthlyBreakdown: MonthlyBreakdown[] = [];
  for (let month = 1; month <= 12; month++) {
    const seasonFactor = 1 + 0.15 * Math.sin(((month - 1) / 12) * 2 * Math.PI - Math.PI / 2);
    const monthlyCostWithout = (costWithout * 30 * seasonFactor);
    const monthlyCostWith = (costWith * 30 * seasonFactor);
    monthlyBreakdown.push({
      month,
      costWithout: Math.round(monthlyCostWithout * 100) / 100,
      costWith: Math.round(monthlyCostWith * 100) / 100,
      savings: Math.round((monthlyCostWithout - monthlyCostWith) * 100) / 100,
    });
  }

  return {
    annualSavingsEur: Math.max(0, annualSavingsEur),
    roiYears: Math.min(roiYears, 99),
    peakReductionPct: Math.max(0, peakReductionPct),
    selfConsumptionPct: Math.min(100, Math.max(0, selfConsumptionPct)),
    costWithoutBess: Math.round(costWithout * 365 * 100) / 100,
    costWithBess: Math.round(costWith * 365 * 100) / 100,
    monthlyBreakdown,
    hourlyData: hourlyResults,
  };
}

export interface SensitivityPoint {
  capacityKwh: number;
  annualSavingsEur: number;
  roiYears: number;
  peakReductionPct: number;
  selfConsumptionPct: number;
  capexEur: number;
}

export function runSensitivitySweep(
  hourlyConsumption: HourlyConsumption[],
  periods: TariffPeriod[],
  baseParams: Omit<BessParams, "batteryCapacityKwh">,
  minCapacityKwh: number,
  maxCapacityKwh: number,
  steps: number
): SensitivityPoint[] {
  const safeSteps = Math.max(2, Math.min(20, Math.floor(steps)));
  const stepSize = (maxCapacityKwh - minCapacityKwh) / (safeSteps - 1);
  const points: SensitivityPoint[] = [];

  for (let i = 0; i < safeSteps; i++) {
    const capacityKwh = Math.round(minCapacityKwh + i * stepSize);
    const result = runBessSimulation(hourlyConsumption, periods, {
      ...baseParams,
      batteryCapacityKwh: capacityKwh,
    });
    points.push({
      capacityKwh,
      annualSavingsEur: result.annualSavingsEur,
      roiYears: result.roiYears,
      peakReductionPct: result.peakReductionPct,
      selfConsumptionPct: result.selfConsumptionPct,
      capexEur: Math.round(capacityKwh * baseParams.batteryCostEurKwh),
    });
  }

  return points;
}
