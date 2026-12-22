import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, noPeriodo, periodoDe } from '../../base/datas.js';
import { centavos, reais } from '../../base/dinheiro.js';
import { pode } from '../../base/permissoes.js';
import { valorDe } from '../../regras/index.js';
import { Avatar, Navegador, Seg } from '../../componentes/index.jsx';
import { Barras, Colunas } from '../../componentes/graficos.jsx';
import Fechamento from '../financeiro/Fechamento.jsx';
import Ocupacao from './Ocupacao.jsx';
import './desempenho.css';

const curto = (v) => (v >= 1000 ? `R$ ${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : `R$ ${Math.round(v)}`);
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

  const historico = [3, 2, 1, 0].map((i) => {
    const q = periodoDe(modo, desloc - i);
    const l = base.filter((a) => a.status === 'completed' && noPeriodo(a.date, q));
    return { nome: i === 0 && desloc === 0 ? 'Atual' : q.curto, valor: valores ? soma(l) : l.length };
  });
  const porServico = Object.values(feitos.reduce((m, a) => {
    const x = (m[a.serviceName] ||= { nome: a.serviceName, valor: 0, total: 0 });
    x.valor++; x.total += valorDe(a);
    return m;
  }, {})).sort((a, b) => b.valor - a.valor).map((x) => ({ ...x, texto: valores ? `${x.valor}x · ${reais(x.total)}` : `${x.valor}x` }));

  return (
    <div className="pagina">
      {equipe && propria && <Seg valor={visao} aoMudar={setVisao} opcoes={[['meu', 'Meu'], ['estudio', 'Estúdio']]} />}
      <div>
        <Seg valor={modo} aoMudar={(m) => { setModo(m); setDesloc(0); }} opcoes={[['semana', 'Semana'], ['mes', 'Mês'], ['tri', 'Trimestre']]} />
        <div style={{ height: 8 }} />
        <Navegador titulo={p.nome[0].toUpperCase() + p.nome.slice(1)} detalhe={`${dataBR(p.inicio)} a ${dataBR(p.fim)}`} aoMover={(n) => setDesloc(desloc + n)} />
      </div>

      {visao === 'meu'
        ? <Fechamento prof={usuario} periodo={p} />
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

      <section><h2>{valores ? 'Total concluído' : 'Atendimentos concluídos'}</h2><Colunas dados={historico} texto={valores ? curto : String} /></section>
      <section><h2>Serviços mais feitos</h2>
        {porServico.length ? <Barras dados={porServico} /> : <p className="vazio">Nenhum atendimento concluído neste período.</p>}
      </section>
    </div>
  );
}
