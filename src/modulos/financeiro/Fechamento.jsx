// Fechamento de uma pessoa. A regra dela decide o que aparece.
import React from 'react';
import { useDados } from '../../base/Dados.jsx';
import { reais } from '../../base/dinheiro.js';
import { fechamentoDe } from '../../regras/index.js';
import { taxaTexto } from '../../regras/yasmine.js';
import './financeiro.css';

export default function Fechamento({ prof, periodo }) {
  const { atendimentos } = useDados();
  const f = fechamentoDe(prof, atendimentos, periodo);
  if (!f.linhas.length)
    return (
      <div className="fech">
        <small>Você ganhou</small><b className="num grande">{reais(f.liquido)}</b>
        <div><span>Total dos seus atendimentos</span><b className="num">{reais(f.bruto)}</b></div>
        <div><span>A pagar ao estúdio (50%)</span><b className="num">{reais(f.repasse)}</b></div>
      </div>
    );
  return (
    <div className="fech">
      <small>{prof.name}, valor líquido</small><b className="num grande">{reais(f.liquido)}</b>
      <div><span>Total bruto</span><b className="num">{reais(f.bruto)}</b></div>
      <div><span>Taxas da maquininha</span><b className="num">- {reais(f.taxas)}</b></div>
      <table>
        <thead><tr><th>Forma</th><th>Bruto</th><th>Taxa</th><th>Líquido</th></tr></thead>
        <tbody>
          {f.linhas.map((l) => (
            <tr key={l.id}><td><b>{l.nome}</b> {l.qtd}x<br /><small>{l.taxa ? taxaTexto(l.taxa) : l.destino}</small></td>
              <td className="num">{reais(l.bruto)}</td><td className="num">{l.desconto ? reais(l.desconto) : '0'}</td><td className="num"><b>{reais(l.liquido)}</b></td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
