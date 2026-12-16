import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { infoFromDate } from "./calendarLogic";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Programme les 30 prochains matins avec le vrai jour adjoukrou dans le message
export async function enableDaily(hour = 7, minute = 0): Promise<boolean> {
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return false;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Rappel quotidien",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(now.getDate() + i);
    d.setHours(hour, minute, 0, 0);
    if (d <= now) continue;
    const info = infoFromDate(d);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Awl Adjoukrou",
        body: `Aujourd'hui : ${info.adjName}${info.name ? " · " + info.name : ""}`,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: d },
    });
  }
  return true;
}

export const disableDaily = () => Notifications.cancelAllScheduledNotificationsAsync();

export async function isDailyEnabled(): Promise<boolean> {
  return (await Notifications.getAllScheduledNotificationsAsync()).length > 0;
}
