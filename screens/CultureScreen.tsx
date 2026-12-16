import React, { useEffect, useState } from "react";
import { View, Text, Switch, ScrollView, Alert, StyleSheet } from "react-native";
import { colors } from "../theme";
import { disableDaily, enableDaily, isDailyEnabled } from "../utils/notifications";

export default function CultureScreen() {
  const [on, setOn] = useState(false);
  useEffect(() => { isDailyEnabled().then(setOn).catch(() => {}); }, []);

  const toggle = async (v: boolean) => {
    if (v) {
      const ok = await enableDaily(7, 0);
      if (!ok) { Alert.alert("Notifications refusées", "Autorisez les notifications dans les réglages du téléphone."); return; }
    } else {
      await disableDaily();
    }
    setOn(v);
  };

  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={s.title}>Culture adjoukrou</Text>
      <View style={s.card}>
        <Text style={s.h}>Le cycle des 6 jours</Text>
        <Text style={s.p}>
          Chez les Adjoukrou (Léboutou, région de Dabou, Côte d'Ivoire), la semaine traditionnelle compte six jours
          qui tournent en boucle : Lis, Libgis, Low, Litchôtch, Li et Lètchou. Ce cycle est indépendant de la
          semaine de sept jours.
        </Text>
        <Text style={s.p}>
          <Text style={{ color: colors.libgis, fontWeight: "800" }}>Libgis</Text> est un jour particulier : il
          est toujours affiché en rouge dans ce calendrier.
        </Text>
      </View>
      <View style={s.card}>
        <Text style={s.h}>Les générations</Text>
        <Text style={s.p}>
          Section à compléter : ajoutez ici l'explication des classes d'âge et des générations adjoukrou.
        </Text>
      </View>
      <View style={[s.card, s.switchRow]}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={s.h}>Rappel quotidien</Text>
          <Text style={s.p}>Chaque matin à 7 h : le jour adjoukrou et son prénom.</Text>
        </View>
        <Switch value={on} onValueChange={toggle} trackColor={{ true: colors.accent, false: colors.border }} thumbColor="#fff" />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  pad: { padding: 16 },
  title: { fontSize: 24, fontWeight: "800", color: colors.accent, marginBottom: 12 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12 },
  h: { fontSize: 16, fontWeight: "700", color: colors.gold, marginBottom: 4 },
  p: { color: colors.text, lineHeight: 21, marginBottom: 6 },
  switchRow: { flexDirection: "row", alignItems: "center" },
});
