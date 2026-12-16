import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../theme";
import { DayInfo } from "../utils/calendarLogic";
import { LIBGIS_INDEX, MONTHS } from "../data/adjoukrouData";

export default function TodayCard({ info, label = "Aujourd'hui" }: { info: DayInfo; label?: string }) {
  const lib = info.adjIndex === LIBGIS_INDEX;
  return (
    <View style={s.card}>
      <Text style={s.label}>{label}</Text>
      <Text style={s.date}>
        {info.frWeekday} {info.day} {MONTHS[info.month].fr.toLowerCase()} {info.year}
      </Text>
      <Text style={[s.adj, lib && s.lib]}>{info.adjName}</Text>
      <Text style={s.name}>{info.name || "—"}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 16, alignItems: "center" },
  label: { color: colors.gold, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase", fontSize: 12 },
  date: { color: colors.muted, marginTop: 4, textTransform: "capitalize" },
  adj: { fontSize: 40, fontWeight: "800", color: colors.text, marginTop: 2 },
  lib: { color: colors.libgis, fontWeight: "900" },
  name: { fontSize: 18, color: colors.accent, fontWeight: "600" },
});
