import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, periodoDe } from '../../base/datas.js';
import { centavos, reais } from '../../base/dinheiro.js';
import { fechamentoDe } from '../../regras/index.js';
import { pagaRepasse, situacaoPagamento } from '../../regras/pagamentos.js';
import { Navegador } from '../../componentes/index.jsx';
import Fechamento from './Fechamento.jsx';
import Repasses from './Repasses.jsx';

export default function Financeiro() {
  const { profissionais, atendimentos, colecao } = useDados();
  const [desloc, setDesloc] = useState(0);
  const p = periodoDe('semana', desloc);
  const todos = profissionais.map((x) => fechamentoDe(x, atendimentos, p));
  const soma = (k) => centavos(todos.reduce((s, f) => s + f[k], 0));
  const recebido = profissionais.filter(pagaRepasse).reduce((s, x) => s + situacaoPagamento(x, p, atendimentos, colecao('payments')).recebido, 0);
  return (
    <div className="pagina">
      <Navegador titulo={p.nome} detalhe={`${dataBR(p.inicio)} a ${dataBR(p.fim)}`} aoMover={(n) => setDesloc(desloc + n)} />
      <div className="numero"><small>Faturamento do estúdio</small><b className="num">{reais(soma('bruto'))}</b><span>{soma('qtd')} atendimentos concluídos</span></div>
      <section>
        <div className="total"><h2>Pagamentos da equipe</h2><b className="num">{reais(soma('repasse'))}</b></div>
        <small>{reais(recebido)} já conferido</small>
        <Repasses periodo={p} />
      </section>
      {profissionais.filter((x) => x.commissionType === 'c6').map((x) => <Fechamento key={x.id} prof={x} periodo={p} />)}
    </div>
  );
}
