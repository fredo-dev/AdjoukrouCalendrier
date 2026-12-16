import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, Modal, Image } from "react-native";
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
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    isDailyEnabled().then((on) => on && enableDaily(7, 0)).catch(() => {});
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") return;

    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;

    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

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
        setIsInstalled(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  const showBanner = Platform.OS === "web" && !isInstalled && !dismissed;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.safe}>
        <StatusBar style="dark" />

        <View style={s.header}>
          <Image source={require("./assets/logo.png")} style={s.logo} />
          <Text style={s.headerTitle}>Adjoukrou Calendrier</Text>
        </View>

        {showBanner && (
          <View style={s.banner}>
            <TouchableOpacity style={s.installBtn} onPress={handleInstallClick}>
              <Ionicons name="download-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
              <Text style={s.installTxt}>Installer l'application sur mon téléphone</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDismissed(true)} hitSlop={10} style={s.closeBtn}>
              <Ionicons name="close" size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>
        )}

        <Modal visible={showGuide} transparent animationType="fade" onRequestClose={() => setShowGuide(false)}>
          <View style={s.modalBg}>
            <View style={s.modalCard}>
              <Text style={s.modalTitle}>Installer Adjoukrou Calendrier</Text>
              <Text style={s.modalStep}>1. Appuyez sur le menu du navigateur (les 3 points ⋮ en haut à droite sur Chrome, ou Partager sur iPhone).</Text>
              <Text style={s.modalStep}>2. Sélectionnez « Ajouter à l'écran d'accueil » ou « Installer l'application ».</Text>
              <Text style={s.modalStep}>3. Validez : l'application apparaîtra sur votre téléphone et fonctionnera même sans internet !</Text>
              <TouchableOpacity style={s.modalBtn} onPress={() => setShowGuide(false)}>
                <Text style={s.modalBtnTxt}>J'ai compris</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.accent,
  },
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
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  installTxt: { color: "#fff", fontWeight: "700", fontSize: 13 },
  closeBtn: { marginLeft: 10, padding: 4 },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
  modalCard: { backgroundColor: colors.card, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: colors.border },
  modalTitle: { fontSize: 18, fontWeight: "800", color: colors.accent, marginBottom: 12, textAlign: "center" },
  modalStep: { fontSize: 14, color: colors.text, lineHeight: 20, marginBottom: 10 },
  modalBtn: { backgroundColor: colors.accent, borderRadius: 10, padding: 12, alignItems: "center", marginTop: 8 },
  modalBtnTxt: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
