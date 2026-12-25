// Visão em lista: a semana inteira, um atendimento por linha
import React, { useEffect, useRef } from 'react';
import { dataCurta, diaSemana, hojeISO } from '../../base/datas.js';
import { fimDe, STATUS, statusDe } from '../../regras/index.js';
import { semanaDaEquipe } from './semanaDaEquipe.js';

export default function Lista({ data, colunas, atendimentos, bloqueios, abrir }) {
  const hoje = hojeISO();
  const alvo = useRef();
  const caixa = useRef();
  const dias = semanaDaEquipe(data, colunas, atendimentos, bloqueios).map((d) => ({ ...d, itens: d.itens.filter((x) => x.clientName) })).filter((d) => d.itens.length);
  const primeiro = dias.find((d) => d.iso >= data)?.iso;
  useEffect(() => { if (alvo.current) caixa.current.scrollTop = alvo.current.offsetTop - caixa.current.offsetTop; }, [data]);
  return (
    <div className="grade listagem" ref={caixa}>
      {!dias.length && <p className="vazio">Nenhum atendimento nesta semana.</p>}
      {dias.map(({ iso, itens }) => (
        <section key={iso} ref={iso === primeiro ? alvo : null}>
          <h3 className={iso === hoje ? 'hoje' : ''}><b>{diaSemana(iso)}</b><span className="num">{iso === hoje && 'Hoje, '}{dataCurta(iso)}</span></h3>
          <div className="faixas">
            {itens.map((a) => (
              <button key={a.id} className={`linha ${statusDe(a)}`} onClick={() => abrir(a.id)}>
                <span className="num hora"><b>{a.startTime}</b><small>{fimDe(a.startTime, a.duration)}</small></span>
                <span className="cresce"><b>{a.clientName}</b><small>{a.serviceName}</small>{colunas.length > 1 && <strong>{a.professionalName}</strong>}</span>
                <span className="selo">{STATUS[statusDe(a)]}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
