import React, { useState } from 'react';
import { useDados } from '../base/Dados.jsx';
import { Campo } from './index.jsx';

export default function NovaSenha({ aoSalvar }) {
  const { conta, avisar } = useDados();
  const [f, setF] = useState({ atual: '', nova: '', de_novo: '' });
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const muda = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const enviar = async (e) => {
    e.preventDefault();
    if (f.nova !== f.de_novo) return setErro('As duas senhas novas estão diferentes.');
    if (f.nova === f.atual) return setErro('Escolha uma senha diferente da atual.');
    setOcupado(true); setErro('');
    try { await conta.trocarSenha(f.atual, f.nova); avisar('Senha trocada'); aoSalvar?.(); }
    catch (x) { setErro(x.message); setOcupado(false); }
  };
  const senha = (autoComplete) => ({ type: 'password', required: true, autoComplete });
  return (
    <form className="form" onSubmit={enviar}>
      <Campo nome="Senha atual"><input {...senha('current-password')} value={f.atual} onChange={muda('atual')} /></Campo>
      <Campo nome="Senha nova (6 caracteres ou mais)"><input {...senha('new-password')} minLength={6} value={f.nova} onChange={muda('nova')} /></Campo>
      <Campo nome="Repita a senha nova"><input {...senha('new-password')} minLength={6} value={f.de_novo} onChange={muda('de_novo')} /></Campo>
      {erro && <p className="nota alerta" role="alert">{erro}</p>}
      <button className="bt forte largo" disabled={ocupado}>Trocar senha</button>
    </form>
  );
}
