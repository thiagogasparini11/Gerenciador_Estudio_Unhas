import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { ACESSO_RAPIDO, VERSAO } from '../../base/config.js';
import { funcaoDe } from '../../regras/equipe.js';
import { Avatar, Campo, Logo } from '../../componentes/index.jsx';
import './login.css';

export default function Login() {
  const { equipe, entrar, DEMO } = useDados();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const enviar = (e) => {
    e.preventDefault();
    const p = equipe.find((x) => x.email?.toLowerCase() === email.trim().toLowerCase() && String(x.password) === senha);
    p ? entrar(p.id) : setErro('E-mail ou senha incorretos.');
  };
  return (
    <div className="tela login">
      <div>
        <Logo />
        <p className="leve">{DEMO ? 'Demonstração com dados fictícios. Escolha quem está usando.' : 'Agenda e gestão do estúdio'}</p>
        {!DEMO && (
          <form className="form" onSubmit={enviar}>
            <Campo nome="E-mail"><input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
            <Campo nome="Senha"><input type="password" required autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} /></Campo>
            {erro && <p className="nota alerta" role="alert">{erro}</p>}
            <button className="bt forte largo">Entrar</button>
          </form>
        )}
        {(ACESSO_RAPIDO || DEMO) && (
          <div className="lista">
            {equipe.map((p) => (
              <button key={p.id} className="linha" onClick={() => entrar(p.id)}>
                <Avatar p={p} t={48} /><span className="cresce"><b>{p.name}</b><br /><small>{funcaoDe(p)}</small></span>
              </button>
            ))}
          </div>
        )}
        <small>{VERSAO}</small>
      </div>
    </div>
  );
}
