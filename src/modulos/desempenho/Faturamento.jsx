// Colunas com o valor de cada período. Listradas quando ainda é previsão.
import React from 'react';
import { reais } from '../../base/dinheiro.js';

export default function Faturamento({ dados, previsto }) {
  const max = Math.max(...dados.map((d) => d.valor), 1);
  return (
    <div className={`fat ${previsto ? 'previsto' : ''}`}>
      {dados.map((d) => (
        <div key={d.nome}>
          <b className="num">{reais(d.valor)}</b>
          <div className="torre"><i style={{ height: `${(d.valor / max) * 100}%` }} /></div>
          <small className={d.atual ? 'atual' : ''}>{d.nome}</small>
        </div>
      ))}
    </div>
  );
}
