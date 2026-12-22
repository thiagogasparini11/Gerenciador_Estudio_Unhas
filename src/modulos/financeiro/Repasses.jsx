// Quanto cada profissional tem que pagar na semana, com a mensagem pronta
import React from 'react';
import { useDados } from '../../base/Dados.jsx';
import { reais } from '../../base/dinheiro.js';
import { fechamentoDe } from '../../regras/index.js';
import { msgCobranca, msgResumoGerencia } from '../../regras/mensagens.js';
import { Avatar, Zap } from '../../componentes/index.jsx';

export default function Repasses({ periodo }) {
  const { profissionais, atendimentos } = useDados();
  const linhas = profissionais.map((prof) => ({ prof, f: fechamentoDe(prof, atendimentos, periodo) })).filter(({ prof }) => prof.commissionType !== 'c6');
  return (
    <>
      <div className="lista">
        {linhas.map(({ prof, f }) => (
          <div className="linha" key={prof.id}><Avatar p={prof} t={42} />
            <span className="cresce"><b>{prof.name} paga {reais(f.repasse)}</b><br /><small>50% de {reais(f.bruto)}, {f.qtd} atend.</small></span>
            {f.qtd > 0 && <Zap telefone={prof.phone} texto={msgCobranca(prof, f, periodo)}>Lembrar</Zap>}
          </div>
        ))}
      </div>
      <Zap className="bt zap largo" texto={msgResumoGerencia(linhas, periodo)}>Enviar resumo para a gerência</Zap>
    </>
  );
}
