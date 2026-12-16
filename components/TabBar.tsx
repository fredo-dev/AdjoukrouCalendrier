import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";

export const TABS = [
  { key: "cal", label: "Calendrier", icon: "calendar-outline" },
  { key: "day", label: "Mon Jour", icon: "gift-outline" },
  { key: "about", label: "À propos / Culture", icon: "book-outline" },
] as const;
export type TabKey = (typeof TABS)[number]["key"];

export default function TabBar({ active, onChange }: { active: TabKey; onChange: (k: TabKey) => void }) {
  return (
    <View style={s.bar}>
      {TABS.map((t) => {
        const on = t.key === active;
        return (
          <TouchableOpacity key={t.key} style={s.tab} onPress={() => onChange(t.key)}>
            <Ionicons name={t.icon} size={24} color={on ? colors.accent : colors.muted} />
            <Text style={[s.txt, on && { color: colors.accent, fontWeight: "700" }]}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: "row", backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 6 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 4 },
  txt: { fontSize: 11, color: colors.muted, marginTop: 2 },
});
