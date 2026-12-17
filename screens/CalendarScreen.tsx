import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, Share, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import { MONTHS } from "../data/adjoukrouData";
import { buildMonth, infoFromDate, shareText, DayInfo } from "../utils/calendarLogic";
import TodayCard from "../components/TodayCard";
import DayRow, { ROW_H } from "../components/DayRow";

export default function CalendarScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const items = useMemo(() => buildMonth(year, month), [year, month]);
  const ref = useRef<FlatList<DayInfo>>(null);
  const isCurrent = year === now.getFullYear() && month === now.getMonth();

  useEffect(() => {
    const offset = isCurrent ? Math.max(0, now.getDate() - 3) * ROW_H : 0;
    const t = setTimeout(() => ref.current?.scrollToOffset({ offset, animated: false }), 50);
    return () => clearTimeout(t);
  }, [year, month]);

  const go = (step: number) => {
    let m = month + step, y = year;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setMonth(m); setYear(y);
  };

  const share = async (i: DayInfo) => {
    const today = i.year === now.getFullYear() && i.month === now.getMonth() && i.day === now.getDate();
    const message = shareText(i, today);

    if (Platform.OS === "web") {
      if (navigator.share) {
        try {
          await navigator.share({ text: message });
          return;
        } catch {}
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        window.alert("Texte copié dans le presse-papiers !");
      }
    } else {
      Share.share({ message });
    }
  };

  return (
    <View style={s.flex}>
      <View style={s.pad}><TodayCard info={infoFromDate(now)} showTime /></View>

      <View style={s.selector}>
        <TouchableOpacity onPress={() => go(-1)} hitSlop={10}><Ionicons name="chevron-back" size={26} color={colors.accent} /></TouchableOpacity>
        <View style={s.center}>
          <Text style={s.mAdj}>{MONTHS[month].adj}</Text>
          <Text style={s.mFr}>{year}</Text>
        </View>
        <TouchableOpacity onPress={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); }} style={s.todayBtn}>
          <Text style={s.todayTxt}>Aujourd'hui</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => go(1)} hitSlop={10}><Ionicons name="chevron-forward" size={26} color={colors.accent} /></TouchableOpacity>
      </View>

      <View style={s.head}>
        <Text style={[s.h, { width: 92 }]}>Adjoukrou</Text>
        <Text style={[s.h, { width: 28, textAlign: "center" }]}>J</Text>
        <Text style={[s.h, { width: 36, textAlign: "center" }]}>N°</Text>
        <Text style={[s.h, { flex: 1, marginLeft: 10 }]}>Prénom / Fête</Text>
        <View style={{ width: 20 }} />
      </View>

      <FlatList
        ref={ref}
        data={items}
        keyExtractor={(i) => String(i.day)}
        getItemLayout={(_, index) => ({ length: ROW_H, offset: ROW_H * index, index })}
        renderItem={({ item }) => (
          <DayRow info={item} isToday={isCurrent && item.day === now.getDate()} onShare={share} />
        )}
        style={s.list}
      />
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  pad: { padding: 12, paddingBottom: 4 },
  selector: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 8 },
  center: { flex: 1, alignItems: "center" },
  mAdj: { fontSize: 19, fontWeight: "800", color: colors.accent, textAlign: "center" },
  mFr: { fontSize: 13, fontWeight: "700", color: colors.muted },
  todayBtn: { borderColor: colors.gold, borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, marginRight: 8 },
  todayTxt: { color: colors.gold, fontWeight: "700", fontSize: 12 },
  head: { flexDirection: "row", paddingHorizontal: 12, paddingVertical: 6, backgroundColor: colors.border },
  h: { fontSize: 11, fontWeight: "700", color: colors.text, textTransform: "uppercase" },
  list: { backgroundColor: colors.card },
});
