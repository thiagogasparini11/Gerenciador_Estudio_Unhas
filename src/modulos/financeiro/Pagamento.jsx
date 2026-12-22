// O que a profissional vê: informar que pagou e acompanhar a conferência
import React, { useState } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataCurta, isoDe } from '../../base/datas.js';
import { reais } from '../../base/dinheiro.js';
import { desfazerAviso, esperando, idPagamento, informar, situacaoPagamento } from '../../regras/pagamentos.js';
import { BotaoCerteza } from '../../componentes/index.jsx';
import './pagamento.css';

export const dia = (at) => dataCurta(isoDe(new Date(at)));

export default function Pagamento({ prof, periodo }) {
  const { atendimentos, colecao, usuario, gravar } = useDados();
  const [ocupado, setOcupado] = useState(false);
  const s = situacaoPagamento(prof, periodo, atendimentos, colecao('payments'));
  if (!s.reg && !s.f.repasse) return null;
  const salvar = async (dados, ok) => {
    setOcupado(true);
    await gravar((b) => b.salvar('payments', idPagamento(prof, periodo), dados), ok);
    setOcupado(false);
  };
  return (
    <section className={`pagto ${s.estado}`} aria-label="Pagamento da semana">
      {s.estado === 'conferido' && <div className="linha"><CheckCheck size={30} /><span className="cresce"><b>{reais(s.reg.valor)} pago e conferido</b><br /><small>{s.reg.confirmedBy} conferiu em {dia(s.reg.confirmedAt)}</small></span></div>}
      {s.estado === 'informado' && <div className="linha"><Check size={30} /><span className="cresce"><b>{reais(esperando(s.reg))} pago</b><br /><small>Informado em {dia(s.reg.paidAt)}. Falta o estúdio conferir.{s.reg.jaConferido > 0 && ` Os outros ${reais(s.reg.jaConferido)} já foram conferidos.`}</small></span></div>}
      {s.estado === 'aberto' && <div className="linha"><span className="cresce"><b>Pagamento da semana</b><br /><small>Quando pagar os {reais(s.falta)}, avise aqui.</small></span></div>}
      {s.estado !== 'aberto' && s.falta > 0 && <p>Você concluiu mais atendimentos depois. <b>Faltam {reais(s.falta)}.</b></p>}
      {s.aMais > 0 && <p>Você pagou {reais(s.aMais)} a mais nesta semana. Fale com o estúdio.</p>}
      {s.falta > 0 && <button className="bt forte largo" disabled={ocupado} onClick={() => salvar(informar(s, usuario), 'Pagamento informado. Agora o estúdio confere')}>Já paguei {reais(s.falta)}</button>}
      {s.estado === 'informado' && !s.falta && <BotaoCerteza aoConfirmar={() => salvar(desfazerAviso(s.reg), 'Aviso de pagamento desfeito')}>Marquei por engano</BotaoCerteza>}
    </section>
  );
}
