import {
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { waterCol } from "./paths";
import { WaterLog } from "../types/models";

export type WaterLogDoc = { id: string } & WaterLog;

export function subscribeWaterByDate(
  uid: string,
  date: string,
  cb: (rows: WaterLogDoc[]) => void
) {
  const q = query(
    waterCol(uid),
    where("date", "==", date),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as WaterLog) })));
  });
}

export async function addWaterLog(uid: string, payload: Omit<WaterLog, "createdAt">) {
  await addDoc(waterCol(uid), { ...payload, createdAt: Date.now() });
}

export async function deleteWaterLog(uid: string, id: string) {
  await deleteDoc(doc(waterCol(uid), id));
}
