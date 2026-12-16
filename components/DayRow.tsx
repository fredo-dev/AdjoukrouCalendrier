import React, { memo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import { DayInfo } from "../utils/calendarLogic";
import { LIBGIS_INDEX } from "../data/adjoukrouData";

export const ROW_H = 48;

function DayRow({ info, isToday, onShare }: { info: DayInfo; isToday: boolean; onShare: (i: DayInfo) => void }) {
  const lib = info.adjIndex === LIBGIS_INDEX;
  return (
    <View style={[s.row, isToday && s.today]}>
      <Text style={[s.adj, lib && s.lib]}>{info.adjName}</Text>
      <Text style={s.init}>{info.adjInitial}</Text>
      <Text style={s.num}>{info.day}</Text>
      <Text style={[s.name, info.isHoliday && s.holiday]} numberOfLines={1}>{info.name || "—"}</Text>
      <TouchableOpacity onPress={() => onShare(info)} hitSlop={10} accessibilityLabel="Partager">
        <Ionicons name="share-social-outline" size={20} color={colors.accent} />
      </TouchableOpacity>
    </View>
  );
}
export default memo(DayRow);

const s = StyleSheet.create({
  row: { height: ROW_H, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  today: { backgroundColor: colors.todayBg },
  adj: { width: 92, fontSize: 15, color: colors.text, fontWeight: "500" },
  lib: { color: colors.libgis, fontWeight: "800" },
  init: { width: 28, color: colors.muted, textAlign: "center", fontSize: 13 },
  num: { width: 36, fontSize: 17, fontWeight: "700", color: colors.text, textAlign: "center" },
  name: { flex: 1, marginLeft: 10, fontSize: 15, color: colors.text },
  holiday: { color: colors.accent, fontWeight: "700" },
});
