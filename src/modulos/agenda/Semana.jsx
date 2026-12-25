// Visão da semana: um dia por linha. Os horários do dia correm para o lado.
import React, { useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { diaSemana, hojeISO } from '../../base/datas.js';
import { fimDe, STATUS, statusDe } from '../../regras/index.js';
import { Avatar } from '../../componentes/index.jsx';
import { semanaDaEquipe } from './semanaDaEquipe.js';

export default function Semana({ data, colunas, atendimentos, bloqueios, abrirNovo, abrir, abrirBloqueio, verDia }) {
  const hoje = hojeISO();
  const caixa = useRef();
  const alvo = useRef();
  // Abre já no dia escolhido
  useEffect(() => { caixa.current.scrollTop = alvo.current.offsetTop - caixa.current.offsetTop; }, [data]);
  const varias = colunas.length > 1;
  const quem = (id) => colunas.find((p) => p.id === id);
  return (
    <div className="grade dias" ref={caixa}>
      {semanaDaEquipe(data, colunas, atendimentos, bloqueios).map(({ iso, itens, qtd }) => (
        <section key={iso} ref={iso === data ? alvo : null} className={iso === hoje ? 'hoje' : ''}>
          <button className="rotulo" onClick={() => verDia(iso)} aria-label={`Ver ${diaSemana(iso)}, dia ${Number(iso.slice(8))}, ${qtd} atendimentos`}>
            <small>{diaSemana(iso, 'short')}</small><b>{Number(iso.slice(8))}</b><small className="num">{qtd || ''}</small>
          </button>
          <div className="trilho">
            {itens.map((x) => (x.reason !== undefined && !x.clientName ? (
              <button key={x.id} className="ficha bloqueado" onClick={() => abrirBloqueio(x)}>
                <span className="num">{x.diaInteiro ? 'Dia todo' : `${x.startTime} às ${x.endTime}`}</span><b>{x.reason}</b>{varias && <span>{quem(x.professionalId).name}</span>}
              </button>
            ) : (
              <button key={x.id} className={`ficha ${statusDe(x)}`} onClick={() => abrir(x.id)} aria-label={`${x.startTime}, ${x.clientName}, ${x.serviceName}, ${quem(x.professionalId).name}, ${STATUS[statusDe(x)]}`}>
                <span className="num">{x.startTime} às {fimDe(x.startTime, x.duration)}</span><b>{x.clientName}</b><span>{x.serviceName}</span>
                {varias && <Avatar p={quem(x.professionalId)} t={24} />}
              </button>
            )))}
            <button className="ficha nova" aria-label={`Novo atendimento em ${diaSemana(iso)}`} onClick={() => abrirNovo({ data: iso, ...(varias ? {} : { profId: colunas[0].id }) })}><Plus size={20} />{!itens.length && 'Livre'}</button>
          </div>
        </section>
      ))}
    </div>
  );
}
