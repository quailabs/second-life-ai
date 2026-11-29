import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import {
  useListProfiles,
  useListTariffs,
  useRunSensitivityAnalysis,
  getListProfilesQueryKey,
  getListTariffsQueryKey,
} from "@workspace/api-client-react";

import { Card } from "@/components/Card";
import { useColors } from "@/hooks/useColors";
import { formatCurrency, businessModelLabel } from "@/lib/format";

const BUSINESS_MODELS = [
  "peak_shaving",
  "load_shifting",
  "arbitrage",
  "surplus",
  "temporal_decoupling",
];

export default function Sensitivity() {
  const colors = useColors();
  const profiles = useListProfiles({
    query: { queryKey: getListProfilesQueryKey() },
  });
  const tariffs = useListTariffs({
    query: { queryKey: getListTariffsQueryKey() },
  });
  const sensitivity = useRunSensitivityAnalysis();

  const [profileId, setProfileId] = useState<number | null>(null);
  const [tariffId, setTariffId] = useState<number | null>(null);
  const [businessModel, setBusinessModel] = useState("peak_shaving");
  const [batteryPowerKw, setBatteryPowerKw] = useState("100");
  const [minCapacity, setMinCapacity] = useState("100");
  const [maxCapacity, setMaxCapacity] = useState("600");
  const [steps, setSteps] = useState("6");

  const result = sensitivity.data;
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleRun = async () => {
    if (!profileId || !tariffId) return;
    const power = parseFloat(batteryPowerKw);
    const minCap = parseFloat(minCapacity);
    const maxCap = parseFloat(maxCapacity);
    const stepsN = parseInt(steps, 10);
    if (!Number.isFinite(power) || power <= 0) {
      setValidationError("La potencia debe ser un número positivo.");
      return;
    }
    if (!Number.isFinite(minCap) || minCap <= 0) {
      setValidationError("La capacidad mínima debe ser un número positivo.");
      return;
    }
    if (!Number.isFinite(maxCap) || maxCap <= minCap) {
      setValidationError("La capacidad máxima debe ser mayor que la mínima.");
      return;
    }
    if (!Number.isFinite(stepsN) || stepsN < 2 || stepsN > 20) {
      setValidationError("El número de pasos debe estar entre 2 y 20.");
      return;
    }
    setValidationError(null);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    sensitivity.mutate({
      data: {
        profileId,
        tariffId,
        businessModel,
        batteryPowerKw: power,
        batteryEfficiency: 0.9,
        batteryCostEurKwh: 350,
        minCapacityKwh: minCap,
        maxCapacityKwh: maxCap,
        steps: stepsN,
      },
    });
  };

  const canRun = profileId !== null && tariffId !== null && !sensitivity.isPending;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Card style={styles.formCard}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Configuración del Barrido
        </Text>

        <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
          Perfil
        </Text>
        <View style={styles.chipRow}>
          {(profiles.data ?? []).map((p: NonNullable<typeof profiles.data>[number]) => {
            const selected = profileId === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => setProfileId(p.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? colors.primary : colors.muted,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: selected
                        ? colors.primaryForeground
                        : colors.foreground,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {p.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
          Tarifa
        </Text>
        <View style={styles.chipRow}>
          {(tariffs.data ?? []).map((t: NonNullable<typeof tariffs.data>[number]) => {
            const selected = tariffId === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setTariffId(t.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? colors.primary : colors.muted,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: selected
                        ? colors.primaryForeground
                        : colors.foreground,
                    },
                  ]}
                >
                  {t.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
          Modelo de Negocio
        </Text>
        <View style={styles.chipRow}>
          {BUSINESS_MODELS.map((m) => {
            const selected = businessModel === m;
            return (
              <Pressable
                key={m}
                onPress={() => setBusinessModel(m)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? colors.primary : colors.muted,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: selected
                        ? colors.primaryForeground
                        : colors.foreground,
                    },
                  ]}
                >
                  {businessModelLabel(m)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.gridRow}>
          <View style={styles.gridCol}>
            <Text
              style={[styles.fieldLabel, { color: colors.mutedForeground }]}
            >
              Potencia (kW)
            </Text>
            <TextInput
              value={batteryPowerKw}
              onChangeText={setBatteryPowerKw}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />
          </View>
          <View style={styles.gridCol}>
            <Text
              style={[styles.fieldLabel, { color: colors.mutedForeground }]}
            >
              Pasos (2-20)
            </Text>
            <TextInput
              value={steps}
              onChangeText={setSteps}
              keyboardType="number-pad"
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.gridRow}>
          <View style={styles.gridCol}>
            <Text
              style={[styles.fieldLabel, { color: colors.mutedForeground }]}
            >
              Cap. Mín (kWh)
            </Text>
            <TextInput
              value={minCapacity}
              onChangeText={setMinCapacity}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />
          </View>
          <View style={styles.gridCol}>
            <Text
              style={[styles.fieldLabel, { color: colors.mutedForeground }]}
            >
              Cap. Máx (kWh)
            </Text>
            <TextInput
              value={maxCapacity}
              onChangeText={setMaxCapacity}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
            />
          </View>
        </View>

        <Pressable
          onPress={handleRun}
          disabled={!canRun}
          style={[
            styles.runBtn,
            {
              backgroundColor: canRun ? colors.primary : colors.muted,
            },
          ]}
        >
          {sensitivity.isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <>
              <Feather
                name="play"
                size={16}
                color={canRun ? colors.primaryForeground : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.runBtnText,
                  {
                    color: canRun
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                  },
                ]}
              >
                Ejecutar Barrido
              </Text>
            </>
          )}
        </Pressable>

        {validationError && (
          <Text style={[styles.errorText, { color: colors.destructive }]}>
            {validationError}
          </Text>
        )}
      </Card>

      {sensitivity.isError && (
        <Card>
          <Text style={{ color: colors.destructive }}>
            Error al ejecutar el barrido
          </Text>
        </Card>
      )}

      {result && (
        <>
          <Card
            style={{
              ...styles.optimalCard,
              borderColor: colors.success,
              borderWidth: 2,
            }}
          >
            <Feather name="award" size={24} color={colors.success} />
            <Text
              style={[
                styles.optimalLabel,
                { color: colors.mutedForeground },
              ]}
            >
              Capacidad Óptima
            </Text>
            <Text style={[styles.optimalValue, { color: colors.success }]}>
              {result.optimalCapacityKwh} kWh
            </Text>
            <Text
              style={[
                styles.optimalMeta,
                { color: colors.mutedForeground },
              ]}
            >
              {result.profileName} • {result.tariffName}
            </Text>
          </Card>

          <Card>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Resultados
            </Text>
            <View
              style={[
                styles.tableHeader,
                { borderBottomColor: colors.border },
              ]}
            >
              <Text
                style={[
                  styles.thCell,
                  { color: colors.mutedForeground, flex: 1.2 },
                ]}
              >
                kWh
              </Text>
              <Text
                style={[
                  styles.thCell,
                  { color: colors.mutedForeground, flex: 1.5 },
                ]}
              >
                Ahorro
              </Text>
              <Text
                style={[
                  styles.thCell,
                  { color: colors.mutedForeground, flex: 1 },
                ]}
              >
                ROI
              </Text>
            </View>
            {result.points.map((p: typeof result.points[number]) => {
              const isOptimal = p.capacityKwh === result.optimalCapacityKwh;
              return (
                <View
                  key={p.capacityKwh}
                  style={[
                    styles.tableRow,
                    {
                      borderBottomColor: colors.border,
                      backgroundColor: isOptimal
                        ? colors.muted
                        : "transparent",
                    },
                  ]}
                >
                  <View
                    style={{
                      flex: 1.2,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Text
                      style={[
                        styles.tdCell,
                        {
                          color: colors.foreground,
                          fontFamily: isOptimal
                            ? "Inter_700Bold"
                            : "Inter_400Regular",
                        },
                      ]}
                    >
                      {p.capacityKwh}
                    </Text>
                    {isOptimal && (
                      <Feather
                        name="award"
                        size={12}
                        color={colors.success}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.tdCell,
                      { color: colors.success, flex: 1.5 },
                    ]}
                  >
                    {formatCurrency(p.annualSavingsEur)}
                  </Text>
                  <Text
                    style={[
                      styles.tdCell,
                      { color: colors.foreground, flex: 1 },
                    ]}
                  >
                    {p.roiYears >= 99 ? "—" : `${p.roiYears.toFixed(1)}a`}
                  </Text>
                </View>
              );
            })}
          </Card>
        </>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  formCard: {
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 6,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  gridRow: {
    flexDirection: "row",
    gap: 12,
  },
  gridCol: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  runBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  runBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  errorText: {
    fontSize: 13,
    marginTop: 10,
    fontFamily: "Inter_500Medium",
  },
  optimalCard: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 20,
  },
  optimalLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginTop: 4,
  },
  optimalValue: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
  },
  optimalMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  tableHeader: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    marginTop: 8,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
  thCell: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
  },
  tdCell: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});
