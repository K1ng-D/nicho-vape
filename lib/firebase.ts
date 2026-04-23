// lib/firebase.ts
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDhxAPJggBi_yKM7J1hjUL7l0hKv3KiD_U",
  authDomain: "gudang-liquid.firebaseapp.com",
  projectId: "gudang-liquid",
  storageBucket: "gudang-liquid.firebasestorage.app",
  messagingSenderId: "103358384169",
  appId: "1:103358384169:web:0354c790ef3fe962b83438",
  measurementId: "G-9BGJ9CLCZ8",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);

if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      getAnalytics(app);
    }
  });
}

export default app;
