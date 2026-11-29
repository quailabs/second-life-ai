import React from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Link } from "expo-router";
import {
  useGetDashboardSummary,
  useGetRecentSimulations,
  useGetSavingsByModel,
  getGetDashboardSummaryQueryKey,
  getGetRecentSimulationsQueryKey,
  getGetSavingsByModelQueryKey,
} from "@workspace/api-client-react";

import { Card } from "@/components/Card";
import { MetricCard } from "@/components/MetricCard";
import { useColors } from "@/hooks/useColors";
import { formatCurrency, businessModelLabel } from "@/lib/format";

export default function Dashboard() {
  const colors = useColors();
  const summary = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() },
  });
  const recent = useGetRecentSimulations(
    { limit: 5 },
    { query: { queryKey: getGetRecentSimulationsQueryKey({ limit: 5 }) } }
  );
  const byModel = useGetSavingsByModel({
    query: { queryKey: getGetSavingsByModelQueryKey() },
  });

  const isLoading = summary.isLoading || recent.isLoading || byModel.isLoading;
  const isError = summary.isError || recent.isError || byModel.isError;

  const onRefresh = () => {
    summary.refetch();
    recent.refetch();
    byModel.refetch();
  };

  if (isLoading) {
    return (
      <View
        style={[styles.center, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View
        style={[styles.center, { backgroundColor: colors.background }]}
      >
        <Feather name="alert-circle" size={32} color={colors.destructive} />
        <Text
          style={[
            styles.errorText,
            { color: colors.foreground, marginTop: 12 },
          ]}
        >
          No se pudieron cargar los datos
        </Text>
      </View>
    );
  }

  const s = summary.data!;
  const sims = recent.data ?? [];
  const models = byModel.data ?? [];

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={summary.isFetching}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.metricsGrid}>
        <MetricCard
          label="Ahorro Promedio"
          value={formatCurrency(s.avgSavingsEur)}
          icon="trending-up"
          accentColor={colors.success}
          caption={`${s.totalSimulations} simulaciones`}
        />
        <MetricCard
          label="ROI Promedio"
          value={`${s.avgRoiYears.toFixed(1)} años`}
          icon="clock"
          accentColor={colors.primary}
          caption="Payback medio"
        />
        <MetricCard
          label="Reducción Pico"
          value={`${s.avgPeakReduction.toFixed(1)}%`}
          icon="bar-chart-2"
          accentColor={colors.chart4}
          caption="Promedio"
        />
        <MetricCard
          label="Autoconsumo"
          value={`${s.avgSelfConsumption.toFixed(1)}%`}
          icon="zap"
          accentColor={colors.secondary}
          caption={`${s.totalScenarios} escenarios`}
        />
      </View>

      {models.length > 0 && (
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Ahorro por Modelo
          </Text>
          {models.map((m: typeof models[number]) => (
            <View key={m.businessModel} style={styles.modelRow}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.modelLabel, { color: colors.foreground }]}
                >
                  {businessModelLabel(m.businessModel)}
                </Text>
                <Text
                  style={[
                    styles.modelCount,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {m.simulationCount} simulaciones
                </Text>
              </View>
              <Text style={[styles.modelValue, { color: colors.success }]}>
                {formatCurrency(m.totalSavings)}
              </Text>
            </View>
          ))}
        </Card>
      )}

      <Card style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Simulaciones Recientes
        </Text>
        {sims.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather
              name="inbox"
              size={28}
              color={colors.mutedForeground}
            />
            <Text
              style={[
                styles.emptyText,
                { color: colors.mutedForeground },
              ]}
            >
              Aún no hay simulaciones
            </Text>
          </View>
        ) : (
          sims.map((sim: typeof sims[number]) => (
            <Link
              key={sim.id}
              href={{
                pathname: "/simulacion/[id]",
                params: { id: sim.id.toString() },
              }}
              asChild
            >
              <Pressable
                style={({ pressed }) => [
                  styles.simRow,
                  { borderBottomColor: colors.border, opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.simName,
                      { color: colors.foreground },
                    ]}
                    numberOfLines={1}
                  >
                    {sim.name}
                  </Text>
                  <Text
                    style={[
                      styles.simMeta,
                      { color: colors.mutedForeground },
                    ]}
                    numberOfLines={1}
                  >
                    {sim.batteryCapacityKwh} kWh •{" "}
                    {businessModelLabel(sim.businessModel)}
                  </Text>
                </View>
                <View style={styles.simRight}>
                  <Text
                    style={[styles.simSavings, { color: colors.success }]}
                  >
                    {formatCurrency(sim.annualSavingsEur)}
                  </Text>
                  <Feather
                    name="chevron-right"
                    size={18}
                    color={colors.mutedForeground}
                  />
                </View>
              </Pressable>
            </Link>
          ))
        )}
      </Card>

      <View style={{ height: 80 }} />
    </ScrollView>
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
  },
  errorText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  modelRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  modelLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  modelCount: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  modelValue: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  simRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  simName: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  simMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  simRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  simSavings: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  emptyState: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
});
