import React, { useEffect, useState } from "react";
import { View, StyleSheet, Platform } from "react-native";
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

  // Activation de la PWA sur le navigateur Web
  useEffect(() => {
    if (Platform.OS === "web") {
      if (!document.querySelector('link[rel="manifest"]')) {
        const link = document.createElement("link");
        link.rel = "manifest";
        link.href = "/manifest.json";
        document.head.appendChild(link);
      }

      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      }
    }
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
