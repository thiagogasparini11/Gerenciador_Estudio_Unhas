// Única parte do sistema que conhece o Firebase.
// Os módulos usam sempre: ouvir, criar, salvar, atualizar, apagar.
import { doc, increment, limit, onSnapshot, orderBy, query, runTransaction, where, writeBatch } from 'firebase/firestore';
import { colecao as col, db } from './firebase.js';
export { conta } from './contaFirebase.js';

export const DEMO = false;

export const banco = {
  // recentes: só os últimos registros. soDe: só os registros desta profissional.
  ouvir: (nome, aoMudar, aoErrar, { recentes, soDe } = {}) =>
    onSnapshot(query(col(nome), ...(recentes ? [orderBy('at', 'desc'), limit(recentes)] : []), ...(soDe ? [where('professionalId', '==', soDe)] : [])), (s) => aoMudar(s.docs.map((d) => ({ ...d.data(), id: d.id }))), aoErrar),

  // Grava tudo junto: num atendimento duplo, ou entram os dois ou nenhum.
  criar: async (nome, itens, passos = []) => {
    const lote = writeBatch(db);
    const novos = itens.map((item) => {
      const ref = doc(col(nome));
      lote.set(ref, item);
      return { ...item, id: ref.id };
    });
    passos.forEach((p) => lote.set(doc(col(p.nome)), p.dados)); // registros que entram junto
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
  },

  // Soma ou tira de um número e registra quem fez, tudo junto. Se duas pessoas
  // mexerem ao mesmo tempo, as duas contam, e o número nunca fica negativo.
  somar: async (nome, id, campo, delta, registro) => {
    const alvo = doc(col(nome), id);
    const reg = doc(col(registro.nome));
    await runTransaction(db, async (t) => {
      const novo = Number((await t.get(alvo)).data()?.[campo] || 0) + delta;
      if (novo < 0) throw new Error('não há quantidade suficiente');
      t.update(alvo, { [campo]: novo });
      t.set(reg, registro.dados);
    });
    return reg.id;
  },
  // Várias gravações diferentes que entram todas ou nenhuma
  lote: async (passos) => {
    const lote = writeBatch(db);
    passos.forEach(({ fazer, nome, id, campo, valor, dados }) => {
      const ref = id ? doc(col(nome), id) : doc(col(nome));
      if (fazer === 'somar') lote.update(ref, { [campo]: increment(valor) });
      if (fazer === 'atualizar') lote.update(ref, dados);
      if (fazer === 'salvar') lote.set(ref, dados, { merge: true });
      if (fazer === 'apagar') lote.delete(ref);
    });
    await lote.commit();
  }
};
