import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "./theme";
import TabBar, { TabKey } from "./components/TabBar";
import CalendarScreen from "./screens/CalendarScreen";
import BirthdayScreen from "./screens/BirthdayScreen";
import CultureScreen from "./screens/CultureScreen";
import { enableDaily, isDailyEnabled } from "./utils/notifications";

export default function App() {
  const [tab, setTab] = useState<TabKey>("cal");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Si le rappel est actif, on reprogramme les 30 prochains jours à chaque ouverture
  useEffect(() => {
    isDailyEnabled().then((on) => on && enableDaily(7, 0)).catch(() => {});
  }, []);

  // Gestion de l'installation PWA directe sur navigateur Web (Android & iOS)
  useEffect(() => {
    if (Platform.OS !== "web") return;

    // Vérifie si l'application est déjà ouverte en mode installé (standalone)
    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) return;

    // Capture l'événement d'installation Chrome / Android
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setDismissed(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    // Détection iPhone / iPad (Safari)
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    if (isIos) {
      setShowIosHint(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        setDismissed(true);
      }
    } else if (showIosHint) {
      window.alert("Sur iPhone : appuyez sur l'icône Partager (en bas) puis sur « Sur l'écran d'accueil ».");
    }
  };

  const showBanner = Platform.OS === "web" && !dismissed && (Boolean(deferredPrompt) || showIosHint);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.safe}>
        <StatusBar style="dark" />

        {showBanner && (
          <View style={s.banner}>
            <TouchableOpacity style={s.installBtn} onPress={handleInstallClick}>
              <Ionicons name="download-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
              <Text style={s.installTxt}>
                {deferredPrompt ? "Installer l'application sur mon téléphone" : "Installer sur iPhone (Mode d'emploi)"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDismissed(true)} hitSlop={10} style={s.closeBtn}>
              <Ionicons name="close" size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>
        )}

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
  banner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  installBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  installTxt: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
  closeBtn: {
    marginLeft: 10,
    padding: 4,
  },
});
