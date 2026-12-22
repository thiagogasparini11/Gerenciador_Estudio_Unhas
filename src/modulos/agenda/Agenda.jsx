import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Ban, ChevronLeft, ChevronRight, ChevronRight as Seta, Check, Users2 } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { HORA_FIM, HORA_INICIO } from '../../base/config.js';
import { dataDe, deMin, diaSemana, diasDaSemana, hojeISO, paraMin, somarDias } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { STATUS, statusDe } from '../../regras/index.js';
import { Avatar } from '../../componentes/index.jsx';
import Detalhe from './Detalhe.jsx';
import Bloqueio from './Bloqueio.jsx';
import { emFaixas } from './faixas.js';
import './agenda.css';

const ALT = 34; // altura de cada meia hora
const y = (min) => ((min - HORA_INICIO * 60) / 30) * ALT;
const HORAS = Array.from({ length: HORA_FIM - HORA_INICIO + 1 }, (_, i) => HORA_INICIO + i);

export default function Agenda({ data, setData, abrirNovo, abrirAvisos }) {
  const { profissionais, atendimentos, bloqueios, usuario } = useDados();
  const [filtro, setFiltro] = useState(pode.atende(usuario) ? usuario.id : 'todas');
  const [aberto, setAberto] = useState(null);
  const [bloqueio, setBloqueio] = useState(null);
  const grade = useRef();
  const toque = useRef(null);
  const hoje = hojeISO();

  const doDia = useMemo(() => atendimentos.filter((a) => a.date === data), [atendimentos, data]);
  const blDia = useMemo(() => bloqueios.filter((b) => b.date === data), [bloqueios, data]);
  const colunas = profissionais.filter((p) => filtro === 'todas' || p.id === filtro);
  const meus = atendimentos.filter((a) => a.date === hoje && a.professionalId === usuario.id && a.status !== 'completed').sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Abre a grade já no primeiro horário do dia
  useEffect(() => {
    const vis = doDia.filter((a) => filtro === 'todas' || a.professionalId === filtro);
    const min = Math.min(9 * 60, ...vis.map((a) => paraMin(a.startTime)));
    grade.current.scrollTop = y(min) - 12;
  }, [data, filtro]);

  const arrasto = {
    onTouchStart: (e) => { toque.current = e.touches[0].clientX; },
    onTouchEnd: (e) => {
      const d = e.changedTouches[0].clientX - toque.current;
      if (Math.abs(d) > 60) setData(somarDias(data, d > 0 ? -7 : 7));
    }
  };
  const tocarVazio = (e, p) => {
    if (e.target !== e.currentTarget) return;
    if (!pode.agendarParaTodas(usuario) && p.id !== usuario.id) return;
    const min = Math.floor((e.nativeEvent.offsetY / ALT)) * 30 + HORA_INICIO * 60;
    abrirNovo({ profId: p.id, inicio: deMin(min) });
  };
  const agora = new Date().getHours() * 60 + new Date().getMinutes();

  return (
    <div className="agenda">
      <div className="stories">
        <button aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>
          <span className="anel"><span className="avatar todas"><Users2 size={24} /></span></span>Todas
        </button>
        {profissionais.map((p) => (
          <button key={p.id} aria-pressed={filtro === p.id} onClick={() => setFiltro(p.id)}>
            <span className="anel"><Avatar p={p} t={54} /></span>{p.name}
          </button>
        ))}
      </div>

      {meus.length > 0 && data === hoje && (
        <button className="lembrete" onClick={abrirAvisos}>
          <span>Hoje você ainda tem <b>{meus.length} {meus.length === 1 ? 'atendimento' : 'atendimentos'}</b>. Próximo às {meus[0].startTime}</span><Seta size={18} />
        </button>
      )}

      <div className="mes">
        <h2>{dataDe(data).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
        {data !== hoje && <button className="bt curto" onClick={() => setData(hoje)}>Hoje</button>}
        <button className="icone" aria-label="Bloquear horário" title="Bloquear horário" onClick={() => setBloqueio({ data })}><Ban size={21} /></button>
        <button className="icone" aria-label="Semana anterior" onClick={() => setData(somarDias(data, -7))}><ChevronLeft /></button>
        <button className="icone" aria-label="Próxima semana" onClick={() => setData(somarDias(data, 7))}><ChevronRight /></button>
      </div>
      <div className="semana" {...arrasto}>
        {diasDaSemana(data).map((iso) => (
          <button key={iso} aria-pressed={iso === data} className={iso === hoje ? 'hoje' : ''} onClick={() => setData(iso)} aria-label={`${diaSemana(iso)} ${iso.slice(8)}`}>
            <small>{diaSemana(iso, 'short')}</small><b>{Number(iso.slice(8))}</b>
          </button>
        ))}
      </div>

      <div className="grade" ref={grade}>
        <div className={`folha ${colunas.length > 1 ? 'varias' : ''}`}>
          <div className="horas" style={{ height: y(HORA_FIM * 60 + 60) }}>
            {HORAS.map((h) => <span key={h} style={{ top: y(h * 60) }}>{h}h</span>)}
          </div>
          {colunas.map((p) => (
            <div className="coluna" key={p.id}>
              {colunas.length > 1 && <div className="nome">{p.name}</div>}
              <div className="pista" style={{ height: y(HORA_FIM * 60 + 60), backgroundSize: `100% ${ALT * 2}px` }} onClick={(e) => tocarVazio(e, p)}>
                {blDia.filter((b) => b.professionalId === p.id).map((b) => (
                  <button key={b.id} className="cartao bloqueado" style={{ top: y(paraMin(b.startTime)), height: Math.max(22, y(paraMin(b.endTime)) - y(paraMin(b.startTime)) - 2), left: 2, right: 2 }} onClick={() => setBloqueio(b)}>
                    {b.reason}
                  </button>
                ))}
                {emFaixas(doDia.filter((a) => a.professionalId === p.id)).map(({ a, i, n }) => (
                  <button key={a.id} className={`cartao ${statusDe(a)}`} onClick={() => setAberto(a.id)}
                    aria-label={`${a.startTime}, ${a.clientName}, ${a.serviceName}, ${STATUS[statusDe(a)]}`}
                    style={{ top: y(paraMin(a.startTime)), height: Math.max(30, (Number(a.duration || 60) / 30) * ALT - 2), left: `calc(${(i / n) * 100}% + 2px)`, width: `calc(${100 / n}% - 4px)` }}>
                    <b>{a.clientName}</b>
                    <span className="num">{a.startTime} às {a.endTime}</span>
                    <span>{a.serviceName}</span>
                    <em>{a.status === 'completed' && <Check size={14} />}{(a.pairId || a.isDoublePair) && <Users2 size={14} />}</em>
                  </button>
                ))}
                {data === hoje && agora >= HORA_INICIO * 60 && agora < HORA_FIM * 60 + 60 && <i className="agora" style={{ top: y(agora) }} />}
              </div>
            </div>
          ))}
        </div>
      </div>
      {aberto && <Detalhe id={aberto} aoFechar={() => setAberto(null)} />}
      {bloqueio && <Bloqueio inicial={bloqueio} aoFechar={() => setBloqueio(null)} />}
    </div>
  );
}
