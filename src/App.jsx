import React, { useState } from 'react';
import { Bell, Plus } from 'lucide-react';
import { useDados } from './base/Dados.jsx';
import { hojeISO } from './base/datas.js';
import { MODULOS } from './modulos/index.js';
import { Avatar, Janela, Logo } from './componentes/index.jsx';
import Login, { PrimeiroAcesso } from './modulos/login/Login.jsx';
import NovoAtendimento from './modulos/agenda/NovoAtendimento.jsx';
import Notificacoes from './modulos/notificacoes/Notificacoes.jsx';
import AvisoConcluir from './modulos/hoje/AvisoConcluir.jsx';
import { contarPendencias } from './modulos/notificacoes/contar.js';
import Conta from './modulos/equipe/Conta.jsx';

export default function App() {
  const d = useDados();
  return (
    <>
      {d.verificando ? <div className="tela login" aria-label="Abrindo"><div><Logo /></div></div>
        : !d.usuario ? <Login />
        : d.provisoria ? <PrimeiroAcesso />
        : <Sistema key={d.usuario.id} />}
      {d.mensagem && (
        <Janela titulo="Mensagem que abriria no WhatsApp" aoFechar={() => d.setMensagem(null)}>
          <div className="balao">{d.mensagem}</div>
          <button className="bt largo" onClick={() => d.setMensagem(null)}>Voltar</button>
        </Janela>
      )}
      {d.aviso && <div role="status" className={`aviso ${d.aviso.erro ? 'erro' : ''}`}>{d.aviso.texto}{d.aviso.desfazer && <button onClick={() => { d.aviso.desfazer(); d.fecharAviso(); }}>Desfazer</button>}</div>}
    </>
  );
}

function Sistema() {
  const d = useDados();
  const [aba, setAba] = useState('hoje');
  const [mostrarTodas, setMostrarTodas] = useState(false); // abriu a agenda a partir de uma cliente
  const [data, setData] = useState(hojeISO());
  const [novo, setNovo] = useState(null);
  const [janela, setJanela] = useState(null);
  const modulos = MODULOS.filter((m) => m.ve(d.usuario));
  const { Tela } = modulos.find((m) => m.id === aba) || modulos[0];
  // Troca de tela. Com um dia, abre a agenda naquele dia com todas as profissionais.
  const irPara = (id, dia) => { if (dia) setData(dia); setMostrarTodas(!!dia); setAba(id); };
  const meio = Math.floor(modulos.length / 2); // o + fica no centro
  const pendencias = contarPendencias(d);
  const abrirNovo = (inicial = {}) => setNovo({ data, ...inicial });

  const item = (m) => (
    <button key={m.id} aria-label={m.nome} className={m.alerta?.(d) ? 'com-ponto' : ''} title={m.nome} aria-current={aba === m.id ? 'page' : undefined} onClick={() => irPara(m.id)}>
      <m.Icone size={27} />
    </button>
  );
  return (
    <div className="app">
      {d.DEMO && <div className="demo">Demonstração com clientes e valores fictícios</div>}
      <header className="topo">
        <Logo />
        <button className="icone" aria-label={`Notificações, ${pendencias} pendentes`} onClick={() => setJanela('avisos')}>
          <Bell size={25} strokeWidth={1.8} />{pendencias > 0 && <span className="bolha">{pendencias}</span>}
        </button>
        <button className="icone" aria-label="Minha conta" onClick={() => setJanela('conta')}><Avatar p={d.usuario} t={32} /></button>
      </header>
      <main className="tela" key={aba}>
        <Tela data={data} setData={setData} abrirNovo={abrirNovo} mostrarTodas={mostrarTodas} irPara={irPara} />
      </main>
      {aba !== 'hoje' && <AvisoConcluir />}
      <nav className="barra">
        {modulos.slice(0, meio).map(item)}
        <button className="mais" aria-label="Novo atendimento" title="Novo atendimento" onClick={() => abrirNovo()}><Plus /></button>
        {modulos.slice(meio).map(item)}
      </nav>
      {novo && <NovoAtendimento inicial={novo} aoFechar={() => setNovo(null)} aoSalvar={(dia) => { setData(dia); setAba('agenda'); }} />}
      {janela === 'avisos' && <Notificacoes aoFechar={() => setJanela(null)} irPara={(id) => { irPara(id); setJanela(null); }} />}
      {janela === 'conta' && <Conta aoFechar={() => setJanela(null)} />}
    </div>
  );
}
