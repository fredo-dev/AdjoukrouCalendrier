import React, { useEffect, useState } from "react";
import { View, Text, Switch, ScrollView, Alert, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import { ADJ_WEEK, ADJ_DAY_MEANINGS, MONTHS } from "../data/adjoukrouData";
import { disableDaily, enableDaily, isDailyEnabled } from "../utils/notifications";

const WEEKDAYS_7 = [
  { fr: "Lundi", adj: "Lɛgŋ krɛkrɛ / Sêg'n Yam" },
  { fr: "Mardi", adj: "Sɛgŋ yoŋ ɛm / Sêg'n yogn" },
  { fr: "Mercredi", adj: "Sɛgŋ yaŋan ɛm / Sêg'n yanhan" },
  { fr: "Jeudi", adj: "Sɛgŋ yar ɛm / Sêg'n yarr" },
  { fr: "Vendredi", adj: "Sɛgŋ yen ɛm / Sêg'n yénn" },
  { fr: "Samedi", adj: "Maye / Mahaye" },
  { fr: "Dimanche", adj: "Nɛn ɛgŋ / Ninning'n" },
];

export default function CultureScreen() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    isDailyEnabled().then(setOn).catch(() => {});
  }, []);

  const toggle = async (v: boolean) => {
    if (Platform.OS === "web") {
      window.alert("Les rappels matinaux à 7h sont disponibles sur l'application mobile Android/iOS.");
      return;
    }
    if (v) {
      const ok = await enableDaily(7, 0);
      if (!ok) {
        Alert.alert("Notifications refusées", "Autorisez les notifications dans les réglages du téléphone.");
        return;
      }
    } else {
      await disableDaily();
    }
    setOn(v);
  };

  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={s.title}>Culture & Tradition Adjoukrou</Text>
      <Text style={s.sub}>Patrimoine du peuple Léboutou (région de Dabou, Côte d'Ivoire)</Text>

      {/* 1. Le cycle des 6 jours */}
      <View style={s.card}>
        <View style={s.cardHead}>
          <Ionicons name="sync-circle-outline" size={20} color={colors.gold} />
          <Text style={s.h}>La semaine traditionnelle (6 jours)</Text>
        </View>
        <Text style={s.p}>
          Le temps coutumier en pays Adjoukrou (mɔjukru) repose sur un cycle continu de six jours qui revient sans
          interruption tout au long de l'année, indépendamment du calendrier grégorien.
        </Text>

        {ADJ_WEEK.map((dayName) => {
          const info = ADJ_DAY_MEANINGS[dayName];
          const isLibgis = dayName === "Libgis";
          return (
            <View key={dayName} style={s.cycleItem}>
              <View style={s.cycleRow}>
                <Text style={[s.cycleName, isLibgis && { color: colors.libgis }]}>{dayName}</Text>
                {info && (
                  <View style={[s.badge, isLibgis && s.badgeRed]}>
                    <Text style={[s.badgeTxt, isLibgis && { color: colors.libgis }]}>{info.statut}</Text>
                  </View>
                )}
              </View>
              {info && <Text style={s.cycleDesc}>{info.titre} — {info.conseil}</Text>}
            </View>
          );
        })}
      </View>

      {/* 2. Les générations et le Low */}
      <View style={s.card}>
        <View style={s.cardHead}>
          <Ionicons name="people-outline" size={20} color={colors.gold} />
          <Text style={s.h}>Les générations et le Low</Text>
        </View>
        <Text style={s.p}>
          La société adjoukrou est structurée autour d'un système rigoureux de classes d'âge (générations) qui regroupe
          les hommes et les femmes nés durant une même période.
        </Text>
        <Text style={s.p}>
          • <Text style={s.bold}>Le Low :</Text> Cérémonie initiatique majeure marquant le passage des jeunes hommes au
          statut de citoyens adultes responsables de la défense et de la vie du village.
        </Text>
        <Text style={s.p}>
          • <Text style={s.bold}>L'Êbeb :</Text> Grande fête de passation de pouvoir par laquelle une génération
          accède à la gestion des affaires publiques et coutumières du village.
        </Text>
      </View>

      {/* 3. Les 7 jours de la semaine en Adjoukrou */}
      <View style={s.card}>
        <View style={s.cardHead}>
          <Ionicons name="calendar-outline" size={20} color={colors.gold} />
          <Text style={s.h}>Les 7 jours de la semaine</Text>
        </View>
        {WEEKDAYS_7.map((item, idx) => (
          <View key={item.fr} style={[s.tableRow, idx === WEEKDAYS_7.length - 1 && { borderBottomWidth: 0 }]}>
            <Text style={s.tableFr}>{item.fr}</Text>
            <Text style={s.tableAdj}>{item.adj}</Text>
          </View>
        ))}
      </View>

      {/* 4. Les 12 mois de l'année (Awl) */}
      <View style={s.card}>
        <View style={s.cardHead}>
          <Ionicons name="moon-outline" size={20} color={colors.gold} />
          <Text style={s.h}>Les 12 mois de l'année (Awl)</Text>
        </View>
        <Text style={s.p}>Le mot « Awl » désigne le mois ou le cycle lunaire :</Text>
        {MONTHS.map((m, idx) => (
          <View key={m.fr} style={[s.tableRow, idx === MONTHS.length - 1 && { borderBottomWidth: 0 }]}>
            <Text style={s.tableFr}>{m.fr}</Text>
            <Text style={s.tableAdj}>{m.adj}</Text>
          </View>
        ))}
      </View>

      {/* 5. Rappel quotidien */}
      <View style={[s.card, s.switchRow]}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={s.h}>Rappel quotidien (7h00)</Text>
          <Text style={s.p}>Recevez chaque matin le jour adjoukrou et son prénom associé.</Text>
        </View>
        <Switch value={on} onValueChange={toggle} trackColor={{ true: colors.accent, false: colors.border }} thumbColor="#fff" />
      </View>

      <Text style={s.footer}>AdjoukrouCalendrier v1.0 • Préservation du patrimoine Léboutou</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  pad: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: "800", color: colors.accent },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2, marginBottom: 14 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 14 },
  cardHead: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  h: { fontSize: 16, fontWeight: "700", color: colors.gold, marginLeft: 6 },
  p: { color: colors.text, lineHeight: 21, marginBottom: 6, fontSize: 13.5 },
  bold: { fontWeight: "700", color: colors.accent },
  cycleItem: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, marginTop: 8 },
  cycleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 2 },
  cycleName: { fontSize: 15, fontWeight: "800", color: colors.accent },
  badge: { backgroundColor: colors.bg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  badgeRed: { backgroundColor: "#FDECEA" },
  badgeTxt: { fontSize: 11, fontWeight: "700", color: colors.gold },
  cycleDesc: { fontSize: 12.5, color: colors.muted, lineHeight: 18 },
  tableRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: colors.border },
  tableFr: { fontSize: 13.5, fontWeight: "600", color: colors.text },
  tableAdj: { fontSize: 13.5, fontWeight: "700", color: colors.accent },
  switchRow: { flexDirection: "row", alignItems: "center" },
  footer: { textAlign: "center", fontSize: 11.5, color: colors.muted, marginTop: 4 },
});
