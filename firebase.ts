
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBWTGL_lmSBiYSZDwWQ-a4D8yO91Bvl6cI",
  authDomain: "explore-saudi-arabia.firebaseapp.com",
  projectId: "explore-saudi-arabia",
  storageBucket: "explore-saudi-arabia.firebasestorage.app",
  messagingSenderId: "843767967887",
  appId: "1:843767967887:web:571169f5bb8ad4e7af80fa",
  measurementId: "G-TB1FM4QHYZ"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
