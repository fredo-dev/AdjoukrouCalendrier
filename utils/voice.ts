import { Platform } from "react-native";
import { DayInfo } from "./calendarLogic";
import { MONTHS } from "../data/adjoukrouData";

function toPhonetic(text: string): string {
  return text
    .replace(/ɛ/g, "è")
    .replace(/ɔ/g, "o")
    .replace(/ŋ/g, "gn")
    .replace(/tʃ/g, "tch")
    .replace(/\(.*?\)/g, "");
}

export function speakAdjoukrouDate(info: DayInfo, onEnd?: () => void) {
  const monthAdj = MONTHS[info.month].adj.split(" (")[0];
  const rawPhrase = `${info.adjWeekday}, ${info.day} ${monthAdj} ${info.year}. Jour ${info.adjName}${
    info.name ? `, ${info.name}` : ""
  }.`;

  const phoneticPhrase = toPhonetic(rawPhrase);

  if (Platform.OS === "web" && typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(phoneticPhrase);
    utterance.lang = "fr-FR";
    utterance.rate = 0.88;
    utterance.pitch = 1.0;

    if (onEnd) {
      utterance.onend = () => onEnd();
      utterance.onerror = () => onEnd();
    }

    window.speechSynthesis.speak(utterance);
  } else {
    if (onEnd) onEnd();
  }
}

export function stopSpeaking() {
  if (Platform.OS === "web" && typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
