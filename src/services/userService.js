// src/services/userService.js
import { db } from '../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export async function createUserProfile(uid, data) {
  await setDoc(doc(db, 'usuarios', uid), data);
}

export async function getUserProfile(uid) {
  const ref = doc(db, 'usuarios', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}
