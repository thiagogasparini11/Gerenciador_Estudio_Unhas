// Quanto cada profissional tem que pagar na semana, e se já pagou
import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { reais } from '../../base/dinheiro.js';
import { conferir, esperando, idPagamento, informar, pagaRepasse, situacaoPagamento } from '../../regras/pagamentos.js';
import { msgCobranca, msgResumoGerencia } from '../../regras/mensagens.js';
import { Avatar, BotaoCerteza, Zap } from '../../componentes/index.jsx';
import { dia } from './Pagamento.jsx';
import './pagamento.css';

export default function Repasses({ periodo }) {
  const { profissionais, atendimentos, colecao, usuario, gravar } = useDados();
  const linhas = profissionais.filter(pagaRepasse).map((p) => situacaoPagamento(p, periodo, atendimentos, colecao('payments')));
  const salvar = (s, dados, ok) => gravar((b) => b.salvar('payments', idPagamento(s.prof, periodo), dados), ok);
  return (
    <>
      <div className="lista">
        {linhas.map((s) => {
          const { prof, f, reg, estado, falta } = s;
          return (
            <div className="repasse" key={prof.id}>
              <div className="linha"><Avatar p={prof} t={42} />
                <span className="cresce"><b>{prof.name} paga {reais(f.repasse)}</b><br /><small>50% de {reais(f.bruto)}, {f.qtd} atend.</small></span>
                {falta > 0 && <Zap telefone={prof.phone} texto={msgCobranca(prof, f, periodo, reg?.valor, falta)}>Lembrar</Zap>}
              </div>
              {estado === 'informado' && <div className="st informado"><Check size={20} />Informou {reais(esperando(reg))} em {dia(reg.paidAt)}
                <button className="bt curto forte" onClick={() => salvar(s, conferir(usuario), 'Pagamento conferido')}>Recebi</button></div>}
              {estado === 'conferido' && <div className="st conferido"><CheckCheck size={20} />{reais(reg.valor)} conferido por {reg.confirmedBy}
                <BotaoCerteza certeza="Desfazer?" aoConfirmar={() => salvar(s, { confirmedAt: '', confirmedBy: '' }, 'Conferência desfeita')}>Desfazer</BotaoCerteza></div>}
              {estado !== 'aberto' && falta > 0 && <small>Concluiu mais atendimentos depois. Faltam {reais(falta)}.</small>}
              {s.aMais > 0 && <small>Pagou {reais(s.aMais)} a mais.</small>}
              {estado === 'aberto' && falta > 0 && <BotaoCerteza certeza={`Confirmar que recebeu ${reais(falta)}?`} aoConfirmar={() => salvar(s, { ...informar(s, usuario), ...conferir(usuario) }, 'Pagamento conferido')}>Já recebi, ela não avisou</BotaoCerteza>}
            </div>
          );
        })}
      </div>
      <Zap className="bt zap largo" texto={msgResumoGerencia(linhas, periodo)}>Enviar resumo para a gerência</Zap>
    </>
  );
}
