import {
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { WeightLog } from "../types/models";
import { profileDoc, weightsCol } from "./paths";

export type WeightDoc = { id: string } & WeightLog;

// Lấy cân nặng mới nhất (theo date desc) và cập nhật vào profile/main.weightKg
export async function refreshCurrentWeightToProfile(uid: string) {
  const q = query(weightsCol(uid), orderBy("date", "desc"), limit(1));
  const snap = await getDocs(q);

  if (snap.empty) {
    // Không còn log cân nặng nào -> giữ nguyên profile.weightKg
    return;
  }

  const latest = snap.docs[0].data() as WeightLog;

  await setDoc(
    profileDoc(uid),
    {
      weightKg: latest.weightKg,
      updatedAt: Date.now(),
    },
    { merge: true }
  );
}

export function subscribeWeights(uid: string, cb: (rows: WeightDoc[]) => void) {
  const q = query(weightsCol(uid), orderBy("date", "asc"));
  return onSnapshot(q, (snap) => {
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as WeightLog) }));
    cb(rows);
  });
}

export async function addWeight(uid: string, date: string, weightKg: number) {
  const payload: WeightLog = {
    date,
    weightKg,
    createdAt: Date.now(),
  };

  await addDoc(weightsCol(uid), payload);

  //  cập nhật lại profile theo cân nặng mới nhất
  await refreshCurrentWeightToProfile(uid);
}

export async function updateWeight(uid: string, id: string, date: string, weightKg: number) {
  const ref = doc(weightsCol(uid), id);

  await setDoc(
    ref,
    {
      date,
      weightKg,
      createdAt: Date.now(),
    } satisfies WeightLog,
    { merge: true }
  );

  //  cập nhật lại profile theo cân nặng mới nhất
  await refreshCurrentWeightToProfile(uid);
}

export async function deleteWeight(uid: string, id: string) {
  await deleteDoc(doc(weightsCol(uid), id));

  //  sau khi xóa cũng refresh lại cân nặng mới nhất
  await refreshCurrentWeightToProfile(uid);
}

export async function getLatestWeight(uid: string) {
  const q = query(weightsCol(uid), orderBy("date", "desc"), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].data() as WeightLog;
}

export async function getRecentWeights(uid: string, max = 14) {
  const q = query(weightsCol(uid), orderBy("date", "desc"), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data() as WeightLog);
}