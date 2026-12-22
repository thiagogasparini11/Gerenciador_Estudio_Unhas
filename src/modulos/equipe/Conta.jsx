import React, { useState } from 'react';
import { ChevronRight, LogOut, Sparkles, Users } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { VERSAO } from '../../base/config.js';
import { pode } from '../../base/permissoes.js';
import { reduzirImagem } from '../../base/imagem.js';
import { funcaoDe } from '../../regras/equipe.js';
import { Avatar, Janela } from '../../componentes/index.jsx';
import Servicos from '../servicos/Servicos.jsx';
import FormPessoa from './FormPessoa.jsx';

export default function Conta({ aoFechar }) {
  const { usuario, equipe, conta, colecao, gravar, avisar, DEMO } = useDados();
  const [tela, setTela] = useState('');
  const [pessoa, setPessoa] = useState(null);
  const gestor = pode.gerirCadastros(usuario);

  if (tela === 'servicos') return <Servicos aoFechar={() => setTela('')} />;
  if (pessoa) return <FormPessoa p={pessoa} aoFechar={() => setPessoa(null)} />;
  if (tela === 'equipe')
    return (
      <Janela titulo="Equipe" aoFechar={() => setTela('')}>
        <div className="lista">
          {equipe.map((p) => (
            <button key={p.id} className="linha" style={{ width: '100%', textAlign: 'left' }} onClick={() => setPessoa(p)}>
              <Avatar p={p} /><span className="cresce"><b>{p.name}</b><br /><small>{colecao('acessos').some((a) => a.staffId === p.id) ? 'Com acesso' : 'Sem acesso'} · {p.phone || 'sem WhatsApp'}</small></span><ChevronRight size={20} />
            </button>
          ))}
        </div>
      </Janela>
    );
  const trocarLogo = async (e) => {
    const arq = e.target.files?.[0];
    if (!arq) return;
    try {
      const logoUrl = await reduzirImagem(arq, 480, 0.85);
      gravar((b) => b.salvar('settings', 'studio', { logoUrl }), 'Logo atualizada');
    } catch { avisar('Não consegui abrir essa imagem', true); }
  };
  const Item = ({ Icone, nome, onClick }) => <button className="linha" style={{ width: '100%', textAlign: 'left', minHeight: 52 }} onClick={onClick}><Icone size={22} /><span className="cresce">{nome}</span><ChevronRight size={20} /></button>;
  return (
    <Janela titulo="Minha conta" aoFechar={aoFechar}>
      <div className="linha"><Avatar p={usuario} t={64} /><div className="cresce"><h2>{usuario.name}</h2><small>{funcaoDe(usuario)}</small></div>
        <button className="bt curto" onClick={() => setPessoa(usuario)}>Editar</button></div>
      <div className="lista">
        {gestor && <Item Icone={Sparkles} nome="Serviços e preços" onClick={() => setTela('servicos')} />}
        {gestor && <Item Icone={Users} nome="Equipe e acessos" onClick={() => setTela('equipe')} />}
        {gestor && <label className="linha" style={{ minHeight: 52, cursor: 'pointer' }}><span className="cresce">Trocar logo do estúdio</span><input type="file" accept="image/*" hidden onChange={trocarLogo} /><ChevronRight size={20} /></label>}
        <Item Icone={LogOut} nome={DEMO ? 'Entrar como outra pessoa' : 'Sair'} onClick={conta.sair} />
      </div>
      <small>{VERSAO}</small>
    </Janela>
  );
}
