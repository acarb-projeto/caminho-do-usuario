import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, addDoc } from "firebase/firestore"; // <-- Adicionado collection e addDoc
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCQ6KTC45ZdiJZrlG2-mhM8CBPIk-XbDWs",
  authDomain: "acarb-projeto.firebaseapp.com",
  projectId: "acarb-projeto",
  storageBucket: "acarb-projeto.firebasestorage.app",
  messagingSenderId: "636770301822",
  appId: "1:636770301822:web:76d7c14cb7380f563ee52f",
  measurementId: "G-ZR65Q7MFN0"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export { collection, addDoc }; 
export default app;