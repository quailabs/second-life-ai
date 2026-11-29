import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Card } from "@/components/Card";
import { useColors } from "@/hooks/useColors";

interface MetricCardProps {
  label: string;
  value: string;
  caption?: string;
  icon?: keyof typeof Feather.glyphMap;
  accentColor?: string;
}

export function MetricCard({
  label,
  value,
  caption,
  icon,
  accentColor,
}: MetricCardProps) {
  const colors = useColors();
  const accent = accentColor ?? colors.primary;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          {label}
        </Text>
        {icon && <Feather name={icon} size={16} color={accent} />}
      </View>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      {caption && (
        <Text style={[styles.caption, { color: colors.mutedForeground }]}>
          {caption}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
    padding: 14,
    gap: 6,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  value: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  caption: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
