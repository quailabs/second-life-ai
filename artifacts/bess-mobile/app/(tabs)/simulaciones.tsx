import React from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Link } from "expo-router";
import {
  useListSimulations,
  getListSimulationsQueryKey,
} from "@workspace/api-client-react";

import { Card } from "@/components/Card";
import { useColors } from "@/hooks/useColors";
import { formatCurrency, businessModelLabel } from "@/lib/format";

export default function SimulationsList() {
  const colors = useColors();
  const sims = useListSimulations({
    query: { queryKey: getListSimulationsQueryKey() },
  });

  if (sims.isLoading) {
    return (
      <View
        style={[styles.center, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (sims.isError) {
    return (
      <View
        style={[styles.center, { backgroundColor: colors.background }]}
      >
        <Feather name="alert-circle" size={32} color={colors.destructive} />
        <Text style={[styles.errorText, { color: colors.foreground }]}>
          No se pudieron cargar las simulaciones
        </Text>
        <Pressable onPress={() => sims.refetch()} style={styles.retryBtn}>
          <Text style={{ color: colors.primary, fontFamily: "Inter_500Medium" }}>
            Reintentar
          </Text>
        </Pressable>
      </View>
    );
  }

  const data = sims.data ?? [];

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.listContent}
      data={data}
      keyExtractor={(item) => item.id.toString()}
      scrollEnabled={data.length > 0}
      refreshControl={
        <RefreshControl
          refreshing={sims.isFetching}
          onRefresh={() => sims.refetch()}
          tintColor={colors.primary}
        />
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Feather name="inbox" size={40} color={colors.mutedForeground} />
          <Text
            style={[styles.emptyTitle, { color: colors.foreground }]}
          >
            Sin simulaciones
          </Text>
          <Text
            style={[
              styles.emptyDesc,
              { color: colors.mutedForeground },
            ]}
          >
            Crea una desde el panel web para verla aquí
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <Link
          href={{
            pathname: "/simulacion/[id]",
            params: { id: item.id.toString() },
          }}
          asChild
        >
          <Pressable>
            {({ pressed }) => (
              <Card
                style={pressed ? { ...styles.simCard, opacity: 0.7 } : styles.simCard}
              >
                <View style={styles.simHeader}>
                  <Text
                    style={[styles.simName, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                  <Feather
                    name="chevron-right"
                    size={18}
                    color={colors.mutedForeground}
                  />
                </View>
                <Text
                  style={[
                    styles.simMeta,
                    { color: colors.mutedForeground },
                  ]}
                  numberOfLines={1}
                >
                  {item.profileName} • {item.tariffName}
                </Text>
                <View style={styles.simStats}>
                  <View style={styles.stat}>
                    <Text
                      style={[
                        styles.statLabel,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      Ahorro
                    </Text>
                    <Text
                      style={[
                        styles.statValue,
                        { color: colors.success },
                      ]}
                    >
                      {formatCurrency(item.annualSavingsEur)}
                    </Text>
                  </View>
                  <View style={styles.stat}>
                    <Text
                      style={[
                        styles.statLabel,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      ROI
                    </Text>
                    <Text
                      style={[
                        styles.statValue,
                        { color: colors.foreground },
                      ]}
                    >
                      {item.roiYears.toFixed(1)}a
                    </Text>
                  </View>
                  <View style={styles.stat}>
                    <Text
                      style={[
                        styles.statLabel,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      Capacidad
                    </Text>
                    <Text
                      style={[
                        styles.statValue,
                        { color: colors.foreground },
                      ]}
                    >
                      {item.batteryCapacityKwh}kWh
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.modelBadge,
                    { backgroundColor: colors.muted },
                  ]}
                >
                  <Text
                    style={[
                      styles.modelText,
                      { color: colors.foreground },
                    ]}
                  >
                    {businessModelLabel(item.businessModel)}
                  </Text>
                </View>
              </Card>
            )}
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 100,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  errorText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  retryBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  simCard: {
    gap: 8,
  },
  simHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  simName: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  simMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  simStats: {
    flexDirection: "row",
    gap: 16,
    marginTop: 8,
  },
  stat: {
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  modelBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  modelText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
});
