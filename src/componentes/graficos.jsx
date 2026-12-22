import React from 'react';
import './graficos.css';

export function Colunas({ dados, texto }) {
  const max = Math.max(...dados.map((d) => d.valor), 1);
  return (
    <div className="colunas">
      {dados.map((d, i) => (
        <div key={i} className={i === dados.length - 1 ? 'atual' : ''}>
          <span className="num">{texto(d.valor)}</span>
          <i style={{ height: `${Math.max(2, (d.valor / max) * 100)}px` }} />
          <small>{d.nome}</small>
        </div>
      ))}
    </div>
  );
}

export function Barras({ dados }) {
  const max = Math.max(...dados.map((d) => d.valor), 1);
  return (
    <div className="barras">
      {dados.map((d) => (
        <div key={d.nome}>
          <span>{d.nome}</span><b className="num">{d.texto}</b>
          <i><u style={{ width: `${(d.valor / max) * 100}%` }} /></i>
        </div>
      ))}
    </div>
  );
}
