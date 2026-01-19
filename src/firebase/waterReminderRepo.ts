// src/firebase/waterReminderRepo.ts
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase"; // sửa đúng đường dẫn db của bạn

export type WaterReminderSetting = {
  enabled: boolean;
  intervalMin: number;
  startTime: string; // "08:00"
  endTime: string;   // "22:00"
  scheduledIds: string[];
  updatedAt: number;
};

export const userDoc = (uid: string) => doc(db, "users", uid);

export function subscribeWaterReminder(uid: string, cb: (s: WaterReminderSetting | null) => void) {
  return onSnapshot(userDoc(uid), (snap) => {
    const data = snap.data() as any;
    cb(data?.waterReminder ?? null);
  });
}

export async function saveWaterReminder(uid: string, setting: WaterReminderSetting) {
  await setDoc(
    userDoc(uid),
    { waterReminder: setting },
    { merge: true }
  );
}
