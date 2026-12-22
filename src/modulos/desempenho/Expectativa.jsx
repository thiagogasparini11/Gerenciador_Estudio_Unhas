// O que já está marcado para os próximos dias
import React from 'react';
import { reais } from '../../base/dinheiro.js';
import { expectativaDe } from './calculos.js';
import Faturamento from './Faturamento.jsx';

// comLiquido só para quem paga os 50%. Na Yasmine a taxa depende de como a cliente vai pagar.
export default function Expectativa({ prof, lista, valores, comLiquido }) {
  const e = expectativaDe(prof, lista);
  return (
    <section className="expect">
      <div><h2>Próximas semanas</h2><small>Conta só o que já está marcado. Muda a cada novo agendamento.</small></div>
      <div className="cartoes">
        {e.cartoes.map((c) => (
          <div key={c.nome}>
            <span><b>{c.nome}</b><small className="num">{c.detalhe}</small></span>
            <span className="dir"><b className="num">{c.qtd} {c.qtd === 1 ? 'atendimento' : 'atendimentos'}</b>
              {valores && c.qtd > 0 && <small className="num">{comLiquido ? <strong>{reais(c.liquido)} para você</strong> : reais(c.bruto)}</small>}</span>
          </div>
        ))}
      </div>
      {valores && e.total > 0 && <><h3>{comLiquido ? 'Seus ganhos esperados por semana' : 'Faturamento esperado por semana'}</h3><Faturamento dados={e.semanas.map((s) => ({ ...s, valor: comLiquido ? s.liquido : s.bruto }))} previsto /><small>A primeira é esta semana e soma o que já foi concluído com o que ainda falta.</small></>}
    </section>
  );
}
