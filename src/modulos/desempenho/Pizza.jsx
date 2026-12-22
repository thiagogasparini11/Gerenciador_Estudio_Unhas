import React, { useState } from 'react';
import { reais } from '../../base/dinheiro.js';

const CORES = ['#B4485F', '#C98518', '#00917F', '#7A5BB0', '#DB6470'];
const R = 40, VOLTA = 2 * Math.PI * R;

// Tocar numa fatia ou num nome mostra os números dela no centro
export default function Pizza({ dados, valores }) {
  const [sel, setSel] = useState(null);
  const total = dados.reduce((s, d) => s + d.qtd, 0);
  let antes = 0;
  const fatias = dados.map((d, i) => {
    const f = { ...d, cor: d.outros || i >= CORES.length ? '#B9AEAD' : CORES[i], ini: antes / total, parte: d.qtd / total };
    antes += d.qtd;
    return f;
  });
  const s = fatias.find((f) => f.nome === sel);
  const tocar = (n) => setSel(sel === n ? null : n);
  const vao = fatias.length > 1 ? 1.6 : 0;
  return (
    <div className="pizza">
      <div className="roda">
        <svg viewBox="0 0 100 100" role="img" aria-label="Serviços mais feitos">
          {fatias.map((f) => (
            <circle key={f.nome} cx="50" cy="50" r={R} fill="none" stroke={f.cor} strokeWidth="18" opacity={s && s !== f ? 0.3 : 1}
              strokeDasharray={`${Math.max(0.5, f.parte * VOLTA - vao)} ${VOLTA}`} transform={`rotate(${f.ini * 360 - 90} 50 50)`} onClick={() => tocar(f.nome)} />
          ))}
        </svg>
        <div><b className="num">{s ? `${Math.round(s.parte * 100)}%` : total}</b><small>{s ? `${s.qtd} de ${total}` : total === 1 ? 'serviço' : 'serviços'}</small></div>
      </div>
      <div className="nomes">
        {fatias.map((f) => (
          <button key={f.nome} aria-pressed={sel === f.nome} onClick={() => tocar(f.nome)}>
            <i style={{ background: f.cor }} /><span>{f.nome}{valores && <small className="num">{reais(f.total)}</small>}</span><b className="num">{f.qtd}x</b>
          </button>
        ))}
      </div>
    </div>
  );
}
