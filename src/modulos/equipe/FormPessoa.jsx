import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { reduzirImagem } from '../../base/imagem.js';
import { Avatar, Campo, Janela } from '../../componentes/index.jsx';

export default function FormPessoa({ p, aoFechar }) {
  const { gravar, avisar, DEMO } = useDados();
  const [f, setF] = useState({ name: p.name, phone: p.phone || '', photoUrl: p.photoUrl || '', senha: '' });
  const foto = async (e) => {
    const arq = e.target.files?.[0];
    if (!arq) return;
    try { const photoUrl = await reduzirImagem(arq); setF((x) => ({ ...x, photoUrl })); } catch { avisar('Não consegui abrir essa imagem', true); }
  };
  const enviar = async (e) => {
    e.preventDefault();
    const { senha, ...resto } = f;
    const dados = { ...resto, name: f.name.trim(), phone: f.phone.trim(), ...(senha ? { password: senha } : {}) };
    if (await gravar((b) => b.salvar('staff', p.id, dados), 'Dados salvos')) aoFechar();
  };
  return (
    <Janela titulo={p.name} aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar}>
        <div className="linha"><Avatar p={{ ...p, photoUrl: f.photoUrl }} t={72} /><label className="bt curto">Trocar foto<input type="file" accept="image/*" hidden onChange={foto} /></label></div>
        <Campo nome="Nome"><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Campo>
        <Campo nome="WhatsApp (para receber os avisos)"><input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="17 99999-9999" /></Campo>
        {!DEMO && <Campo nome="Nova senha (deixe em branco para manter)"><input type="password" autoComplete="new-password" value={f.senha} onChange={(e) => setF({ ...f, senha: e.target.value })} /></Campo>}
        <button className="bt forte largo">Salvar</button>
      </form>
    </Janela>
  );
}
