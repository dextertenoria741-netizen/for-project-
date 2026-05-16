// firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth'; // ✅ This is correct for Expo/Firebase v12+

const firebaseConfig = {
  apiKey: "AIzaSyDUMl0e4cY7YnsY_ABb3PcpwriEVpkEzKY",
  authDomain: "schedease-1fbfa.firebaseapp.com",
  databaseURL: "https://schedease-1fbfa-default-rtdb.firebaseio.com/",
  projectId: "schedease-1fbfa",
  storageBucket: "schedease-1fbfa.appspot.com",
  messagingSenderId: "825748733800",
  appId: "1:825748733800:web:e17acb62b00c46f94b60dd"
};

// ✅ Initialize ONCE and EXPORT
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app); // ✅ CRITICAL: pass 'app' inside getAuth(app)