import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyApDp3Xt2A3uDCJ6wX4Y9rrsAB3EjUBXKk",
  authDomain: "managerheal-a5217.firebaseapp.com",
  projectId: "managerheal-a5217",
  storageBucket: "managerheal-a5217.firebasestorage.app",
  messagingSenderId: "207137836052",
  appId: "1:207137836052:web:a1448b1d3068000f632b01",
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
