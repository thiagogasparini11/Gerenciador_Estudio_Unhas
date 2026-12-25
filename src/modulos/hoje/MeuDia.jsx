// Primeira tela: o que a pessoa tem para hoje e o que falta fazer
import React, { useState } from 'react';
import { CalendarDays, CalendarX, Check, ChevronRight, CircleCheck, MessageCircle, Package, Wallet } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { useAgora } from '../../base/agora.js';
import { dataCurta, dataDe, somarDias } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { fimDe, grupoDe, agrupar } from '../../regras/index.js';
import { faltaContato, mudarRegistrando } from '../../regras/historico.js';
import { aConfirmar, aSeguir, faltam, jaComecou, porConcluir, resumoSemana, saudacao } from '../../regras/meuDia.js';
import { aConferir, pagaRepasse, semanasDevendo } from '../../regras/pagamentos.js';
import { resumoCompra } from '../../regras/estoque.js';
import { msgCliente } from '../../regras/mensagens.js';
import { Caixa, Zap } from '../../componentes/index.jsx';
import Detalhe from '../agenda/Detalhe.jsx';
import Historico from '../agenda/Historico.jsx';
import LembreteCompra from '../estoque/LembreteCompra.jsx';
import Conferir from '../financeiro/Conferir.jsx';
import LembretePagamento from '../financeiro/LembretePagamento.jsx';
import Concluir from './Concluir.jsx';
import './hoje.css';

const n = (q, um, varios) => `${q} ${q === 1 ? um : varios}`;

export default function MeuDia({ irPara }) {
  const d = useDados();
  const { usuario, atendimentos, equipe, colecao } = d;
  const agora = useAgora();
  const [aberto, setAberto] = useState(null);
  const [historico, setHistorico] = useState(false);
  const atende = pode.atende(usuario);
  const meus = atende ? atendimentos.filter((a) => a.professionalId === usuario.id) : atendimentos;

  const concluir = porConcluir(meus, agora);
  const seguir = aSeguir(meus, agora);
  const confirmar = agrupar(aConfirmar(meus, agora));
  const deHoje = meus.filter((a) => a.date === agora.hoje);
  const semana = resumoSemana(meus, agora);
  const canceladas = pode.verHistorico(usuario) ? faltaContato(colecao('history')).length : 0;
  const pagamentos = (pagaRepasse(usuario) ? semanasDevendo(usuario, atendimentos, colecao('payments')).length : 0)
    + (pode.verFinanceiro(usuario) ? aConferir(equipe, colecao('payments')).length : 0);
  const tarefas = concluir.length + confirmar.length + canceladas + pagamentos + (resumoCompra(colecao).lembrar ? 1 : 0);
  const proxima = seguir[0];

  const compra = resumoCompra(colecao).lembrar;

  return (
    <div className="pagina com-caixas">
      <header className="md-ola">
        <small>{dataDe(agora.hoje).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
        <h1>{saudacao(agora.min)}, {usuario.name.split(' ')[0]}</h1>
        <p><b>{deHoje.length ? n(deHoje.length, 'atendimento', 'atendimentos') : 'Nenhum atendimento'}</b> {atende ? 'hoje' : 'hoje no estúdio'}
          {tarefas ? <> e <b>{n(tarefas, 'coisa', 'coisas')} para fazer</b></> : '. Tudo em dia'}</p>
      </header>

      {proxima && (
        <button className="md-proxima" onClick={() => setAberto(proxima.id)}>
          <span className="num"><b>{proxima.startTime}</b><small>{faltam(proxima, agora)}</small></span>
          <span className="cresce"><small>{jaComecou(proxima, agora) ? 'Em atendimento' : 'Próxima cliente'}</small><b>{proxima.clientName}</b><small>{proxima.serviceName}{!atende && `, com ${proxima.professionalName}`}</small></span>
          <ChevronRight size={20} />
        </button>
      )}

      {concluir.length > 0 && (
        <Caixa titulo="Falta concluir" Icone={CircleCheck} tom="completed" qtd={concluir.length}>
          <Tarefas itens={concluir}>{(a) => (
            <div className="md-tarefa" key={a.id}>
              <button className="md-texto" onClick={() => setAberto(a.id)}><b>{a.clientName}</b>
                <small>{a.date !== agora.hoje && `${dataCurta(a.date)}, `}terminou às {fimDe(a.startTime, a.duration)}{!atende && <><br />com {a.professionalName}</>}</small></button>
              <Concluir a={a} />
            </div>
          )}</Tarefas>
        </Caixa>
      )}

      {confirmar.length > 0 && (
        <Caixa titulo="Confirmar presença" Icone={MessageCircle} tom="pending" qtd={confirmar.length}>
          <Tarefas itens={confirmar}>{([a]) => <Confirmar key={a.id} a={a} grupo={grupoDe(a, atendimentos)} amanha={a.date === somarDias(agora.hoje, 1)} comNome={!atende} abrir={() => setAberto(a.id)} />}</Tarefas>
        </Caixa>
      )}

      {canceladas > 0 && (
        <Caixa titulo="Clientes canceladas" Icone={CalendarX} tom="perigo" qtd={canceladas}>
          <button className="linha md-ir" onClick={() => setHistorico(true)}><span className="cresce">Falta perguntar o motivo</span><ChevronRight size={20} /></button>
        </Caixa>
      )}

      {pagamentos > 0 && (
        <Caixa titulo={pode.verFinanceiro(usuario) ? 'Pagamentos para conferir' : 'Pagamento ao estúdio'} Icone={Wallet} tom="confirmed" qtd={pagamentos}>
          <LembretePagamento aoAbrir={() => irPara('desempenho')} />
          {pode.verFinanceiro(usuario) && <Conferir />}
        </Caixa>
      )}
      {compra && <Caixa titulo="Compras" Icone={Package}><LembreteCompra aoAbrir={() => irPara('estoque')} /></Caixa>}

      <Caixa titulo={atende ? 'Minha semana' : 'Semana do estúdio'} Icone={CalendarDays}>
        <div className="md-semana">
          <p><b className="num">{semana.feitos}</b> de {n(semana.total, 'atendimento concluído', 'atendimentos concluídos')}</p>
          <div className="md-barra" aria-hidden="true"><i style={{ width: `${semana.total ? (semana.feitos / semana.total) * 100 : 0}%` }} /></div>
          <small>{semana.faltam ? `${semana.faltam} pela frente` : 'Nada mais marcado'}</small>
        </div>
        <button className="bt largo" onClick={() => irPara('agenda')}>Abrir a agenda</button>
      </Caixa>
      {aberto && <Detalhe id={aberto} aoFechar={() => setAberto(null)} />}
      {historico && <Historico aoFechar={() => setHistorico(false)} />}
    </div>
  );
}

// Mostra as três primeiras e guarda o resto atrás de um botão
function Tarefas({ itens, children }) {
  const [tudo, setTudo] = useState(false);
  return (
    <>
      <div className="lista">{(tudo ? itens : itens.slice(0, 3)).map(children)}</div>
      {!tudo && itens.length > 3 && <button className="bt curto largo md-mais" onClick={() => setTudo(true)}>Ver mais {itens.length - 3}</button>}
    </>
  );
}

function Confirmar({ a, grupo, amanha, comNome, abrir }) {
  const { gravar, usuario } = useDados();
  const abertos = grupo.filter((x) => x.status !== 'completed');
  return (
    <div className="md-confirmar">
      <button className="linha" onClick={abrir}>
        <span className="md-hora num"><b>{a.startTime}</b><small>{amanha ? 'Amanhã' : 'Hoje'}</small></span>
        <span className="md-texto"><b>{a.clientName}</b><small>{comNome || grupo.length > 1 ? `com ${grupo.map((x) => x.professionalName).join(' e ')}` : a.serviceName}</small></span>
      </button>
      <div className="acoes">
        {a.clientPhone && <Zap telefone={a.clientPhone} texto={msgCliente(grupo)} aoAbrir={() => gravar((b) => b.atualizar('appointments', abertos.map((x) => x.id), { reminderSent: true }))}>{a.reminderSent ? 'Enviar de novo' : 'Perguntar'}</Zap>}
        <button className="bt curto" onClick={() => gravar((b) => mudarRegistrando(b, abertos, { status: 'confirmed' }, 'confirmou', usuario), 'Presença confirmada')}><Check size={18} />Confirmou</button>
      </div>
    </div>
  );
}
