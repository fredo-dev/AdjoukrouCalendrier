import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Share, StyleSheet } from "react-native";
import { colors } from "../theme";
import { MONTHS } from "../data/adjoukrouData";
import { daysInMonth, getDayInfo } from "../utils/calendarLogic";
import TodayCard from "../components/TodayCard";

function Stepper({ label, value, onMinus, onPlus }: { label: string; value: string; onMinus: () => void; onPlus: () => void }) {
  return (
    <View style={s.step}>
      <Text style={s.stepLabel}>{label}</Text>
      <TouchableOpacity style={s.btn} onPress={onPlus}><Text style={s.btnTxt}>▲</Text></TouchableOpacity>
      <Text style={s.val}>{value}</Text>
      <TouchableOpacity style={s.btn} onPress={onMinus}><Text style={s.btnTxt}>▼</Text></TouchableOpacity>
    </View>
  );
}

export default function BirthdayScreen() {
  const [y, setY] = useState(2000);
  const [m, setM] = useState(0);
  const [d, setD] = useState(1);
  const [sharing, setSharing] = useState(false);

  const maxD = daysInMonth(y, m);
  const day = Math.min(d, maxD);
  const info = getDayInfo(y, m, day);

  const wrap = (v: number, min: number, max: number) => (v < min ? max : v > max ? min : v);
  const text = `Je suis né(e) un ${info.adjName}${info.name ? ", jour de " + info.name : ""} !`;

  async function handleShare() {
    if (sharing) return;
    setSharing(true);
    try {
      await Share.share({ message: text });
    } catch {
      // Ignore canceled or blocked browser shares
    } finally {
      setSharing(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={s.title}>Mon jour de naissance</Text>
      <Text style={s.sub}>Choisissez votre date de naissance pour découvrir votre jour adjoukrou.</Text>

      <View style={s.row}>
        <Stepper label="Jour" value={String(day)} onPlus={() => setD(wrap(day + 1, 1, maxD))} onMinus={() => setD(wrap(day - 1, 1, maxD))} />
        <Stepper label="Mois" value={MONTHS[m].fr.slice(0, 4) + "."} onPlus={() => setM(wrap(m + 1, 0, 11))} onMinus={() => setM(wrap(m - 1, 0, 11))} />
        <Stepper label="Année" value={String(y)} onPlus={() => setY(Math.min(new Date().getFullYear(), y + 1))} onMinus={() => setY(Math.max(1900, y - 1))} />
      </View>

      <TodayCard info={info} label="Votre jour" />
      {!info.name && <Text style={s.hint}>Le prénom de ce jour n'est pas encore renseigné (data/adjoukrouData.ts).</Text>}

      <TouchableOpacity style={s.share} onPress={handleShare} disabled={sharing}>
        <Text style={s.shareTxt}>{sharing ? "Partage..." : "Partager"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  pad: { padding: 16 },
  title: { fontSize: 24, fontWeight: "800", color: colors.accent },
  sub: { color: colors.muted, marginVertical: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginVertical: 12 },
  step: { flex: 1, alignItems: "center", backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, marginHorizontal: 4, paddingVertical: 8 },
  stepLabel: { fontSize: 11, color: colors.gold, fontWeight: "700", textTransform: "uppercase" },
  btn: { padding: 8 },
  btnTxt: { color: colors.accent, fontSize: 16 },
  val: { fontSize: 20, fontWeight: "700", color: colors.text },
  hint: { color: colors.muted, textAlign: "center", marginTop: 8, fontSize: 12 },
  share: { backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: "center", marginTop: 16 },
  shareTxt: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
