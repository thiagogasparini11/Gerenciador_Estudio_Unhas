import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, periodoDe } from '../../base/datas.js';
import { centavos, reais } from '../../base/dinheiro.js';
import { fechamentoDe } from '../../regras/index.js';
import { pagaRepasse, situacaoPagamento } from '../../regras/pagamentos.js';
import { Users, Wallet } from 'lucide-react';
import { Caixa, Navegador } from '../../componentes/index.jsx';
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
    <div className="pagina com-caixas">
      <Navegador titulo={p.nome} detalhe={`${dataBR(p.inicio)} a ${dataBR(p.fim)}`} aoMover={(n) => setDesloc(desloc + n)} />
      <div className="numero"><small>Faturamento do estúdio</small><b className="num">{reais(soma('bruto'))}</b><span>{soma('qtd')} atendimentos concluídos</span></div>
      <Caixa titulo="Pagamentos da equipe" detalhe="Metade do que cada uma fez na semana" Icone={Users}>
        <div className="fin-dupla">
          <div className="pending"><small>Falta conferir</small><b className="num">{reais(Math.max(0, centavos(soma('repasse') - recebido)))}</b></div>
          <div className="confirmed"><small>Já conferido</small><b className="num">{reais(recebido)}</b></div>
        </div>
        <Repasses periodo={p} />
      </Caixa>
      {profissionais.filter((x) => x.commissionType === 'c6').map((x) => <Caixa key={x.id} titulo={x.name} detalhe="Valor depois das taxas da maquininha" Icone={Wallet}><Fechamento prof={x} periodo={p} /></Caixa>)}
    </div>
  );
}
