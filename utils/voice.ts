import { Platform } from "react-native";
import { DayInfo } from "./calendarLogic";

const CYCLE_FILES: Record<string, string> = {
  Lis: "/audio/lis.mp3",
  Libgis: "/audio/libgis.mp3",
  Low: "/audio/low.mp3",
  Litchôtch: "/audio/litchotch.mp3",
  Li: "/audio/li.mp3",
  Lètchou: "/audio/letchou.mp3",
};

const WEEKDAY_FILES = [
  "/audio/dimanche.mp3",
  "/audio/lundi.mp3",
  "/audio/mardi.mp3",
  "/audio/mercredi.mp3",
  "/audio/jeudi.mp3",
  "/audio/vendredi.mp3",
  "/audio/samedi.mp3",
];

let activeAudio: HTMLAudioElement | null = null;

function playAudioSequence(urls: string[], onEnd?: () => void) {
  if (urls.length === 0) {
    if (onEnd) onEnd();
    return;
  }
  const [first, ...rest] = urls;
  const audio = new Audio(first);
  activeAudio = audio;
  audio.onended = () => playAudioSequence(rest, onEnd);
  audio.onerror = () => playAudioSequence(rest, onEnd);
  audio.play().catch(() => {
    if (onEnd) onEnd();
  });
}

export async function speakAdjoukrouDate(info: DayInfo, onEnd?: () => void) {
  stopSpeaking();
  if (Platform.OS !== "web") {
    if (onEnd) onEnd();
    return;
  }

  const dow = new Date(info.year, info.month, info.day).getDay();
  const sequence = [
    WEEKDAY_FILES[dow],
    `/audio/mois_${info.month + 1}.mp3`,
    CYCLE_FILES[info.adjName],
  ].filter(Boolean);

  // Vérifie si au moins l'audio du jour du cycle a été déposé dans public/audio/
  try {
    const check = await fetch(CYCLE_FILES[info.adjName], { method: "HEAD" });
    if (check.ok) {
      playAudioSequence(sequence, onEnd);
      return;
    }
  } catch {}

  window.alert(
    `Enregistrements vocaux en attente : dépose tes fichiers audio (${CYCLE_FILES[info.adjName]}, etc.) dans public/audio/ pour écouter la vraie voix Adjoukrou.`
  );
  if (onEnd) onEnd();
}

export function stopSpeaking() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (Platform.OS === "web" && typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
