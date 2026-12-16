import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Share, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import { MONTHS, ADJ_DAY_MEANINGS } from "../data/adjoukrouData";
import { daysInMonth, getDayInfo } from "../utils/calendarLogic";
import TodayCard from "../components/TodayCard";

function Stepper({ label, value, onMinus, onPlus, smallVal = false }: { label: string; value: string; onMinus: () => void; onPlus: () => void; smallVal?: boolean }) {
  return (
    <View style={s.step}>
      <Text style={s.stepLabel}>{label}</Text>
      <TouchableOpacity style={s.btn} onPress={onPlus}><Text style={s.btnTxt}>▲</Text></TouchableOpacity>
      <Text style={[s.val, smallVal && { fontSize: 14, textAlign: "center" }]} numberOfLines={2}>{value}</Text>
      <TouchableOpacity style={s.btn} onPress={onMinus}><Text style={s.btnTxt}>▼</Text></TouchableOpacity>
    </View>
  );
}

export default function BirthdayScreen() {
  const [y, setY] = useState(2000);
  const [m, setM] = useState(3);
  const [d, setD] = useState(1);
  const [sharing, setSharing] = useState(false);

  const maxD = daysInMonth(y, m);
  const day = Math.min(d, maxD);
  const info = getDayInfo(y, m, day);
  const meaning = ADJ_DAY_MEANINGS[info.adjName];

  const wrap = (v: number, min: number, max: number) => (v < min ? max : v > max ? min : v);

  const shareMessage = [
    `🌴 *Mon Identité Traditionnelle Adjoukrou* 🌴`,
    `📅 Date : ${info.adjWeekday} ${day} ${MONTHS[m].adj} ${y}`,
    `✨ Jour Adjoukrou : *${info.adjName}*`,
    info.name ? `👤 Prénom traditionnel : *${info.name}*` : null,
    meaning ? `📖 ${meaning.titre} : ${meaning.signification}` : null,
    `\nDécouvre ton jour sur : https://vercel.app`,
  ]
    .filter(Boolean)
    .join("\n");

  async function handleShare() {
    if (sharing) return;
    setSharing(true);
    try {
      if (Platform.OS === "web") {
        if (navigator.share) {
          await navigator.share({ title: "Mon Jour Adjoukrou", text: shareMessage });
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(shareMessage);
          window.alert("Votre certificat Adjoukrou a été copié ! Collez-le sur WhatsApp.");
        }
      } else {
        await Share.share({ message: shareMessage });
      }
    } catch {
      // Ignorer si annulé
    } finally {
      setSharing(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={s.title}>Mon jour de naissance</Text>
      <Text style={s.sub}>Choisissez votre date pour révéler votre identité et votre prénom traditionnel adjoukrou.</Text>

      <View style={s.row}>
        <Stepper label="Jour" value={String(day)} onPlus={() => setD(wrap(day + 1, 1, maxD))} onMinus={() => setD(wrap(day - 1, 1, maxD))} />
        <Stepper label="Awl (Mois)" value={MONTHS[m].adj.split(" (")[0]} smallVal onPlus={() => setM(wrap(m + 1, 0, 11))} onMinus={() => setM(wrap(m - 1, 0, 11))} />
        <Stepper label="Année" value={String(y)} onPlus={() => setY(Math.min(new Date().getFullYear(), y + 1))} onMinus={() => setY(Math.max(1900, y - 1))} />
      </View>

      <TodayCard info={info} label="Votre jour de naissance" />

      {meaning && (
        <View style={s.certCard}>
          <View style={s.certHeader}>
            <Ionicons name="ribbon-outline" size={20} color={colors.gold} />
            <Text style={s.certBadge}>SIGNIFICATION DU JOUR {info.adjName.toUpperCase()}</Text>
          </View>
          <Text style={s.certTitle}>{meaning.titre}</Text>
          <Text style={s.certBody}>{meaning.signification}</Text>
          <View style={s.adviceBox}>
            <Text style={s.adviceLabel}>💡 Conseil traditionnel ({meaning.statut}) :</Text>
            <Text style={s.adviceTxt}>{meaning.conseil}</Text>
          </View>
        </View>
      )}

      {!info.name && (
        <Text style={s.hint}>Le prénom de ce mois est en cours d'ajout dans la base culturelle.</Text>
      )}

      <TouchableOpacity style={s.share} onPress={handleShare} disabled={sharing}>
        <Ionicons name="share-social-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
        <Text style={s.shareTxt}>{sharing ? "Préparation..." : "Partager mon identité sur WhatsApp"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  pad: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: "800", color: colors.accent },
  sub: { color: colors.muted, marginVertical: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginVertical: 12 },
  step: { flex: 1, alignItems: "center", justifyContent: "space-between", backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, marginHorizontal: 4, paddingVertical: 8, paddingHorizontal: 4 },
  stepLabel: { fontSize: 11, color: colors.gold, fontWeight: "700", textTransform: "uppercase" },
  btn: { padding: 8 },
  btnTxt: { color: colors.accent, fontSize: 16 },
  val: { fontSize: 20, fontWeight: "700", color: colors.text },
  certCard: { backgroundColor: colors.card, borderColor: colors.gold, borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 14 },
  certHeader: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  certBadge: { fontSize: 11, fontWeight: "800", color: colors.gold, marginLeft: 6, letterSpacing: 0.5 },
  certTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 4 },
  certBody: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  adviceBox: { backgroundColor: colors.bg, borderRadius: 10, padding: 10, marginTop: 10 },
  adviceLabel: { fontSize: 12, fontWeight: "700", color: colors.accent, marginBottom: 2 },
  adviceTxt: { fontSize: 12, color: colors.text, lineHeight: 18 },
  hint: { color: colors.muted, textAlign: "center", marginTop: 10, fontSize: 12, fontStyle: "italic" },
  share: { flexDirection: "row", justifyContent: "center", backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: "center", marginTop: 16 },
  shareTxt: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
