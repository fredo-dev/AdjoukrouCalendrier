import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import { DayInfo } from "../utils/calendarLogic";
import { LIBGIS_INDEX, MONTHS } from "../data/adjoukrouData";
import { speakAdjoukrouDate, stopSpeaking } from "../utils/voice";

export default function TodayCard({
  info,
  label = "Aujourd'hui",
  showTime = false,
}: {
  info: DayInfo;
  label?: string;
  showTime?: boolean;
}) {
  const lib = info.adjIndex === LIBGIS_INDEX;
  const [timeStr, setTimeStr] = useState("");
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!showTime) return;
    const updateClock = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const ss = String(now.getSeconds()).padStart(2, "0");
      setTimeStr(`${hh}:${mm}:${ss}`);
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, [showTime]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleVoice = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speakAdjoukrouDate(info, () => setSpeaking(false));
    }
  };

  return (
    <View style={s.card}>
      <View style={s.topRow}>
        <Text style={s.label}>{label}</Text>
        {showTime && timeStr ? (
          <View style={s.clockBadge}>
            <Ionicons name="time-outline" size={13} color={colors.accent} style={{ marginRight: 4 }} />
            <Text style={s.clockTxt}>{timeStr}</Text>
          </View>
        ) : null}
      </View>

      <Text style={s.date}>
        {info.adjWeekday} {info.day} {MONTHS[info.month].adj} {info.year}
      </Text>

      <Text style={[s.adj, lib && s.lib]}>{info.adjName}</Text>
      <Text style={s.name}>{info.name || "—"}</Text>

      <TouchableOpacity
        style={[s.voiceBtn, speaking && s.voiceBtnActive]}
        onPress={handleVoice}
        activeOpacity={0.8}
      >
        <Ionicons
          name={speaking ? "stop-circle-outline" : "volume-high-outline"}
          size={18}
          color="#fff"
          style={{ marginRight: 6 }}
        />
        <Text style={s.voiceTxt}>
          {speaking ? "Arrêter la lecture" : "Écouter en Adjoukrou"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  topRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    color: colors.gold,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    fontSize: 12,
  },
  clockBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  clockTxt: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.accent,
    fontVariant: ["tabular-nums"],
  },
  date: {
    color: colors.muted,
    marginTop: 6,
    fontSize: 14,
    textAlign: "center",
  },
  adj: {
    fontSize: 40,
    fontWeight: "800",
    color: colors.text,
    marginTop: 2,
  },
  lib: {
    color: colors.libgis,
    fontWeight: "900",
  },
  name: {
    fontSize: 18,
    color: colors.accent,
    fontWeight: "600",
    marginBottom: 10,
  },
  voiceBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 2,
  },
  voiceBtnActive: {
    backgroundColor: colors.libgis,
  },
  voiceTxt: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
});
