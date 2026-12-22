// Aviso que aparece no sininho quando a compra está chegando
import React from 'react';
import { ChevronRight, Package } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataCurta, hojeISO } from '../../base/datas.js';
import { resumoCompra } from '../../regras/estoque.js';

export default function LembreteCompra({ aoAbrir }) {
  const c = resumoCompra(useDados().colecao);
  if (!c.lembrar) return null;
  const h = hojeISO();
  return (
    <button className="nota alerta linha" style={{ textAlign: 'left' }} onClick={aoAbrir}>
      <Package size={22} />
      <span className="cresce"><b>{c.data < h ? `Compra atrasada, era ${dataCurta(c.data)}` : c.data === h ? 'Hoje é dia de compra' : `Compra do estúdio em ${dataCurta(c.data)}`}</b><br />
        {c.total} {c.total === 1 ? 'item na lista' : 'itens na lista'}. Falta alguma coisa?</span>
      <ChevronRight size={20} />
    </button>
  );
}
