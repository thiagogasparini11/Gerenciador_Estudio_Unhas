// Colunas com o valor de cada período. Listradas quando ainda é previsão.
import React from 'react';
import { reais } from '../../base/dinheiro.js';

export default function Faturamento({ dados, previsto }) {
  const max = Math.max(...dados.map((d) => d.valor), 1);
  // Com cinco dígitos, os centavos não cabem no celular
  const texto = (v) => (max >= 10000 ? reais(Math.round(v)).replace(/,00$/, '') : reais(v));
  return (
    <div className={`fat ${previsto ? 'previsto' : ''}`}>
      {dados.map((d) => (
        <div key={d.nome}>
          <b className="num">{texto(d.valor)}</b>
          <div className="torre"><i style={{ height: `${(d.valor / max) * 100}%` }} /></div>
          <small className={d.atual ? 'atual' : ''}>{d.nome}</small>
        </div>
      ))}
    </div>
  );
}
