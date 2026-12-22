import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { pode } from '../../base/permissoes.js';
import { reduzirImagem } from '../../base/imagem.js';
import { Avatar, Campo, Janela } from '../../componentes/index.jsx';
import NovaSenha from '../../componentes/NovaSenha.jsx';
import Acesso from './Acesso.jsx';

export default function FormPessoa({ p, aoFechar }) {
  const { gravar, avisar, usuario } = useDados();
  const [senha, setSenha] = useState(false);
  const [f, setF] = useState({ name: p.name, phone: p.phone || '', photoUrl: p.photoUrl || '' });
  const foto = async (e) => {
    const arq = e.target.files?.[0];
    if (!arq) return;
    try { const photoUrl = await reduzirImagem(arq); setF((x) => ({ ...x, photoUrl })); } catch { avisar('Não consegui abrir essa imagem', true); }
  };
  const enviar = async (e) => {
    e.preventDefault();
    const dados = { ...f, name: f.name.trim(), phone: f.phone.trim() };
    if (await gravar((b) => b.salvar('staff', p.id, dados), 'Dados salvos')) aoFechar();
  };
  return (
    <Janela titulo={p.name} aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar}>
        <div className="linha"><Avatar p={{ ...p, photoUrl: f.photoUrl }} t={72} /><label className="bt curto">Trocar foto<input type="file" accept="image/*" hidden onChange={foto} /></label></div>
        <Campo nome="Nome"><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Campo>
        <Campo nome="WhatsApp (para receber os avisos)"><input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="17 99999-9999" /></Campo>
        <button className="bt forte largo">Salvar</button>
      </form>
      {p.id === usuario.id && (senha
        ? <div className="bloco"><h3>Trocar minha senha</h3><NovaSenha aoSalvar={() => setSenha(false)} /></div>
        : <button className="bt" onClick={() => setSenha(true)}>Trocar minha senha</button>)}
      {p.id !== usuario.id && pode.gerirCadastros(usuario) && <Acesso p={p} />}
    </Janela>
  );
}
