import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export type TabKey = "cal" | "day" | "about";

const ITEMS: { key: TabKey; label: string }[] = [
  { key: "cal", label: "Aujourd'hui" },
  { key: "day", label: "Mon jour" },
  { key: "about", label: "Culture" },
];

export default function TabBar({ active, onChange }: { active: TabKey; onChange: (k: TabKey) => void }) {
  return (
    <View style={s.bar}>
      {ITEMS.map((t) => {
        const on = t.key === active;
        return (
          <TouchableOpacity key={t.key} style={s.item} onPress={() => onChange(t.key)}>
            <Text style={[s.lbl, on && s.lblOn]}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingVertical: 12,
  },
  item: { flex: 1, alignItems: "center" },
  lbl: { fontSize: 13, fontWeight: "500", color: "#6B7280" },
  lblOn: { color: "#D32F2F", fontWeight: "700" },
});
