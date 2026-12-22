// No sininho da profissional: semana que ainda falta acertar
import React from 'react';
import { ChevronRight, Wallet } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataCurta } from '../../base/datas.js';
import { reais } from '../../base/dinheiro.js';
import { pagaRepasse, semanasDevendo } from '../../regras/pagamentos.js';

export default function LembretePagamento({ aoAbrir }) {
  const { usuario, atendimentos, colecao } = useDados();
  if (!pagaRepasse(usuario)) return null;
  return semanasDevendo(usuario, atendimentos, colecao('payments')).map((s) => (
    <button key={s.periodo.inicio} className="nota alerta linha" style={{ textAlign: 'left' }} onClick={aoAbrir}>
      <Wallet size={22} /><span className="cresce"><b>Falta pagar {reais(s.falta)} ao estúdio</b><br />Semana de {dataCurta(s.periodo.inicio)} a {dataCurta(s.periodo.fim)}. Já pagou? Avise no desempenho.</span><ChevronRight size={20} />
    </button>
  ));
}
