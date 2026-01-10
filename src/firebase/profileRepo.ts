import { getDoc, setDoc } from "firebase/firestore";
import { profileDoc } from "./paths";
import { UserProfile } from "../types/models";

export async function getProfile(uid: string) {
  const snap = await getDoc(profileDoc(uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function saveProfile(uid: string, data: UserProfile) {
  await setDoc(profileDoc(uid), data, { merge: true });
}
