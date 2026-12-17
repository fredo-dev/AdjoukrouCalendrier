import React, { useEffect, useMemo, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal, TextInput, Platform, Share } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ADJ_DAY_MEANINGS, LIBGIS_INDEX, MONTHS } from "../data/adjoukrouData";
import { buildMonth, DayInfo, shareText } from "../utils/calendarLogic";
import { speakAdjoukrouDate, stopSpeaking } from "../utils/voice";

type CustomEvent = {
  id: string; dateKey: string; title: string; location: string; address: string;
  hour: number; color: string; bgColor: string; category: string;
  invitees: string[]; alert1: string; alert2: string;
};

const STORAGE_KEY = "adjoukrou_apple_events_v1";
const HOURS = Array.from({ length: 15 }, (_, idx) => idx + 7);
const CATEGORIES = [
  { label: "Tradition / Low", color: "#0284C7", bg: "#E0F2FE" },
  { label: "Famille", color: "#D97706", bg: "#FEF3C7" },
  { label: "Travail", color: "#16A34A", bg: "#DCFCE7" },
  { label: "Sacré (Libgis)", color: "#DC2626", bg: "#FEE2E2" },
];
const ALERTS = ["Aucune", "15 minutes avant", "30 minutes avant", "1 heure avant", "La veille"];

export default function CalendarScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState(now.getDate());
  const [currentHourFloat, setCurrentHourFloat] = useState(now.getHours() + now.getMinutes() / 60);
  const [speaking, setSpeaking] = useState(false);

  const [events, setEvents] = useState<CustomEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CustomEvent | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [fTitle, setFTitle] = useState("");
  const [fLocation, setFLocation] = useState("Dabou Centre");
  const [fAddress, setFAddress] = useState("Quartier Léboutou, Dabou, Côte d'Ivoire");
  const [fHour, setFHour] = useState(12);
  const [fCatIdx, setFCatIdx] = useState(0);
  const [fInvitees, setFInvitees] = useState("Abedi, Melany, Dogbo");
  const [fAlert1, setFAlert1] = useState("15 minutes avant");
  const [fAlert2, setFAlert2] = useState("1 heure avant");

  useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      try { const raw = window.localStorage.getItem(STORAGE_KEY); if (raw) setEvents(JSON.parse(raw)); } catch {}
    }
  }, []);

  const persistEvents = (next: CustomEvent[]) => {
    setEvents(next);
    if (Platform.OS === "web" && typeof window !== "undefined") {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
    }
  };

  useEffect(() => {
    const t = setInterval(() => {
      const d = new Date();
      setCurrentHourFloat(d.getHours() + d.getMinutes() / 60);
    }, 30000);
    return () => { clearInterval(t); stopSpeaking(); };
  }, []);

  const items = useMemo(() => buildMonth(year, month), [year, month]);
  const safeDay = Math.min(selectedDay, items.length);
  const activeInfo: DayInfo = items[safeDay - 1];
  const meaning = ADJ_DAY_MEANINGS[activeInfo.adjName];
  const blockStart = Math.floor((safeDay - 1) / 6) * 6;
  const sixDayStrip = items.slice(blockStart, blockStart + 6);
  const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(safeDay).padStart(2, "0")}`;
  const dayEvents = events.filter((e) => e.dateKey === dateKey);
  const goMonth = (step: number) => {
    let m = month + step, y = year;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setMonth(m); setYear(y); setSelectedDay(1);
  };

  const openCreateModal = (hour = 12) => {
    setEditingId(null); setFTitle(""); setFLocation("Dabou Centre");
    setFAddress("Quartier Léboutou, Dabou, Côte d'Ivoire"); setFHour(hour);
    setFCatIdx(0); setFInvitees("Abedi, Melany"); setFAlert1("15 minutes avant");
    setFAlert2("1 heure avant"); setFormOpen(true);
  };

  const openEditModal = (ev: CustomEvent) => {
    setSelectedEvent(null); setEditingId(ev.id); setFTitle(ev.title);
    setFLocation(ev.location); setFAddress(ev.address); setFHour(ev.hour);
    const idx = CATEGORIES.findIndex((c) => c.label === ev.category);
    setFCatIdx(idx >= 0 ? idx : 0); setFInvitees(ev.invitees.join(", "));
    setFAlert1(ev.alert1); setFAlert2(ev.alert2); setFormOpen(true);
  };

  const handleSaveEvent = () => {
    if (!fTitle.trim()) return;
    const cat = CATEGORIES[fCatIdx];
    const inviteList = fInvitees.split(",").map((x) => x.trim()).filter(Boolean);
    if (editingId) {
      persistEvents(events.map((ev) => ev.id === editingId ? {
        ...ev, title: fTitle.trim(), location: fLocation.trim() || "Dabou",
        address: fAddress.trim() || "Dabou, Côte d'Ivoire", hour: fHour,
        color: cat.color, bgColor: cat.bg, category: cat.label,
        invitees: inviteList, alert1: fAlert1, alert2: fAlert2
      } : ev));
    } else {
      persistEvents([...events, {
        id: String(Date.now()), dateKey, title: fTitle.trim(),
        location: fLocation.trim() || "Dabou", address: fAddress.trim() || "Dabou, Côte d'Ivoire",
        hour: fHour, color: cat.color, bgColor: cat.bg, category: cat.label,
        invitees: inviteList, alert1: fAlert1, alert2: fAlert2
      }]);
    }
    setFormOpen(false);
  };

  const handleDeleteEvent = (id: string) => {
    persistEvents(events.filter((e) => e.id !== id));
    setSelectedEvent(null);
  };

  const handleVoice = () => {
    if (speaking) { stopSpeaking(); setSpeaking(false); }
    else { setSpeaking(true); speakAdjoukrouDate(activeInfo, () => setSpeaking(false)); }
  };

  const handleShareDay = async () => {
    const msg = shareText(activeInfo, year === now.getFullYear() && month === now.getMonth() && safeDay === now.getDate());
    if (Platform.OS === "web") {
      if (navigator.share) { try { await navigator.share({ text: msg }); return; } catch {} }
      if (navigator.clipboard) { await navigator.clipboard.writeText(msg); window.alert("Date Adjoukrou copiée !"); }
    } else { Share.share({ message: msg }); }
  };

  const isTodaySelected = year === now.getFullYear() && month === now.getMonth() && safeDay === now.getDate();
  const shortMonth = MONTHS[month].adj.split(" (")[0];

  return (
    <View style={s.container}>
      <View style={s.topHeader}>
        <TouchableOpacity onPress={() => goMonth(-1)} style={s.navBtn}>
          <Ionicons name="chevron-back" size={22} color="#D32F2F" />
          <Text style={s.monthTitle} numberOfLines={1}>{shortMonth}</Text>
        </TouchableOpacity>
        <View style={s.topActions}>
          <TouchableOpacity onPress={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); setSelectedDay(now.getDate()); }} style={s.todayPill}>
            <Text style={s.todayPillTxt}>Aujourd'hui</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleVoice} style={s.iconBtn}>
            <Ionicons name={speaking ? "stop-circle" : "volume-high-outline"} size={21} color={speaking ? "#D32F2F" : "#111827"} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openCreateModal(12)} style={s.iconBtn}>
            <Ionicons name="add" size={26} color="#D32F2F" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => goMonth(1)} style={{ paddingLeft: 2 }}>
            <Ionicons name="chevron-forward" size={20} color="#D32F2F" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.weekStrip}>
        {sixDayStrip.map((item) => {
          const selected = item.day === safeDay;
          const isLibgis = item.adjIndex === LIBGIS_INDEX;
          return (
            <TouchableOpacity key={item.day} style={s.dayCol} onPress={() => setSelectedDay(item.day)} activeOpacity={0.7}>
              <Text style={[s.adjShort, isLibgis && { color: "#D32F2F", fontWeight: "800" }]}>{item.adjName}</Text>
              <View style={[s.numCircle, selected && s.numCircleSelected]}>
                <Text style={[s.numTxt, selected && s.numTxtSelected]}>{item.day}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={s.dateBanner}>
        <Text style={s.fullAdjDate}>{activeInfo.adjWeekday} — {safeDay} {MONTHS[month].adj} {year}</Text>
        <TouchableOpacity onPress={handleShareDay} hitSlop={8}><Ionicons name="share-outline" size={18} color="#D32F2F" /></TouchableOpacity>
      </View>

      <View style={s.allDaySection}>
        <Text style={s.allDayLabel}>all-day</Text>
        <View style={s.allDayEvents}>
          <View style={s.allDayItem}>
            <View style={[s.dot, { backgroundColor: activeInfo.adjIndex === LIBGIS_INDEX ? "#D32F2F" : "#0284C7" }]} />
            <Text style={s.allDayTxt}>Jour <Text style={{ fontWeight: "800" }}>{activeInfo.adjName}</Text>{activeInfo.name ? ` • ${activeInfo.name}` : ""}</Text>
          </View>
          {meaning && (
            <View style={s.allDayItem}>
              <View style={[s.dot, { backgroundColor: "#D97706" }]} />
              <Text style={s.allDaySub} numberOfLines={1}>{meaning.titre} ({meaning.statut})</Text>
            </View>
          )}
        </View>
      </View>
      <ScrollView style={s.timeline} contentContainerStyle={{ paddingBottom: 28 }}>
        {HOURS.map((hour) => {
          const hourEvents = dayEvents.filter((e) => e.hour === hour);
          const showRedLine = isTodaySelected && Math.floor(currentHourFloat) === hour;
          const minutesOffset = (currentHourFloat - hour) * 56;
          const nowHH = String(now.getHours()).padStart(2, "0");
          const nowMM = String(now.getMinutes()).padStart(2, "0");

          return (
            <TouchableOpacity key={hour} style={s.hourRow} activeOpacity={0.85} onPress={() => openCreateModal(hour)}>
              <Text style={s.hourLabel}>{String(hour).padStart(2, "0")}:00</Text>
              <View style={s.hourSlot}>
                {showRedLine && (
                  <View style={[s.redLineWrap, { top: Math.max(0, Math.min(48, minutesOffset)) }]}>
                    <View style={s.redTimePill}><Text style={s.redTimeTxt}>{nowHH}:{nowMM}</Text></View>
                    <View style={s.redLine} />
                  </View>
                )}
                {hourEvents.map((ev) => (
                  <TouchableOpacity key={ev.id} style={[s.eventBlock, { backgroundColor: ev.bgColor, borderLeftColor: ev.color }]} onPress={() => setSelectedEvent(ev)}>
                    <Text style={[s.eventTitle, { color: ev.color }]}>{ev.title}</Text>
                    <Text style={s.eventMeta}>{ev.location} • {String(ev.hour).padStart(2, "0")}:00 - {String(ev.hour + 1).padStart(2, "0")}:00</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Modal visible={Boolean(selectedEvent)} animationType="slide" transparent onRequestClose={() => setSelectedEvent(null)}>
        <View style={s.sheetOverlay}>
          <View style={s.sheetCard}>
            <View style={s.sheetTop}>
              <TouchableOpacity onPress={() => setSelectedEvent(null)} style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="chevron-back" size={20} color="#D32F2F" />
                <Text style={{ color: "#D32F2F", fontSize: 15, fontWeight: "600" }}>{safeDay} {shortMonth}</Text>
              </TouchableOpacity>
              <Text style={s.sheetHeaderTitle}>Détails</Text>
              <TouchableOpacity onPress={() => selectedEvent && openEditModal(selectedEvent)}>
                <Text style={{ color: "#D32F2F", fontSize: 15, fontWeight: "600" }}>Modifier</Text>
              </TouchableOpacity>
            </View>

            {selectedEvent && (
              <ScrollView contentContainerStyle={{ padding: 18 }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={[s.dot, { backgroundColor: selectedEvent.color, width: 11, height: 11 }]} />
                  <Text style={s.detailTitle}>{selectedEvent.title}</Text>
                </View>
                <Text style={s.detailLoc}>{selectedEvent.location}</Text>
                <Text style={s.detailAddr}>{selectedEvent.address}</Text>

                <View style={s.detailBox}>
                  <Text style={s.detailDate}>{activeInfo.adjWeekday}, {safeDay} {MONTHS[month].adj} {year}</Text>
                  <Text style={s.detailDate}>de {String(selectedEvent.hour).padStart(2, "0")}:00 à {String(selectedEvent.hour + 1).padStart(2, "0")}:00 • Jour {activeInfo.adjName}</Text>
                </View>

                <View style={s.miniTimeline}>
                  <Text style={s.miniHour}>{String(selectedEvent.hour).padStart(2, "0")}:00</Text>
                  <View style={[s.eventBlock, { flex: 1, backgroundColor: selectedEvent.bgColor, borderLeftColor: selectedEvent.color, marginBottom: 0 }]}>
                    <Text style={[s.eventTitle, { color: selectedEvent.color }]}>{selectedEvent.title}</Text>
                    <Text style={s.eventMeta}>{selectedEvent.location}</Text>
                  </View>
                </View>

                <View style={s.detailRow}>
                  <Text style={s.detailRowLabel}>Calendrier</Text>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View style={[s.dot, { backgroundColor: selectedEvent.color }]} />
                    <Text style={s.detailRowVal}>{selectedEvent.category}</Text>
                  </View>
                </View>

                <View style={s.detailRow}>
                  <Text style={s.detailRowLabel}>Invités</Text>
                  <Text style={s.detailRowVal}>{selectedEvent.invitees.length} ›</Text>
                </View>
                {selectedEvent.invitees.length > 0 && (
                  <View style={s.inviteGrid}>
                    {selectedEvent.invitees.map((person, i) => (
                      <View key={i} style={s.inviteChip}>
                        <View style={[s.dot, { backgroundColor: "#16A34A" }]} />
                        <Text style={s.inviteName}>{person}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={s.detailRow}><Text style={s.detailRowLabel}>Alerte</Text><Text style={s.detailRowVal}>{selectedEvent.alert1}</Text></View>
                <View style={s.detailRow}><Text style={s.detailRowLabel}>Deuxième alerte</Text><Text style={s.detailRowVal}>{selectedEvent.alert2}</Text></View>

                <View style={s.mapCard}>
                  <View style={s.mapRoadH} /><View style={s.mapRoadV} />
                  <View style={s.mapPinBadge}>
                    <Ionicons name="location" size={18} color="#D32F2F" />
                    <Text style={s.mapPinTxt}>{selectedEvent.location}</Text>
                  </View>
                </View>

                <TouchableOpacity style={s.deleteBtn} onPress={() => handleDeleteEvent(selectedEvent.id)}>
                  <Text style={s.deleteBtnTxt}>Supprimer l'événement</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={formOpen} animationType="fade" transparent onRequestClose={() => setFormOpen(false)}>
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>{editingId ? "Modifier l'événement" : `Nouvel événement (${activeInfo.adjName})`}</Text>
            <TextInput style={s.input} placeholder="Titre (ex: Fête de Low, Réunion familiale...)" value={fTitle} onChangeText={setFTitle} />
            <TextInput style={s.input} placeholder="Lieu / Village (ex: Orbaff, Lopou, Dabou...)" value={fLocation} onChangeText={setFLocation} />
            <TextInput style={s.input} placeholder="Adresse complète" value={fAddress} onChangeText={setFAddress} />
            <TextInput style={s.input} placeholder="Invités séparés par une virgule" value={fInvitees} onChangeText={setFInvitees} />

            <View style={s.hourPickerRow}>
              <Text style={s.fieldLabel}>Heure : {String(fHour).padStart(2, "0")}:00</Text>
              <View style={{ flexDirection: "row" }}>
                <TouchableOpacity style={s.stepSmall} onPress={() => setFHour((h) => Math.max(7, h - 1))}><Text style={s.stepSmallTxt}>-1h</Text></TouchableOpacity>
                <TouchableOpacity style={s.stepSmall} onPress={() => setFHour((h) => Math.min(21, h + 1))}><Text style={s.stepSmallTxt}>+1h</Text></TouchableOpacity>
              </View>
            </View>

            <View style={s.colorRow}>
              {CATEGORIES.map((c, idx) => (
                <TouchableOpacity key={c.label} onPress={() => setFCatIdx(idx)} style={[s.colorChip, { backgroundColor: c.bg, borderColor: fCatIdx === idx ? c.color : "transparent" }]}>
                  <Text style={{ color: c.color, fontWeight: "700", fontSize: 12 }}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={s.alertSelector} onPress={() => setFAlert1(ALERTS[(ALERTS.indexOf(fAlert1) + 1) % ALERTS.length])}>
              <Text style={s.fieldLabel}>Alerte : {fAlert1} ↻</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
              <TouchableOpacity style={[s.actionBtn, { backgroundColor: "#E5E7EB" }]} onPress={() => setFormOpen(false)}><Text style={{ fontWeight: "700", color: "#374151" }}>Annuler</Text></TouchableOpacity>
              <TouchableOpacity style={[s.actionBtn, { backgroundColor: "#D32F2F" }]} onPress={handleSaveEvent}><Text style={{ fontWeight: "700", color: "#FFFFFF" }}>Enregistrer</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  topHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#F9FAFB" },
  navBtn: { flexDirection: "row", alignItems: "center", flex: 1 },
  monthTitle: { fontSize: 19, fontWeight: "700", color: "#D32F2F", marginLeft: 2 },
  topActions: { flexDirection: "row", alignItems: "center" },
  todayPill: { backgroundColor: "#FEE2E2", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginRight: 8 },
  todayPillTxt: { color: "#D32F2F", fontWeight: "700", fontSize: 12 },
  iconBtn: { paddingHorizontal: 5 },
  weekStrip: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 8, backgroundColor: "#F9FAFB", borderBottomWidth: 1, borderBottomColor: "#E5E7EB" },
  dayCol: { alignItems: "center", width: 52 },
  adjShort: { fontSize: 11, fontWeight: "600", color: "#6B7280", marginBottom: 4 },
  numCircle: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  numCircleSelected: { backgroundColor: "#D32F2F" },
































@'
      <ScrollView style={s.timeline} contentContainerStyle={{ paddingBottom: 28 }}>
        {HOURS.map((hour) => {
          const hourEvents = dayEvents.filter((e) => e.hour === hour);
          const showRedLine = isTodaySelected && Math.floor(currentHourFloat) === hour;
          const minutesOffset = (currentHourFloat - hour) * 56;
          const nowHH = String(now.getHours()).padStart(2, "0");
          const nowMM = String(now.getMinutes()).padStart(2, "0");

          return (
            <TouchableOpacity key={hour} style={s.hourRow} activeOpacity={0.85} onPress={() => openCreateModal(hour)}>
              <Text style={s.hourLabel}>{String(hour).padStart(2, "0")}:00</Text>
              <View style={s.hourSlot}>
                {showRedLine && (
                  <View style={[s.redLineWrap, { top: Math.max(0, Math.min(48, minutesOffset)) }]}>
                    <View style={s.redTimePill}><Text style={s.redTimeTxt}>{nowHH}:{nowMM}</Text></View>
                    <View style={s.redLine} />
                  </View>
                )}
                {hourEvents.map((ev) => (
                  <TouchableOpacity key={ev.id} style={[s.eventBlock, { backgroundColor: ev.bgColor, borderLeftColor: ev.color }]} onPress={() => setSelectedEvent(ev)}>
                    <Text style={[s.eventTitle, { color: ev.color }]}>{ev.title}</Text>
                    <Text style={s.eventMeta}>{ev.location} • {String(ev.hour).padStart(2, "0")}:00 - {String(ev.hour + 1).padStart(2, "0")}:00</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Modal visible={Boolean(selectedEvent)} animationType="slide" transparent onRequestClose={() => setSelectedEvent(null)}>
        <View style={s.sheetOverlay}>
          <View style={s.sheetCard}>
            <View style={s.sheetTop}>
              <TouchableOpacity onPress={() => setSelectedEvent(null)} style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="chevron-back" size={20} color="#D32F2F" />
                <Text style={{ color: "#D32F2F", fontSize: 15, fontWeight: "600" }}>{safeDay} {shortMonth}</Text>
              </TouchableOpacity>
              <Text style={s.sheetHeaderTitle}>Détails</Text>
              <TouchableOpacity onPress={() => selectedEvent && openEditModal(selectedEvent)}>
                <Text style={{ color: "#D32F2F", fontSize: 15, fontWeight: "600" }}>Modifier</Text>
              </TouchableOpacity>
            </View>

            {selectedEvent && (
              <ScrollView contentContainerStyle={{ padding: 18 }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={[s.dot, { backgroundColor: selectedEvent.color, width: 11, height: 11 }]} />
                  <Text style={s.detailTitle}>{selectedEvent.title}</Text>
                </View>
                <Text style={s.detailLoc}>{selectedEvent.location}</Text>
                <Text style={s.detailAddr}>{selectedEvent.address}</Text>

                <View style={s.detailBox}>
                  <Text style={s.detailDate}>{activeInfo.adjWeekday}, {safeDay} {MONTHS[month].adj} {year}</Text>
                  <Text style={s.detailDate}>de {String(selectedEvent.hour).padStart(2, "0")}:00 à {String(selectedEvent.hour + 1).padStart(2, "0")}:00 • Jour {activeInfo.adjName}</Text>
                </View>

                <View style={s.miniTimeline}>
                  <Text style={s.miniHour}>{String(selectedEvent.hour).padStart(2, "0")}:00</Text>
                  <View style={[s.eventBlock, { flex: 1, backgroundColor: selectedEvent.bgColor, borderLeftColor: selectedEvent.color, marginBottom: 0 }]}>
                    <Text style={[s.eventTitle, { color: selectedEvent.color }]}>{selectedEvent.title}</Text>
                    <Text style={s.eventMeta}>{selectedEvent.location}</Text>
                  </View>
                </View>

                <View style={s.detailRow}>
                  <Text style={s.detailRowLabel}>Calendrier</Text>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View style={[s.dot, { backgroundColor: selectedEvent.color }]} />
                    <Text style={s.detailRowVal}>{selectedEvent.category}</Text>
                  </View>
                </View>

                <View style={s.detailRow}>
                  <Text style={s.detailRowLabel}>Invités</Text>
                  <Text style={s.detailRowVal}>{selectedEvent.invitees.length} ›</Text>
                </View>
                {selectedEvent.invitees.length > 0 && (
                  <View style={s.inviteGrid}>
                    {selectedEvent.invitees.map((person, i) => (
                      <View key={i} style={s.inviteChip}>
                        <View style={[s.dot, { backgroundColor: "#16A34A" }]} />
                        <Text style={s.inviteName}>{person}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={s.detailRow}><Text style={s.detailRowLabel}>Alerte</Text><Text style={s.detailRowVal}>{selectedEvent.alert1}</Text></View>
                <View style={s.detailRow}><Text style={s.detailRowLabel}>Deuxième alerte</Text><Text style={s.detailRowVal}>{selectedEvent.alert2}</Text></View>

                <View style={s.mapCard}>
                  <View style={s.mapRoadH} /><View style={s.mapRoadV} />
                  <View style={s.mapPinBadge}>
                    <Ionicons name="location" size={18} color="#D32F2F" />
                    <Text style={s.mapPinTxt}>{selectedEvent.location}</Text>
                  </View>
                </View>

                <TouchableOpacity style={s.deleteBtn} onPress={() => handleDeleteEvent(selectedEvent.id)}>
                  <Text style={s.deleteBtnTxt}>Supprimer l'événement</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
      <Modal visible={formOpen} animationType="fade" transparent onRequestClose={() => setFormOpen(false)}>
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>{editingId ? "Modifier l'événement" : `Nouvel événement (${activeInfo.adjName})`}</Text>
            <TextInput style={s.input} placeholder="Titre (ex: Fête de Low, Réunion familiale...)" value={fTitle} onChangeText={setFTitle} />
            <TextInput style={s.input} placeholder="Lieu / Village (ex: Orbaff, Lopou, Dabou...)" value={fLocation} onChangeText={setFLocation} />
            <TextInput style={s.input} placeholder="Adresse complète" value={fAddress} onChangeText={setFAddress} />
            <TextInput style={s.input} placeholder="Invités séparés par une virgule" value={fInvitees} onChangeText={setFInvitees} />

            <View style={s.hourPickerRow}>
              <Text style={s.fieldLabel}>Heure : {String(fHour).padStart(2, "0")}:00</Text>
              <View style={{ flexDirection: "row" }}>
                <TouchableOpacity style={s.stepSmall} onPress={() => setFHour((h) => Math.max(7, h - 1))}><Text style={s.stepSmallTxt}>-1h</Text></TouchableOpacity>
                <TouchableOpacity style={s.stepSmall} onPress={() => setFHour((h) => Math.min(21, h + 1))}><Text style={s.stepSmallTxt}>+1h</Text></TouchableOpacity>
              </View>
            </View>

            <View style={s.colorRow}>
              {CATEGORIES.map((c, idx) => (
                <TouchableOpacity key={c.label} onPress={() => setFCatIdx(idx)} style={[s.colorChip, { backgroundColor: c.bg, borderColor: fCatIdx === idx ? c.color : "transparent" }]}>
                  <Text style={{ color: c.color, fontWeight: "700", fontSize: 12 }}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={s.alertSelector} onPress={() => setFAlert1(ALERTS[(ALERTS.indexOf(fAlert1) + 1) % ALERTS.length])}>
              <Text style={s.fieldLabel}>Alerte : {fAlert1} ↻</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
              <TouchableOpacity style={[s.actionBtn, { backgroundColor: "#E5E7EB" }]} onPress={() => setFormOpen(false)}><Text style={{ fontWeight: "700", color: "#374151" }}>Annuler</Text></TouchableOpacity>
              <TouchableOpacity style={[s.actionBtn, { backgroundColor: "#D32F2F" }]} onPress={handleSaveEvent}><Text style={{ fontWeight: "700", color: "#FFFFFF" }}>Enregistrer</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  topHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#F9FAFB" },
  navBtn: { flexDirection: "row", alignItems: "center", flex: 1 },
  monthTitle: { fontSize: 19, fontWeight: "700", color: "#D32F2F", marginLeft: 2 },
  topActions: { flexDirection: "row", alignItems: "center" },
  todayPill: { backgroundColor: "#FEE2E2", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginRight: 8 },
  todayPillTxt: { color: "#D32F2F", fontWeight: "700", fontSize: 12 },
  iconBtn: { paddingHorizontal: 5 },
  weekStrip: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 8, backgroundColor: "#F9FAFB", borderBottomWidth: 1, borderBottomColor: "#E5E7EB" },
  dayCol: { alignItems: "center", width: 52 },
  adjShort: { fontSize: 11, fontWeight: "600", color: "#6B7280", marginBottom: 4 },
  numCircle: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  numCircleSelected: { backgroundColor: "#D32F2F" },
  numTxt: { fontSize: 16, fontWeight: "600", color: "#111827" },
  numTxtSelected: { color: "#FFFFFF", fontWeight: "800" },
  dateBanner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10, backgroundColor: "#F9FAFB", borderBottomWidth: 1, borderBottomColor: "#E5E7EB" },
  fullAdjDate: { fontSize: 14, fontWeight: "700", color: "#111827", flex: 1 },
  allDaySection: { flexDirection: "row", paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#E5E7EB", backgroundColor: "#FFFFFF" },
  allDayLabel: { width: 48, fontSize: 11, color: "#9CA3AF", paddingTop: 2 },
  allDayEvents: { flex: 1 },
  allDayItem: { flexDirection: "row", alignItems: "center", marginBottom: 3 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  allDayTxt: { fontSize: 13, color: "#111827" },
  allDaySub: { fontSize: 12, color: "#6B7280", flex: 1 },
  timeline: { flex: 1, backgroundColor: "#FFFFFF" },
  hourRow: { flexDirection: "row", minHeight: 56 },
  hourLabel: { width: 54, fontSize: 11, color: "#9CA3AF", textAlign: "right", paddingRight: 8, paddingTop: 4 },
  hourSlot: { flex: 1, borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingHorizontal: 6, paddingVertical: 3, position: "relative" },
  redLineWrap: { position: "absolute", left: -46, right: 0, flexDirection: "row", alignItems: "center", zIndex: 10 },
  redTimePill: { backgroundColor: "#D32F2F", borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 },
  redTimeTxt: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  redLine: { flex: 1, height: 1.5, backgroundColor: "#D32F2F" },
  eventBlock: { borderLeftWidth: 3.5, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 5, marginBottom: 4 },
  eventTitle: { fontSize: 13, fontWeight: "700" },
  eventMeta: { fontSize: 11, color: "#4B5563", marginTop: 1 },
  sheetOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
  sheetCard: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: "88%" },
  sheetTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" },
  sheetHeaderTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  detailTitle: { fontSize: 21, fontWeight: "800", color: "#111827" },
  detailLoc: { fontSize: 14, color: "#4B5563", marginTop: 4, fontWeight: "600" },
  detailAddr: { fontSize: 13, color: "#9CA3AF", marginTop: 2 },
  detailBox: { marginTop: 14, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#F3F4F6" },
  detailDate: { fontSize: 13.5, color: "#374151", marginBottom: 3 },
  miniTimeline: { flexDirection: "row", alignItems: "center", backgroundColor: "#F9FAFB", padding: 10, borderRadius: 10, marginTop: 12 },
  miniHour: { fontSize: 11, color: "#9CA3AF", marginRight: 10, fontWeight: "600" },
  detailRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  detailRowLabel: { fontSize: 15, color: "#111827" },
  detailRowVal: { fontSize: 14, color: "#6B7280", fontWeight: "600" },
  inviteGrid: { flexDirection: "row", flexWrap: "wrap", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  inviteChip: { flexDirection: "row", alignItems: "center", width: "50%", marginBottom: 6 },
  inviteName: { fontSize: 13, color: "#374151" },
  mapCard: { height: 110, backgroundColor: "#E6F4EA", borderRadius: 14, marginTop: 16, overflow: "hidden", justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: "#D1E7DD" },
  mapRoadH: { position: "absolute", left: 0, right: 0, height: 10, backgroundColor: "#FEF08A", top: 50 },
  mapRoadV: { position: "absolute", top: 0, bottom: 0, width: 10, backgroundColor: "#FFFFFF", left: "35%" },
  mapPinBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 6, elevation: 3 },
  mapPinTxt: { fontSize: 13, fontWeight: "700", color: "#111827", marginLeft: 4 },
  deleteBtn: { marginTop: 22, alignItems: "center", paddingVertical: 12 },
  deleteBtnTxt: { color: "#D32F2F", fontSize: 16, fontWeight: "700" },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 20 },
  modalCard: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 18 },
  modalTitle: { fontSize: 17, fontWeight: "800", color: "#111827", marginBottom: 12 },
  input: { borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14, marginBottom: 10 },
  hourPickerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  stepSmall: { backgroundColor: "#F3F4F6", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, marginLeft: 6 },
  stepSmallTxt: { fontWeight: "700", color: "#111827", fontSize: 12 },
  fieldLabel: { fontSize: 13, fontWeight: "700", color: "#374151" },
  colorRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 },
  colorChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1.5 },
  alertSelector: { paddingVertical: 8, paddingHorizontal: 10, backgroundColor: "#F9FAFB", borderRadius: 8, borderWidth: 1, borderColor: "#E5E7EB" },
  actionBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: "center", marginHorizontal: 4 },
});
