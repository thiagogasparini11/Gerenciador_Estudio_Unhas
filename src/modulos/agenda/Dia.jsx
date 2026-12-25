// Visão do dia: uma coluna por profissional, com a linha da hora atual
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Users2 } from 'lucide-react';
import { HORA_FIM, HORA_INICIO } from '../../base/config.js';
import { deMin, hojeISO, paraMin } from '../../base/datas.js';
import { fimDe, STATUS, statusDe } from '../../regras/index.js';
import { Avatar } from '../../componentes/index.jsx';
import { emFaixas } from './faixas.js';

const ALT = 28; // altura de cada meia hora
const minutoAtual = () => new Date().getHours() * 60 + new Date().getMinutes();

export default function Dia({ data, colunas, atendimentos, bloqueios, abrirNovo, abrir, abrirBloqueio, escolher }) {
  const grade = useRef();
  const [agora, setAgora] = useState(minutoAtual);
  const eHoje = data === hojeISO();
  const ids = colunas.map((p) => p.id).join();
  const varias = colunas.length > 1;

  useEffect(() => {
    const t = setInterval(() => setAgora(minutoAtual()), 30000);
    return () => clearInterval(t);
  }, []);

  const { doDia, blDia } = useMemo(() => {
    const dela = (x) => x.date === data && ids.split(',').includes(x.professionalId);
    return { doDia: atendimentos.filter(dela), blDia: bloqueios.filter(dela) };
  }, [atendimentos, bloqueios, data, ids]);

  // Mostra das 6h às 19h. Se houver algo marcado fora disso, a grade cresce só naquele dia.
  const parciais = blDia.filter((b) => !b.diaInteiro); // o dia todo ocupa a grade, sem esticar
  const comecos = [...doDia, ...parciais].map((x) => paraMin(x.startTime));
  const fins = [...doDia.map((a) => paraMin(a.startTime) + Number(a.duration || 60)), ...parciais.map((b) => paraMin(b.endTime))];
  const de = Math.min(HORA_INICIO, ...comecos.map((m) => Math.floor(m / 60)));
  const ate = Math.max(HORA_FIM + 1, ...fins.map((m) => Math.ceil(m / 60)));
  const y = (min) => ((min - de * 60) / 30) * ALT;
  const altura = y(ate * 60);

  // Hoje abre perto da hora atual. Nos outros dias, no primeiro atendimento.
  useEffect(() => {
    const alvo = eHoje ? minutoAtual() - 60 : Math.min(9 * 60, ...comecos);
    grade.current.scrollTop = Math.max(0, y(alvo) - 12);
  }, [data, ids]);

  const tocarVazio = (e, p) => {
    if (e.target !== e.currentTarget) return;
    abrirNovo({ profId: p.id, inicio: deMin(Math.floor(e.nativeEvent.offsetY / ALT) * 30 + de * 60) });
  };

  return (
    <div className="grade" ref={grade}>
      <div className={`folha ${varias ? 'varias' : ''}`} style={varias ? { minWidth: 38 + colunas.length * 112 } : undefined}>
        <div className="horas" style={{ height: altura }}>
          {Array.from({ length: ate - de }, (_, i) => de + i).map((h) => <span key={h} style={{ top: y(h * 60) }}>{h}h</span>)}
        </div>
        {colunas.map((p) => (
          <div className="coluna" key={p.id}>
            {varias && <button className="nome" onClick={() => escolher(p.id)} title={`Ver só ${p.name}`}><Avatar p={p} t={28} /><span>{p.name}</span></button>}
            <div className="pista" style={{ height: altura, backgroundSize: `100% ${ALT * 2}px` }} onClick={(e) => tocarVazio(e, p)}>
              {blDia.filter((b) => b.professionalId === p.id).map((b) => (
                <button key={b.id} className={`cartao bloqueado ${b.diaInteiro ? 'inteiro' : ''}`} style={{ left: 2, right: 2, ...(b.diaInteiro ? { top: 0, height: altura } : { top: y(paraMin(b.startTime)), height: Math.max(22, y(paraMin(b.endTime)) - y(paraMin(b.startTime)) - 2) }) }} onClick={() => abrirBloqueio(b)}>
                  <b>{b.reason}</b>{b.diaInteiro && <span>Dia todo</span>}
                </button>
              ))}
              {emFaixas(doDia.filter((a) => a.professionalId === p.id)).map(({ a, i, n }) => (
                <button key={a.id} className={`cartao ${statusDe(a)}`} onClick={() => abrir(a.id)}
                  aria-label={`${a.startTime}, ${a.clientName}, ${a.serviceName}, ${STATUS[statusDe(a)]}`}
                  style={{ top: y(paraMin(a.startTime)), height: Math.max(26, (Number(a.duration || 60) / 30) * ALT - 2), left: `calc(${(i / n) * 100}% + 2px)`, width: `calc(${100 / n}% - 4px)` }}>
                  <b>{a.clientName}</b>
                  <span className="num">{a.startTime} às {fimDe(a.startTime, a.duration)}</span>
                  <span>{a.serviceName}</span>
                  <em>{a.status === 'completed' && <Check size={14} />}{(a.pairId || a.isDoublePair) && <Users2 size={14} />}</em>
                </button>
              ))}
              {eHoje && agora >= de * 60 && agora < ate * 60 && <i className="agora" style={{ top: y(agora) }} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
