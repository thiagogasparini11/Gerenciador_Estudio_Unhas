// Quanto cada profissional tem que pagar na semana, e se já pagou
import React from 'react';
import { CheckCheck } from 'lucide-react';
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
                <span className="cresce"><b>{prof.name}</b><br />
                  {estado === 'informado' ? <span className="selo completed">Avisou que pagou</span> : estado === 'conferido' && !falta ? <span className="selo confirmed">Pago</span> : falta > 0 ? <span className="selo pending">Falta pagar</span> : <small>Nada a pagar</small>}</span>
                <span className="quanto"><b className="num">{reais(f.repasse)}</b><br /><small className="num">de {reais(f.bruto)}</small></span>
              </div>
              {estado === 'informado' && <div className="st informado"><span>{reais(esperando(reg))} em {dia(reg.paidAt)}</span>
                <button className="bt curto forte" onClick={() => salvar(s, conferir(usuario), 'Pagamento conferido')}>Recebi</button></div>}
              {estado === 'conferido' && <div className="st conferido"><CheckCheck size={20} />{reais(reg.valor)} conferido por {reg.confirmedBy}
                <BotaoCerteza certeza="Desfazer?" aoConfirmar={() => salvar(s, { confirmedAt: '', confirmedBy: '' }, 'Conferência desfeita')}>Desfazer</BotaoCerteza></div>}
              {estado !== 'aberto' && falta > 0 && <small>Concluiu mais atendimentos depois. Faltam {reais(falta)}.</small>}
              {s.aMais > 0 && <small>Pagou {reais(s.aMais)} a mais.</small>}
              {falta > 0 && <div className="acoes">
                <Zap telefone={prof.phone} texto={msgCobranca(prof, f, periodo, reg?.valor, falta)}>Lembrar</Zap>
                {estado === 'aberto' && <BotaoCerteza certeza={`Recebeu ${reais(falta)}?`} aoConfirmar={() => salvar(s, { ...informar(s, usuario), ...conferir(usuario) }, 'Pagamento conferido')}>Já recebi</BotaoCerteza>}
              </div>}
            </div>
          );
        })}
      </div>
      <Zap className="bt zap largo" texto={msgResumoGerencia(linhas, periodo)}>Enviar resumo para a gerência</Zap>
    </>
  );
}
