// Única parte do sistema que conhece o Firebase.
// Os módulos usam sempre: ouvir, criar, salvar, atualizar, apagar.
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, onSnapshot, writeBatch } from 'firebase/firestore';
import { firebaseConfig } from './config.js';

const db = getFirestore(initializeApp(firebaseConfig));
// Mesmo caminho da versão anterior: os dados já cadastrados continuam valendo.
const col = (nome) => collection(db, 'artifacts', 'inspirese-estudio', 'public', 'data', nome);

export const DEMO = false;

export const banco = {
  ouvir: (nome, aoMudar, aoErrar) =>
    onSnapshot(col(nome), (s) => aoMudar(s.docs.map((d) => ({ ...d.data(), id: d.id }))), aoErrar),

  // Grava tudo junto: num atendimento duplo, ou entram os dois ou nenhum.
  criar: async (nome, itens) => {
    const lote = writeBatch(db);
    const novos = itens.map((item) => {
      const ref = doc(col(nome));
      lote.set(ref, item);
      return { ...item, id: ref.id };
    });
    await lote.commit();
    return novos;
  },
  salvar: async (nome, id, dados) => {
    const lote = writeBatch(db);
    lote.set(doc(col(nome), id), dados, { merge: true });
    await lote.commit();
  },
  atualizar: async (nome, ids, mudancas) => {
    const lote = writeBatch(db);
    ids.forEach((id) => lote.update(doc(col(nome), id), mudancas));
    await lote.commit();
  },
  apagar: async (nome, ids) => {
    const lote = writeBatch(db);
    ids.forEach((id) => lote.delete(doc(col(nome), id)));
    await lote.commit();
  }
};
