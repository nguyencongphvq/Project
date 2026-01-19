import {
  addDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { diaryCol } from "./paths";
import { DiaryEntry } from "../types/models";

export type DiaryDoc = DiaryEntry & { id: string };

export async function addDiary(uid: string, entry: DiaryEntry) {
  const ref = await addDoc(diaryCol(uid), entry);
  return ref.id;
}

export async function updateDiary(uid: string, id: string, patch: Partial<DiaryEntry>) {
  const ref = doc(diaryCol(uid), id);
  await setDoc(ref, patch, { merge: true });
}

export async function deleteDiary(uid: string, id: string) {
  await deleteDoc(doc(diaryCol(uid), id));
}

export async function getDiaryById(uid: string, id: string) {
  const snap = await getDoc(doc(diaryCol(uid), id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as DiaryEntry) } as DiaryDoc;
}

export function subscribeDiaryByDate(uid: string, date: string, cb: (rows: DiaryDoc[]) => void) {
  const q = query(diaryCol(uid), where("date", "==", date));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as DiaryEntry) })));
  });
}

export function subscribeRecentDiary(uid: string, max = 30, cb: (rows: DiaryDoc[]) => void) {
  const q = query(diaryCol(uid), orderBy("date", "desc"), limit(max));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as DiaryEntry) })));
  });
}
