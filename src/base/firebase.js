// Conexão única com o Firebase
import { initializeApp } from 'firebase/app';
import { collection, doc, getFirestore } from 'firebase/firestore';
import { firebaseConfig } from './config.js';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
const RAIZ = ['artifacts', 'inspirese-estudio', 'public', 'data'];
export const colecao = (nome) => collection(db, ...RAIZ, nome);
export const documento = (nome, id) => doc(db, ...RAIZ, nome, id);
