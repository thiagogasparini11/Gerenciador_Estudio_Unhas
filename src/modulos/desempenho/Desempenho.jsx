import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, noPeriodo, periodoDe } from '../../base/datas.js';
import { centavos, reais } from '../../base/dinheiro.js';
import { pode } from '../../base/permissoes.js';
import { valorDe } from '../../regras/index.js';
import { Avatar, Navegador, Seg } from '../../componentes/index.jsx';
import { Colunas } from '../../componentes/graficos.jsx';
import Fechamento from '../financeiro/Fechamento.jsx';
import Expectativa from './Expectativa.jsx';
import Faturamento from './Faturamento.jsx';
import Pizza from './Pizza.jsx';
import { historicoDe, servicosDe } from './calculos.js';
import Pagamento from '../financeiro/Pagamento.jsx';
import Ocupacao from './Ocupacao.jsx';
import './desempenho.css';

const atend = (n) => `${n} ${n === 1 ? 'atendimento' : 'atendimentos'}`;

export default function Desempenho() {
  const { usuario, atendimentos, profissionais } = useDados();
  const equipe = pode.verEquipe(usuario);
  const propria = pode.atende(usuario);
  const [visao, setVisao] = useState(propria ? 'meu' : 'estudio');
  const [modo, setModo] = useState('semana');
  const [desloc, setDesloc] = useState(0);
  const p = periodoDe(modo, desloc);
  const valores = pode.verValores(usuario);

  const base = atendimentos.filter((a) => visao === 'estudio' || a.professionalId === usuario.id);
  const doPeriodo = base.filter((a) => noPeriodo(a.date, p));
  const feitos = doPeriodo.filter((a) => a.status === 'completed');
  const soma = (l) => centavos(l.reduce((s, a) => s + valorDe(a), 0));
  const conta = (s) => doPeriodo.filter((a) => (a.status || 'pending') === s).length;

  // Na visão do estúdio o valor é só o bruto. O líquido é de cada uma.
  const prof = visao === 'meu' ? usuario : null;
  const historico = historicoDe(prof, base, modo, desloc);
  const comRepasse = visao === 'meu' && usuario.commissionType !== 'c6';
  const servicos = servicosDe(feitos);
  const expectativa = desloc >= 0 && <Expectativa prof={prof} lista={base} valores={valores} comLiquido={comRepasse} />;

  return (
    <div className="pagina">
      {equipe && propria && <Seg valor={visao} aoMudar={setVisao} opcoes={[['meu', 'Meu'], ['estudio', 'Estúdio']]} />}
      <div>
        <Seg valor={modo} aoMudar={(m) => { setModo(m); setDesloc(0); }} opcoes={[['semana', 'Semana'], ['mes', 'Mês'], ['tri', 'Trimestre']]} />
        <div style={{ height: 8 }} />
        <Navegador titulo={p.nome[0].toUpperCase() + p.nome.slice(1)} detalhe={`${dataBR(p.inicio)} a ${dataBR(p.fim)}`} aoMover={(n) => setDesloc(desloc + n)} />
      </div>

      {visao === 'meu'
        ? <><Fechamento prof={usuario} periodo={p} />{comRepasse && modo === 'semana' && <Pagamento key={p.inicio} prof={usuario} periodo={p} />}</>
        : valores && <div className="numero"><small>Faturamento do estúdio</small><b className="num">{reais(soma(feitos))}</b><span>{atend(feitos.length)}</span></div>}

      <div className="tres">
        <div className="completed"><b>{conta('completed')}</b>Concluídos</div>
        <div className="confirmed"><b>{conta('confirmed')}</b>Confirmados</div>
        <div className="pending"><b>{conta('pending')}</b>A confirmar</div>
      </div>

      {visao === 'estudio' && modo === 'semana' && <Ocupacao inicio={p.inicio} />}

      {visao === 'estudio' && (
        <section><h2>Por profissional</h2>
          <div className="lista">
            {profissionais.map((x) => {
              const todos = doPeriodo.filter((a) => a.professionalId === x.id);
              const ok = todos.filter((a) => a.status === 'completed');
              return (
                <div className="linha" key={x.id}><Avatar p={x} t={42} />
                  <span className="cresce"><b>{x.name}</b><br /><small>{ok.length} de {todos.length} concluídos</small></span>
                  {valores && <b className="num">{reais(soma(ok))}</b>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section><div className="titulo"><h2>{!valores ? 'Atendimentos concluídos' : visao === 'meu' ? 'Seus ganhos' : 'Total concluído'}</h2><small>Comparação com {{ semana: 'as últimas semanas', mes: 'os últimos meses', tri: 'os últimos trimestres' }[modo]}</small></div>
        {valores
          ? <Faturamento dados={historico.map((h) => ({ ...h, valor: visao === 'meu' ? h.liquido : h.bruto }))} />
          : <Colunas dados={historico.map((h) => ({ nome: h.nome, valor: h.qtd }))} texto={String} />}
      </section>
      <section><h2>Serviços mais feitos</h2>
        {servicos.length ? <Pizza key={p.inicio + visao} dados={servicos} valores={valores} /> : <p className="vazio">Nenhum atendimento concluído neste período.</p>}
      </section>
      {expectativa}
    </div>
  );
}
