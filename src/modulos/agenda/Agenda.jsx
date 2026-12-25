// Cabeçalho da agenda (quem, quando, que visão) e troca entre Dia, Semana e Lista
import React, { useState } from 'react';
import { Ban, ChevronLeft, ChevronRight, History, Search, Users2 } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataCurta, dataDe, diaSemana, diasDaSemana, hojeISO, semanaDe, somarDias } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { faltaContato } from '../../regras/historico.js';
import { Avatar, Seg } from '../../componentes/index.jsx';
import Detalhe from './Detalhe.jsx';
import Bloqueio from './Bloqueio.jsx';
import Historico from './Historico.jsx';
import Busca from './Busca.jsx';
import Dia from './Dia.jsx';
import Semana from './Semana.jsx';
import Lista from './Lista.jsx';
import './agenda.css';

const VISOES = { dia: Dia, semana: Semana, lista: Lista };
const CHAVE = 'inspirese_visao';
const visaoSalva = () => { try { return VISOES[localStorage.getItem(CHAVE)] ? localStorage.getItem(CHAVE) : 'dia'; } catch { return 'dia'; } };

export default function Agenda({ data, setData, abrirNovo, mostrarTodas }) {
  const d = useDados();
  const { profissionais, atendimentos, bloqueios, usuario } = d;
  const [filtro, setFiltro] = useState(pode.atende(usuario) && !mostrarTodas ? usuario.id : 'todas');
  const [visao, setVisao] = useState(mostrarTodas ? 'dia' : visaoSalva);
  const [aberto, setAberto] = useState(null);
  const [bloqueio, setBloqueio] = useState(null);
  const [historico, setHistorico] = useState(false);
  const [busca, setBusca] = useState(false);
  const [toque, setToque] = useState(null);
  const hoje = hojeISO();

  const trocarVisao = (v) => { setVisao(v); try { localStorage.setItem(CHAVE, v); } catch { /* sem armazenamento */ } };

  const escolhida = profissionais.find((p) => p.id === filtro);
  const colunas = escolhida ? [escolhida] : profissionais;
  const semana = semanaDe(data);
  const semContato = pode.verHistorico(usuario) ? faltaContato(d.colecao('history')).length : 0;
  const Visao = VISOES[visao];

  const arrasto = {
    onTouchStart: (e) => setToque(e.touches[0].clientX),
    onTouchEnd: (e) => {
      const dist = e.changedTouches[0].clientX - toque;
      if (Math.abs(dist) > 60) setData(somarDias(data, dist > 0 ? -7 : 7));
    }
  };

  return (
    <div className="agenda">
      {escolhida ? (
        <div className="escolhida">
          <Avatar p={escolhida} t={38} />
          <h2>{escolhida.name}</h2>
          <button className="bt curto" onClick={() => setFiltro('todas')}><Users2 size={18} />Ver todas</button>
        </div>
      ) : visao !== 'dia' && ( // no Dia, os nomes já estão em cima das colunas
        <div className="trocar-prof">
          {profissionais.map((p) => <button key={p.id} title={`Ver só ${p.name}`} onClick={() => setFiltro(p.id)}><Avatar p={p} t={28} /><span>{p.name}</span></button>)}
        </div>
      )}

      <div className="mes">
        <button className="icone" aria-label="Semana anterior" onClick={() => setData(somarDias(data, -7))}><ChevronLeft /></button>
        <h2>{visao === 'dia' ? dataDe(data).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : `${dataCurta(semana.inicio)} a ${dataCurta(semana.fim)}`}</h2>
        <button className="icone" aria-label="Próxima semana" onClick={() => setData(somarDias(data, 7))}><ChevronRight /></button>
        <i />
        <button className="icone" aria-label="Pesquisar cliente" title="Pesquisar cliente" onClick={() => setBusca(true)}><Search size={21} /></button>
        <button className="icone" aria-label="Bloquear horário" title="Bloquear horário" onClick={() => setBloqueio({ data, profId: escolhida?.id })}><Ban size={21} /></button>
        {pode.verHistorico(usuario) && (
          <button className="icone" aria-label={`Histórico da agenda, ${semContato} cancelamentos sem contato`} title="Histórico da agenda" onClick={() => setHistorico(true)}>
            <History size={21} />{semContato > 0 && <span className="bolha">{semContato}</span>}
          </button>
        )}
      </div>
      <div className="visoes">
        <Seg valor={visao} aoMudar={trocarVisao} opcoes={[['dia', 'Dia'], ['semana', 'Semana'], ['lista', 'Lista']]} />
        <button className="ir-hoje" disabled={data === hoje} onClick={() => setData(hoje)}>Hoje</button>
      </div>
      {visao === 'dia' && (
        <div className="semana" {...arrasto}>
          {diasDaSemana(data).map((iso) => (
            <button key={iso} aria-pressed={iso === data} className={iso === hoje ? 'hoje' : ''} onClick={() => setData(iso)} aria-label={`${diaSemana(iso)} ${iso.slice(8)}`}>
              <small>{diaSemana(iso, 'short')}</small><b>{Number(iso.slice(8))}</b>
            </button>
          ))}
        </div>
      )}

      <Visao data={data} colunas={colunas} atendimentos={atendimentos} bloqueios={bloqueios} abrirNovo={abrirNovo}
        abrir={setAberto} abrirBloqueio={setBloqueio} escolher={setFiltro} verDia={(iso) => { setData(iso); setVisao('dia'); }} />

      {aberto && <Detalhe id={aberto} aoFechar={() => setAberto(null)} />}
      {bloqueio && <Bloqueio inicial={bloqueio} aoFechar={() => setBloqueio(null)} />}
      {busca && <Busca aoFechar={() => setBusca(false)} agendar={(c) => { setBusca(false); abrirNovo({ data: data < hoje ? hoje : data, cliente: c }); }}
        verDia={(iso) => { setBusca(false); setData(iso); setVisao('dia'); setFiltro('todas'); }} />}
      {historico && <Historico aoFechar={() => setHistorico(false)} />}
    </div>
  );
}
