import {
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
  orderBy,
} from "firebase/firestore";
import { FoodLibraryItem, FoodLog } from "../types/models";
import { foodLibraryCol, foodsCol } from "./paths";

export type FoodLogDoc = { id: string } & FoodLog;
export type FoodLibraryDoc = { id: string } & FoodLibraryItem;

// ===================== LOG FOODS BY DATE =====================
export function subscribeFoodsByDate(uid: string, date: string, cb: (rows: FoodLogDoc[]) => void) {
  const q = query(
    foodsCol(uid),
    where("date", "==", date),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...(d.data() as FoodLog) })));
  });
}

export async function addFoodLog(uid: string, payload: Omit<FoodLog, "createdAt">) {
  await addDoc(foodsCol(uid), { ...payload, createdAt: Date.now() });
}

export async function updateFoodLog(uid: string, id: string, payload: Omit<FoodLog, "createdAt">) {
  await setDoc(
    doc(foodsCol(uid), id),
    { ...payload, createdAt: Date.now() } satisfies FoodLog,
    { merge: true }
  );
}

export async function deleteFoodLog(uid: string, id: string) {
  await deleteDoc(doc(foodsCol(uid), id));
}

// ===================== FOOD LIBRARY =====================
export function subscribeFoodLibrary(uid: string, cb: (rows: FoodLibraryDoc[]) => void) {
  const q = query(foodLibraryCol(uid), orderBy("name", "asc"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...(d.data() as FoodLibraryItem) })));
  });
}

export async function addFoodLibraryItem(uid: string, payload: Omit<FoodLibraryItem, "createdAt">) {
  await addDoc(foodLibraryCol(uid), { ...payload, createdAt: Date.now() });
}
