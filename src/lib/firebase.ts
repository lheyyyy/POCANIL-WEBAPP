import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = { 
  apiKey: "AIzaSyAJBa19C_ir6Qy8kIIsObv0gpOePA08xME", 
  authDomain: "pocanil-system.firebaseapp.com", 
  databaseURL: "https://pocanil-system-default-rtdb.firebaseio.com/",
  projectId: "pocanil-system", 
  storageBucket: "pocanil-system.firebasestorage.app", 
  messagingSenderId: "1069489611821", 
  appId: "1:1069489611821:web:9fdfd11cad2b6afc7744a4", 
  measurementId: "G-P428JP5FGV" 
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const rtdb = getDatabase(app);

// Analytics (only works in browser)
export const initAnalytics = async () => {
  if (typeof window !== "undefined") {
    const supported = await isSupported();
    if (supported) {
      return getAnalytics(app);
    }
  }
  return null;
};

export { app, auth, db, rtdb };
