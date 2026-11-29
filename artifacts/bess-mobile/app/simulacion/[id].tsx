import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import {
  useGetSimulation,
  useGetSimulationHourly,
  getGetSimulationQueryKey,
  getGetSimulationHourlyQueryKey,
} from "@workspace/api-client-react";

import { Card } from "@/components/Card";
import { MetricCard } from "@/components/MetricCard";
import { useColors } from "@/hooks/useColors";
import { formatCurrency, businessModelLabel } from "@/lib/format";

export default function SimulationDetail() {
  const colors = useColors();
  const params = useLocalSearchParams<{ id: string }>();
  const id = parseInt(params.id ?? "0", 10);

  const sim = useGetSimulation(id, {
    query: {
      enabled: id > 0,
      queryKey: getGetSimulationQueryKey(id),
    },
  });
  const hourly = useGetSimulationHourly(id, {
    query: {
      enabled: id > 0,
      queryKey: getGetSimulationHourlyQueryKey(id),
    },
  });

  if (sim.isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (sim.isError || !sim.data) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={32} color={colors.destructive} />
        <Text style={[styles.errorText, { color: colors.foreground }]}>
          Simulación no encontrada
        </Text>
      </View>
    );
  }

  const s = sim.data;
  type Hour = NonNullable<typeof hourly.data>[number];
  const peakHourly = hourly.data
    ? Math.max(...hourly.data.map((h: Hour) => h.consumption))
    : 0;
  const peakGrid = hourly.data
    ? Math.max(...hourly.data.map((h: Hour) => h.gridPurchase))
    : 0;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <View>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {s.name}
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {s.batteryCapacityKwh} kWh / {s.batteryPowerKw} kW
        </Text>
        <View
          style={[
            styles.modelBadge,
            { backgroundColor: colors.muted, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.modelText, { color: colors.foreground }]}>
            {businessModelLabel(s.businessModel)}
          </Text>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <MetricCard
          label="Ahorro Anual"
          value={formatCurrency(s.annualSavingsEur)}
          icon="trending-up"
          accentColor={colors.success}
          caption={`Antes: ${formatCurrency(s.costWithoutBess)}`}
        />
        <MetricCard
          label="Payback (ROI)"
          value={`${s.roiYears.toFixed(1)} años`}
          icon="clock"
          accentColor={colors.primary}
          caption={`CAPEX ${formatCurrency(s.batteryCapacityKwh * s.batteryCostEurKwh)}`}
        />
        <MetricCard
          label="Reducción Pico"
          value={`${s.peakReductionPct.toFixed(1)}%`}
          icon="bar-chart"
          accentColor={colors.chart4}
          caption="Potencia máxima"
        />
        <MetricCard
          label="Autoconsumo"
          value={`${s.selfConsumptionPct.toFixed(1)}%`}
          icon="zap"
          accentColor={colors.secondary}
          caption="Uso de batería"
        />
      </View>

      <Card>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Configuración
        </Text>
        <ConfigRow label="Perfil" value={s.profileName} colors={colors} />
        <ConfigRow label="Tarifa" value={s.tariffName} colors={colors} />
        <ConfigRow
          label="Eficiencia"
          value={`${(s.batteryEfficiency * 100).toFixed(0)}%`}
          colors={colors}
        />
        <ConfigRow
          label="Coste batería"
          value={`${s.batteryCostEurKwh.toFixed(0)} €/kWh`}
          colors={colors}
        />
      </Card>

      {hourly.data && hourly.data.length > 0 && (
        <Card>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Operación Horaria (24h)
          </Text>
          <Text
            style={[styles.chartCaption, { color: colors.mutedForeground }]}
          >
            Pico consumo: {peakHourly.toFixed(0)} kW • Pico red:{" "}
            {peakGrid.toFixed(0)} kW
          </Text>
          <View style={styles.barChart}>
            {hourly.data.slice(0, 24).map((h: Hour) => {
              const consHeight =
                peakHourly > 0 ? (h.consumption / peakHourly) * 100 : 0;
              const gridHeight =
                peakHourly > 0 ? (h.gridPurchase / peakHourly) * 100 : 0;
              return (
                <View key={h.hour} style={styles.barCol}>
                  <View style={styles.barStack}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${consHeight}%`,
                          backgroundColor: colors.muted,
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${gridHeight}%`,
                          backgroundColor: colors.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
          <View style={styles.hourLabels}>
            <Text style={{ color: colors.mutedForeground, fontSize: 10 }}>
              0h
            </Text>
            <Text style={{ color: colors.mutedForeground, fontSize: 10 }}>
              6h
            </Text>
            <Text style={{ color: colors.mutedForeground, fontSize: 10 }}>
              12h
            </Text>
            <Text style={{ color: colors.mutedForeground, fontSize: 10 }}>
              18h
            </Text>
            <Text style={{ color: colors.mutedForeground, fontSize: 10 }}>
              23h
            </Text>
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: colors.muted }]}
              />
              <Text
                style={[
                  styles.legendText,
                  { color: colors.mutedForeground },
                ]}
              >
                Consumo
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: colors.primary }]}
              />
              <Text
                style={[
                  styles.legendText,
                  { color: colors.mutedForeground },
                ]}
              >
                Compra Red
              </Text>
            </View>
          </View>
        </Card>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function ConfigRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.configRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.configLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.configValue, { color: colors.foreground }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  errorText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  modelBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 8,
  },
  modelText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  chartCaption: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginBottom: 12,
  },
  configRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  configLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  configValue: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  barChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 120,
    gap: 2,
  },
  barCol: {
    flex: 1,
    height: "100%",
  },
  barStack: {
    height: "100%",
    width: "100%",
    justifyContent: "flex-end",
  },
  bar: {
    width: "100%",
    borderRadius: 2,
  },
  hourLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
