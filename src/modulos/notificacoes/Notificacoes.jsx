import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataCurta, dataDe, diaSemana, hojeISO, periodoDe, somarDias } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { agrupar, STATUS, statusDe } from '../../regras/index.js';
import { mudarRegistrando } from '../../regras/historico.js';
import { msgAgendaDoDia, msgCliente } from '../../regras/mensagens.js';
import { Janela, Seg, Zap } from '../../componentes/index.jsx';
import LembreteCompra from '../estoque/LembreteCompra.jsx';
import Conferir from '../financeiro/Conferir.jsx';
import LembretePagamento from '../financeiro/LembretePagamento.jsx';
import Repasses from '../financeiro/Repasses.jsx';

export default function Notificacoes({ aoFechar, irPara }) {
  const { atendimentos, profissionais, usuario, gravar } = useDados();
  const propria = pode.atende(usuario);
  const [quem, setQuem] = useState(propria ? 'meus' : 'todas');
  const [quando, setQuando] = useState('hoje');
  const hoje = hojeISO();
  const [de, ate] = { hoje: [0, 0], amanha: [1, 1], semana: [2, 7] }[quando].map((n) => somarDias(hoje, n));

  const lista = atendimentos
    .filter((a) => a.date >= de && a.date <= ate && a.status !== 'completed' && (quem === 'todas' || a.professionalId === usuario.id))
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  const dias = [...new Set(lista.map((a) => a.date))];
  // A mensagem à cliente sempre cita as duas profissionais do atendimento duplo
  const completo = (g) => (g[0].pairId ? atendimentos.filter((x) => x.pairId === g[0].pairId) : g);
  const mudar = (g, m, ok) => gravar((b) => b.atualizar('appointments', completo(g).filter((x) => x.status !== 'completed').map((x) => x.id), m), ok);

  const confirmar = (g) => gravar((b) => mudarRegistrando(b, completo(g).filter((x) => x.status !== 'completed'), { status: 'confirmed' }, 'confirmou', usuario), 'Presença confirmada');

  const fimDeSemana = [0, 6].includes(dataDe(hoje).getDay());
  return (
    <Janela titulo="Notificações" aoFechar={aoFechar}>
      <LembretePagamento aoAbrir={() => irPara('desempenho')} />
      {pode.verFinanceiro(usuario) && <Conferir />}
      <LembreteCompra aoAbrir={() => irPara('estoque')} />
      {fimDeSemana && pode.verFinanceiro(usuario) && (
        <section className="bloco"><h3>Fechamento da semana</h3><Repasses periodo={periodoDe('semana', 0)} /></section>
      )}
      {propria && pode.verEquipe(usuario) && <Seg valor={quem} aoMudar={setQuem} opcoes={[['meus', 'Meus'], ['todas', 'Estúdio']]} />}
      <Seg valor={quando} aoMudar={setQuando} opcoes={[['hoje', 'Hoje'], ['amanha', 'Amanhã'], ['semana', 'Próximos dias']]} />
      {!lista.length && <p className="vazio">{quando === 'hoje' ? 'Nada pendente para hoje.' : 'Nenhum atendimento marcado.'}</p>}
      {dias.map((dia) => {
        const doDia = lista.filter((a) => a.date === dia);
        return (
          <section key={dia}>
            <h3>{diaSemana(dia)}, {dataCurta(dia)}</h3>
            {quem === 'todas' && (<>
              <small>Enviar a agenda do dia para</small>
              <div className="acoes" style={{ marginTop: 6 }}>
                {profissionais.filter((p) => p.id !== usuario.id && doDia.some((a) => a.professionalId === p.id)).map((p) => {
                  const dela = doDia.filter((a) => a.professionalId === p.id);
                  return <Zap key={p.id} telefone={p.phone} texto={msgAgendaDoDia(p, dia, dela)}
                    aoAbrir={() => gravar((b) => b.atualizar('appointments', dela.map((a) => a.id), { staffNotified: true }))}>{p.name}{dela.every((a) => a.staffNotified) && <Check size={16} aria-label="já avisada" />}</Zap>;
                })}
              </div></>
            )}
            <div className="lista">
              {agrupar(doDia).map((g) => {
                const a = g[0];
                return (
                  <div key={a.id} className="form" style={{ gap: 8 }}>
                    <div className="linha">
                      <b className="num" style={{ fontSize: 17 }}>{a.startTime}</b>
                      <span className="cresce"><b>{a.clientName}</b>{completo(g).map((x) => <small key={x.id} style={{ display: 'block' }}>{x.serviceName}{(quem === 'todas' || g[0].pairId) && `, ${x.professionalName}`}</small>)}</span>
                      <span className={`selo ${statusDe(a)}`}>{STATUS[statusDe(a)]}</span>
                    </div>
                    <div className="acoes">
                      {a.clientPhone && <Zap telefone={a.clientPhone} texto={msgCliente(completo(g))} aoAbrir={() => mudar(g, { reminderSent: true })}>{a.reminderSent ? 'Avisada, enviar de novo' : 'Avisar cliente'}</Zap>}
                      {statusDe(a) === 'pending' && <button className="bt curto" onClick={() => confirmar(g)}>Cliente confirmou</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </Janela>
  );
}
