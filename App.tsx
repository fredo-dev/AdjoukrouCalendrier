import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, Modal, Image, Share } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "./theme";
import TabBar, { TabKey } from "./components/TabBar";
import CalendarScreen from "./screens/CalendarScreen";
import BirthdayScreen from "./screens/BirthdayScreen";
import CultureScreen from "./screens/CultureScreen";
import { disableDaily, enableDaily, isDailyEnabled } from "./utils/notifications";

export default function App() {
  const [tab, setTab] = useState<TabKey>("cal");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dailyOn, setDailyOn] = useState(false);

  useEffect(() => {
    isDailyEnabled()
      .then((on) => {
        setDailyOn(on);
        if (on) enableDaily(7, 0).catch(() => {});
      })
      .catch(() => {});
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
    setMenuOpen(false);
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

  const handleShareApp = async () => {
    setMenuOpen(false);
    const msg = "Découvrez Adjoukrou Calendrier — le calendrier traditionnel du peuple Léboutou : https://vercel.app";
    if (Platform.OS === "web") {
      if (navigator.share) {
        try {
          await navigator.share({ title: "Adjoukrou Calendrier", text: msg });
          return;
        } catch {}
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(msg);
        window.alert("Lien du calendrier copié ! Collez-le sur WhatsApp pour le partager.");
      }
    } else {
      Share.share({ message: msg });
    }
  };

  const handleToggleDaily = async () => {
    if (Platform.OS === "web") {
      setMenuOpen(false);
      window.alert("Les rappels matinaux à 7h00 sont disponibles sur l'application mobile Android/iOS.");
      return;
    }
    const next = !dailyOn;
    if (next) {
      const ok = await enableDaily(7, 0);
      if (!ok) return;
    } else {
      await disableDaily();
    }
    setDailyOn(next);
  };

  const handleForceRefresh = () => {
    setMenuOpen(false);
    if (Platform.OS === "web") {
      if ("caches" in window) {
        caches.keys().then((names) => names.forEach((n) => caches.delete(n)));
      }
      window.location.reload();
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.safe}>
        <StatusBar style="dark" />

        <View style={s.header}>
          <View style={s.brand}>
            <Image source={require("./assets/logo.png")} style={s.logo} />
            <Text style={s.headerTitle}>Adjoukrou Calendrier</Text>
          </View>

          <TouchableOpacity
            style={s.menuTrigger}
            onPress={() => setMenuOpen(true)}
            hitSlop={10}
            accessibilityLabel="Paramètres et options"
          >
            <Ionicons name="settings-outline" size={20} color={colors.accent} />
            <Ionicons name="chevron-down" size={14} color={colors.accent} style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>

        <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
          <TouchableOpacity style={s.dropdownOverlay} activeOpacity={1} onPress={() => setMenuOpen(false)}>
            <View style={s.dropdownCard}>
              <Text style={s.dropdownHeader}>Paramètres & Options</Text>

              {Platform.OS === "web" && !isInstalled && (
                <TouchableOpacity style={s.menuItem} onPress={handleInstallClick}>
                  <Ionicons name="download-outline" size={20} color={colors.accent} style={s.menuIcon} />
                  <View style={s.menuTextWrap}>
                    <Text style={s.menuTitle}>Installer l'application</Text>
                    <Text style={s.menuSub}>Ajouter sur l'écran d'accueil</Text>
                  </View>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={s.menuItem} onPress={handleShareApp}>
                <Ionicons name="share-social-outline" size={20} color={colors.accent} style={s.menuIcon} />
                <View style={s.menuTextWrap}>
                  <Text style={s.menuTitle}>Partager le calendrier</Text>
                  <Text style={s.menuSub}>Envoyer à un proche sur WhatsApp</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={s.menuItem} onPress={handleToggleDaily}>
                <Ionicons
                  name={dailyOn ? "notifications" : "notifications-outline"}
                  size={20}
                  color={colors.gold}
                  style={s.menuIcon}
                />
                <View style={s.menuTextWrap}>
                  <Text style={s.menuTitle}>Rappel quotidien (7h00)</Text>
                  <Text style={s.menuSub}>{dailyOn ? "Activé" : "Désactivé"}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setMenuOpen(false);
                  setTab("about");
                }}
              >
                <Ionicons name="book-outline" size={20} color={colors.accent} style={s.menuIcon} />
                <View style={s.menuTextWrap}>
                  <Text style={s.menuTitle}>Culture & Tradition</Text>
                  <Text style={s.menuSub}>Cycle de 6 jours, Low, mois Awl</Text>
                </View>
              </TouchableOpacity>

              {Platform.OS === "web" && (
                <TouchableOpacity style={[s.menuItem, { borderBottomWidth: 0 }]} onPress={handleForceRefresh}>
                  <Ionicons name="refresh-outline" size={20} color={colors.muted} style={s.menuIcon} />
                  <View style={s.menuTextWrap}>
                    <Text style={s.menuTitle}>Actualiser les données</Text>
                    <Text style={s.menuSub}>Vider le cache et recharger</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
        </Modal>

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
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brand: { flexDirection: "row", alignItems: "center" },
  logo: { width: 32, height: 32, borderRadius: 8, marginRight: 10 },
  headerTitle: { fontSize: 18, fontWeight: "800", color: colors.accent },
  menuTrigger: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "flex-end",
    paddingTop: 56,
    paddingRight: 14,
  },
  dropdownCard: {
    width: 270,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  dropdownHeader: {
    fontSize: 11,
    fontWeight: "800",
