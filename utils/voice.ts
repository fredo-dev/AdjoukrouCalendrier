import { Platform } from "react-native";
import { DayInfo } from "./calendarLogic";

const PHONETIC_WEEKDAYS: Record<string, string> = {
  "Nɛn ɛgŋ": "Nènn ègn",
  "Lɛgŋ krɛkrɛ": "Lègn krè-krè",
  "Sɛgŋ yoŋ ɛm": "Sègn yogn èm",
  "Sɛgŋ yaŋan ɛm": "Sègn yanhan èm",
  "Sɛgŋ yar ɛm": "Sègn yar èm",
  "Sɛgŋ yen ɛm": "Sègn yénn èm",
  "Maye": "Ma-yé",
};

const PHONETIC_MONTHS: string[] = [
  "Aoul krè-krè",
  "Aoul yogn",
  "Aoul yanhan",
  "Aoul yar",
  "Aoul yénn",
  "Aoul non-hon",
  "Aoul lobgn",
  "Aoul niwgn",
  "Aoul libm",
  "Aoul lèw",
  "Aoul lèw ni krè-krè",
  "Aoul lèw ni yogn",
];

const PHONETIC_CYCLE: Record<string, string> = {
  "Lis": "Liss",
  "Libgis": "Lib-guiss",
  "Low": "Low",
  "Litchôtch": "Li-tchôtch",
  "Li": "Li",
  "Lètchou": "Lè-tchou",
};

function cleanNameForSpeech(name: string): string {
  return name
    .replace(/ɛ/g, "è")
    .replace(/ɔ/g, "o")
    .replace(/ŋ/g, "gn")
    .replace(/tʃ/g, "tch")
    .replace(/\(le\)/gi, "")
    .replace(/\//g, ", ");
}

export function speakAdjoukrouDate(info: DayInfo, onEnd?: () => void) {
  const weekday = PHONETIC_WEEKDAYS[info.adjWeekday] ?? cleanNameForSpeech(info.adjWeekday);
  const month = PHONETIC_MONTHS[info.month] ?? "";
  const cycleDay = PHONETIC_CYCLE[info.adjName] ?? cleanNameForSpeech(info.adjName);
  const personName = info.name ? cleanNameForSpeech(info.name) : "";

  const sentence = `${weekday}, ${info.day} ${month}, ${info.year}. Jour ${cycleDay}${
    personName ? `, ${personName}` : ""
  }.`;

  if (Platform.OS === "web" && typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.lang = "fr-FR";
    utterance.rate = 0.92;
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
