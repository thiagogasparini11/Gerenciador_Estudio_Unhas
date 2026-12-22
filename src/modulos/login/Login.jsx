import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { VERSAO } from '../../base/config.js';
import { funcaoDe } from '../../regras/equipe.js';
import { Avatar, Campo, Logo } from '../../componentes/index.jsx';
import NovaSenha from '../../componentes/NovaSenha.jsx';
import './login.css';

export default function Login() {
  const { DEMO, conta, equipe, erroConta } = useDados();
  return (
    <div className="tela login">
      <div>
        <Logo />
        <p className="leve">{DEMO ? 'Demonstração com dados fictícios. Escolha quem está usando.' : 'Agenda e gestão do estúdio'}</p>
        {DEMO
          ? <div className="lista">{equipe.map((p) => (
              <button key={p.id} className="linha" onClick={() => conta.entrarComo(p.id)}>
                <Avatar p={p} t={48} /><span className="cresce"><b>{p.name}</b><br /><small>{funcaoDe(p)}</small></span>
              </button>))}</div>
          : <Entrar conta={conta} erroConta={erroConta} />}
        <small>{VERSAO}</small>
      </div>
    </div>
  );
}

function Entrar({ conta, erroConta }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const fazer = async (acao, ok = '') => {
    setOcupado(true); setMsg('');
    try { await acao(); setMsg(ok); } catch (e) { setMsg(e.message); }
    setOcupado(false);
  };
  const esqueci = () => email.trim()
    ? fazer(() => conta.esqueci(email), 'Se esse e-mail tiver conta, o link para trocar a senha chega em alguns minutos. Olhe também o spam.')
    : setMsg('Escreva seu e-mail acima e toque de novo em "Esqueci minha senha".');
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); fazer(() => conta.entrar(email, senha)); }}>
      <Campo nome="E-mail"><input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
      <Campo nome="Senha"><input type="password" required autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} /></Campo>
      {(msg || erroConta) && <p className="nota alerta" role="alert">{msg || erroConta}</p>}
      <button className="bt forte largo" disabled={ocupado}>{ocupado ? 'Aguarde' : 'Entrar'}</button>
      <button type="button" className="bt curto" disabled={ocupado} onClick={esqueci}>Esqueci minha senha</button>
    </form>
  );
}

// Primeiro acesso: troca a senha provisória antes de entrar
export function PrimeiroAcesso() {
  const { usuario, conta, senhaTrocada } = useDados();
  return (
    <div className="tela login"><div><Logo />
      <p><b>Oi, {usuario.name}!</b><br />Escolha uma senha só sua. A senha atual é a que você recebeu.</p>
      <NovaSenha aoSalvar={senhaTrocada} />
      <button className="bt curto" onClick={conta.sair}>Sair</button></div></div>
  );
}
