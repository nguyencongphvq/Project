import * as Notifications from "expo-notifications";

function parseTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return { h, m };
}

function minutes(h: number, m: number) {
  return h * 60 + m;
}

export async function cancelMany(ids: string[]) {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}

export async function scheduleWaterDailySlots(
  intervalMin: number,
  startTime: string,  // "08:00"
  endTime: string     // "22:00"
) {
  const s = parseTime(startTime);
  const e = parseTime(endTime);

  const start = minutes(s.h, s.m);
  const end = minutes(e.h, e.m);

  const ids: string[] = [];

  for (let t = start; t <= end; t += intervalMin) {
    const hour = Math.floor(t / 60);
    const minute = t % 60;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "💧 Nhắc uống nước",
        body: "Đến giờ uống nước rồi!",
        data: { type: "water" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });

    ids.push(id);
  }

  return ids; // lưu mảng ids vào Firestore để hủy khi người dùng tắt/đổi cấu hình
}
