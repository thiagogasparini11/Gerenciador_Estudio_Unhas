// Gerência cria ou bloqueia o acesso de cada pessoa
import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { msgAcesso } from '../../regras/mensagens.js';
import { BotaoCerteza, Campo, Zap } from '../../componentes/index.jsx';

const sortear = () => Array.from(crypto.getRandomValues(new Uint32Array(8)), (n) => 'abcdefghjkmnpqrstuvwxyz23456789'[n % 31]).join('');
export default function Acesso({ p }) {
  const { conta, colecao, gravar, usuario } = useDados();
  const [email, setEmail] = useState('');
  const [senha] = useState(sortear);
  const [criado, setCriado] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const atual = colecao('acessos').find((a) => a.staffId === p.id);

  const criar = async (e) => {
    e.preventDefault();
    setOcupado(true);
    if (await gravar(() => conta.criarAcesso(p.id, email, senha), 'Acesso criado')) setCriado({ email: email.trim(), senha });
    setOcupado(false);
  };
  if (criado)
    return (
      <div className="bloco"><h3>Acesso criado</h3><p>E-mail: <b>{criado.email}</b><br />Senha provisória: <b>{criado.senha}</b></p>
        <small>Anote ou envie agora: esta senha não aparece de novo.</small>
        <Zap telefone={p.phone} texto={msgAcesso(p, criado.email, criado.senha)}>Enviar para {p.name}</Zap></div>
    );
  if (atual)
    return (
      <div className="bloco"><h3>Acesso ao sistema</h3><p>{atual.email}<br /><small>{atual.provisoria ? 'Ainda não trocou a senha provisória' : 'Ativo'}</small></p>
        {p.id !== usuario.id && <BotaoCerteza aoConfirmar={() => gravar((b) => b.apagar('acessos', [atual.id]), 'Acesso bloqueado')}>Bloquear acesso</BotaoCerteza>}</div>
    );
  return (
    <form className="bloco" onSubmit={criar}><h3>Criar acesso ao sistema</h3>
      <Campo nome={`E-mail de ${p.name}`}><input type="email" required autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
      <small>O sistema cria uma senha provisória, e ela troca no primeiro acesso. Use um e-mail que ela abre, para recuperar a senha.</small>
      <button className="bt forte" disabled={ocupado}>{ocupado ? 'Criando' : 'Criar acesso'}</button></form>
  );
}
