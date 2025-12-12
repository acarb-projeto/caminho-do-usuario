// src/services/mecanicosService.js
import { db } from '../firebase';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';

const colRef = collection(db, 'mecanicos');

export async function addMecanico(data) {
  const docRef = await addDoc(colRef, data);
  return docRef.id;
}

export async function getAllMecanicos() {
  const q = query(colRef, orderBy('nome'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getMecanicoById(id) {
  const docRef = doc(db, 'mecanicos', id);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function updateMecanico(id, data) {
  const docRef = doc(db, 'mecanicos', id);
  await updateDoc(docRef, data);
}

export async function deleteMecanico(id) {
  await deleteDoc(doc(db, 'mecanicos', id));
}

export function listenMecanicos(callback) {
  const q = query(colRef, orderBy('nome'));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
}
