import { collection, doc } from "firebase/firestore";
import { db } from "./firebase";
//Weight
export const profileDoc = (uid: string) => doc(db, "users", uid, "profile", "main");

export const weightsCol = (uid: string) => collection(db, "users", uid, "weights");

//Food
export const foodsCol = (uid: string) => collection(db, "users", uid, "foods");

export const foodLibraryCol = (uid: string) => collection(db, "users", uid, "food_library");

//Water
export const waterCol = (uid: string) => collection(db, "users", uid, "water");

//Diary
export const diaryCol = (uid: string) => collection(db, "users", uid, "diary");

//Heart Rate
export const heartRateCol = (uid: string) => collection(db, "users", uid, "heart_rate");
export const heartRateDoc = (uid: string, id: string) => doc(db, "users", uid, "heart_rate", id);