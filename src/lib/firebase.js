import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD2lzOua4o8u96hccoS81tg6nkETQeXwfE",
  authDomain: "gen-lang-client-0271624062.firebaseapp.com",
  projectId: "gen-lang-client-0271624062",
  storageBucket: "gen-lang-client-0271624062.firebasestorage.app",
  messagingSenderId: "413128925754",
  appId: "1:413128925754:web:92eaf8c26fc7b685afcb03",
  measurementId: "G-0B5GB0E63Q"
};

// Initialize Firebase only if it hasn't been initialized already
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
