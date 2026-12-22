// Login com o Firebase Authentication. A ficha em "acessos" diz quem é cada conta.
import { deleteApp, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword, EmailAuthProvider, getAuth, onAuthStateChanged, reauthenticateWithCredential,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updatePassword
} from 'firebase/auth';
import { deleteField, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { app, colecao, documento } from './firebase.js';
import { firebaseConfig } from './config.js';

const auth = getAuth(app);
auth.languageCode = 'pt';
const ERROS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/wrong-password': 'E-mail ou senha incorretos.', 'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'Esse e-mail não parece certo.', 'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos.',
  'auth/network-request-failed': 'Sem conexão com a internet.', 'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/email-already-in-use': 'Esse e-mail já tem uma conta. Apague-a no Firebase, em Authentication, e tente de novo.',
  'auth/operation-not-allowed': 'O login por e-mail ainda não foi ativado no Firebase.', 'auth/configuration-not-found': 'O login ainda não foi ativado no Firebase.',
  'permission-denied': 'Sem permissão.'
};
const traduzir = async (f) => {
  try { return await f(); } catch (e) { throw new Error(ERROS[e.code] || e.message); }
};

// Lê a ficha de acesso. Na primeira vez do gerente ela não existe: o sistema tenta
// criar, e as regras do banco só deixam se for o e-mail dele.
async function lerAcesso(u) {
  const ref = documento('acessos', u.uid);
  const s = await getDoc(ref);
  if (s.exists()) return s.data();
  const novo = { staffId: 'thiago', email: u.email, provisoria: false };
  await setDoc(ref, novo);
  return novo;
}
// As versões de teste guardavam senha no cadastro da equipe
async function limparSenhasAntigas() {
  const s = await getDocs(colecao('staff'));
  await Promise.all(s.docs.filter((d) => 'password' in d.data()).map((d) => updateDoc(d.ref, { password: deleteField() })));
}

export const conta = {
  // Avisa: null (ninguém), { id, uid, provisoria } ou { erro }
  ouvir: (avisar) =>
    onAuthStateChanged(auth, async (u) => {
      if (!u) return avisar(null);
      try {
        const a = await lerAcesso(u);
        avisar({ id: a.staffId, uid: u.uid, provisoria: !!a.provisoria });
        if (a.staffId === 'thiago') limparSenhasAntigas().catch(() => {});
      } catch (e) {
        console.error(e);
        if (e.code === 'permission-denied') { avisar({ erro: 'Essa conta não tem acesso ao sistema. Fale com o Thiago.' }); signOut(auth); }
        else avisar({ erro: 'Não consegui conectar. Confira a internet e abra de novo.' });
      }
    }),
  entrar: (email, senha) => traduzir(() => signInWithEmailAndPassword(auth, email.trim(), senha)),
  sair: () => signOut(auth),
  esqueci: (email) => traduzir(() => sendPasswordResetEmail(auth, email.trim())),
  trocarSenha: (atual, nova) => traduzir(async () => {
    const u = auth.currentUser;
    try { await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, atual)); } catch (e) {
      throw ['auth/invalid-credential', 'auth/wrong-password'].includes(e.code) ? new Error('A senha atual está errada.') : e;
    }
    await updatePassword(u, nova);
    await setDoc(documento('acessos', u.uid), { provisoria: false }, { merge: true });
  }),
  // Usa uma segunda conexão, para o gerente não sair da própria conta
  criarAcesso: (staffId, email, senha) => traduzir(async () => {
    const outra = initializeApp(firebaseConfig, `novo-${Date.now()}`);
    try {
      const c = await createUserWithEmailAndPassword(getAuth(outra), email.trim(), senha);
      await setDoc(documento('acessos', c.user.uid), { staffId, email: c.user.email, provisoria: true });
      await signOut(getAuth(outra));
    } finally { await deleteApp(outra); }
  })
};
