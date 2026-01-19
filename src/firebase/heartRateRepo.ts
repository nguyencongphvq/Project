import { addDoc, deleteDoc, onSnapshot, orderBy, query, setDoc, where } from "firebase/firestore";
import { heartRateCol, heartRateDoc } from "./paths";
import { HeartRateLog } from "../types/models";

export type HeartRateDocType = HeartRateLog & { id: string };

export async function addHeartRate(uid: string, data: HeartRateLog) {
  const ref = await addDoc(heartRateCol(uid), data);
  return ref.id;
}

export async function updateHeartRate(uid: string, id: string, patch: Partial<HeartRateLog>) {
  await setDoc(heartRateDoc(uid, id), patch, { merge: true });
}

export async function deleteHeartRate(uid: string, id: string) {
  await deleteDoc(heartRateDoc(uid, id));
}

// lấy log theo khoảng ngày (YYYY-MM-DD)
export function subscribeHeartRateRange(
  uid: string,
  fromDate: string,
  toDate: string,
  cb: (rows: HeartRateDocType[]) => void
) {
  const q = query(
    heartRateCol(uid),
    where("date", ">=", fromDate),
    where("date", "<=", toDate),
    orderBy("date", "asc")
  );

  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as HeartRateLog) })));
  });
}
