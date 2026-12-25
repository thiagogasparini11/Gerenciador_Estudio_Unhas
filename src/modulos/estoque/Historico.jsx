import React from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataCurta, diaSemana, hojeISO, isoDe } from '../../base/datas.js';
import { Avatar, Caixa } from '../../componentes/index.jsx';

const VERBO = { saida: 'retirou', entrada: 'adicionou', compra: 'comprou', contagem: 'contou' };
const hora = (at) => new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export function Movimentos({ lista, semNome }) {
  const { equipe } = useDados();
  return (
    <div className="lista">
      {lista.map((m) => (
        <div className="linha" key={m.id}><Avatar p={equipe.find((p) => p.id === m.userId) || { name: m.userName }} t={36} />
          <span className="cresce"><b>{m.userName}</b> {VERBO[m.type]} {m.qty}{!semNome && <> <b>{m.itemName}</b></>}</span>
          <small className="num">{semNome && `${dataCurta(isoDe(new Date(m.at)))} `}{hora(m.at)}</small></div>
      ))}
    </div>
  );
}

export default function Historico() {
  const lista = [...useDados().colecao('stockMoves')].sort((a, b) => b.at.localeCompare(a.at));
  if (!lista.length) return <p className="vazio">Quando alguém retirar ou adicionar um item, aparece aqui.</p>;
  const dia = (m) => isoDe(new Date(m.at));
  return [...new Set(lista.map(dia))].map((d) => (
    <Caixa key={d} titulo={d === hojeISO() ? 'Hoje' : `${diaSemana(d)}, ${dataCurta(d)}`}><Movimentos lista={lista.filter((m) => dia(m) === d)} /></Caixa>
  ));
}
