import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { colors } from "./theme";
import TabBar, { TabKey } from "./components/TabBar";
import CalendarScreen from "./screens/CalendarScreen";
import BirthdayScreen from "./screens/BirthdayScreen";
import CultureScreen from "./screens/CultureScreen";
import { enableDaily, isDailyEnabled } from "./utils/notifications";

export default function App() {
  const [tab, setTab] = useState<TabKey>("cal");

  // Si le rappel est actif, on reprogramme les 30 prochains jours à chaque ouverture
  useEffect(() => {
    isDailyEnabled().then((on) => on && enableDaily(7, 0)).catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.safe}>
        <StatusBar style="dark" />
        <View style={s.flex}>
          {tab === "cal" && <CalendarScreen />}
          {tab === "day" && <BirthdayScreen />}
          {tab === "about" && <CultureScreen />}
        </View>
        <TabBar active={tab} onChange={setTab} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
});
