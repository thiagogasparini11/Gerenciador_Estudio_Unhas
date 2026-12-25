import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, diaSemana } from '../../base/datas.js';
import { reais } from '../../base/dinheiro.js';
import { pode } from '../../base/permissoes.js';
import { conflitos, fimDe, grupoDe, regraDe, STATUS, statusDe, valorDe } from '../../regras/index.js';
import { taxaTexto } from '../../regras/yasmine.js';
import { mudarRegistrando, passoHistorico } from '../../regras/historico.js';
import { msgCliente, msgNovoAtendimento } from '../../regras/mensagens.js';
import { Avatar, BotaoCerteza, Campo, Janela, Zap } from '../../componentes/index.jsx';
import { horariosCom } from './NovoAtendimento.jsx';

export default function Detalhe({ id, aoFechar }) {
  const { atendimentos } = useDados();
  const a = atendimentos.find((x) => x.id === id);
  return a ? <Conteudo a={a} aoFechar={aoFechar} /> : null;
}

function Conteudo({ a, aoFechar }) {
  const d = useDados();
  const { profissionais, usuario } = d;
  const prof = profissionais.find((p) => p.id === a.professionalId);
  const grupo = grupoDe(a, d.atendimentos);
  const par = grupo.find((x) => x.id !== a.id);
  const formas = regraDe(prof).formas;
  const valores = pode.mexerNoValor(usuario, a);
  const concluido = a.status === 'completed';

  const [forma, setForma] = useState(a.paymentMethod || '');
  const [painel, setPainel] = useState('');
  const [r, setR] = useState({ date: a.date, startTime: a.startTime, professionalId: a.professionalId });
  const [v, setV] = useState({ price: String(a.price ?? 0), extraPrice: String(a.extraPrice || ''), extraDescription: a.extraDescription || '' });
  const [encaixe, setEncaixe] = useState(false);

  const mudar = (ids, mud, ok) => d.gravar((b) => b.atualizar('appointments', ids, mud), ok);
  const registrar = (itens, mud, acao, ok, extra) => d.gravar((b) => mudarRegistrando(b, itens, mud, acao, usuario, extra), ok);
  const abertos = grupo.filter((x) => x.status !== 'completed');

  // Ao remarcar um duplo, os dois lados mudam de dia e horário juntos
  const movidos = grupo.filter((x) => x.id === a.id || x.status !== 'completed').map((x) => ({ x, profId: x.id === a.id ? r.professionalId : x.professionalId }));
  const choques = movidos.flatMap(({ x, profId }) =>
    conflitos({ profId, data: r.date, inicio: r.startTime, duracao: x.duration, ignorar: grupo.map((g) => g.id) }, d.atendimentos, d.bloqueios)
      .map((t) => `${profissionais.find((p) => p.id === profId)?.name}: ${t}`));
  const mesmaProf = par && r.professionalId === par.professionalId;

  const remarcar = async (e) => {
    e.preventDefault();
    const nome = (profId) => profissionais.find((p) => p.id === profId).name;
    const para = { date: r.date, startTime: r.startTime, professionalName: movidos.map(({ profId }) => nome(profId)).join(' e ') };
    const ok = await d.gravar((b) => b.lote([
      ...movidos.map(({ x, profId }) => ({
        fazer: 'atualizar', nome: 'appointments', id: x.id, dados: {
          date: r.date, startTime: r.startTime, endTime: fimDe(r.startTime, x.duration), professionalId: profId,
          professionalName: nome(profId), status: 'pending', reminderSent: false, staffNotified: false
        }
      })),
      passoHistorico('remarcou', movidos.map(({ x }) => x), usuario, { para })
    ]), 'Remarcado. Avise a cliente e a profissional');
    if (ok) setPainel('');
  };
  const salvarValor = async (e) => {
    e.preventDefault();
    const price = Number(v.price || 0), extraPrice = Number(v.extraPrice || 0);
    if (await registrar([a], { price, extraPrice, extraDescription: v.extraDescription.trim(), totalPrice: price + extraPrice }, 'valor', 'Valor atualizado')) setPainel('');
  };
  const concluir = async () => {
    if (await registrar([a], { status: 'completed', ...(formas.length ? { paymentMethod: forma } : {}) }, 'concluiu', 'Concluído. Já entrou no faturamento')) aoFechar();
  };
  // Cancelar tira da agenda, mas guarda o atendimento e quem cancelou
  const cancelar = async (itens) => { if (await registrar(itens, { status: 'cancelled' }, 'cancelou', 'Atendimento cancelado')) aoFechar(); };

  return (
    <Janela titulo={a.clientName} aoFechar={aoFechar}>
      <div className="linha">
        <Avatar p={prof} t={46} />
        <div className="cresce"><b>{a.serviceName}</b><br /><small>{a.professionalName}</small></div>
        <span className={`selo ${statusDe(a)}`}>{STATUS[statusDe(a)]}</span>
      </div>
      <div className="total">
        <span>{diaSemana(a.date)}, {dataBR(a.date)}<br />{a.startTime} às {a.endTime}</span>
        {valores && <b className="num">{reais(valorDe(a))}</b>}
      </div>
      {valores && a.extraPrice > 0 && <small>Inclui {reais(a.extraPrice)} de adicional{a.extraDescription && `: ${a.extraDescription}`}</small>}
      {a.notes && <p className="nota">{a.notes}</p>}
      {par && <p className="nota">Atendimento duplo com <b>{par.professionalName}</b> ({par.serviceName})</p>}

      {!concluido && (
        <>
          {statusDe(a) === 'pending'
            ? <button className="bt largo" onClick={() => registrar(abertos, { status: 'confirmed' }, 'confirmou', 'Presença confirmada')}>Cliente confirmou que vem</button>
            : <button className="bt largo" onClick={() => registrar(abertos, { status: 'pending' }, 'desfez', 'Voltou para a confirmar')}>Desfazer confirmação</button>}
          {valores && formas.length > 0 && (
            <div>
              <small>Como ela pagou?</small>
              <div className="acoes" style={{ marginTop: 6 }}>
                {formas.map((x) => (
                  <button key={x.id} aria-pressed={forma === x.id} className={`bt curto ${forma === x.id ? 'forte' : ''}`} onClick={() => setForma(x.id)}>
                    {x.nome}{x.taxa > 0 && ` (${taxaTexto(x.taxa)})`}
                  </button>
                ))}
              </div>
            </div>
          )}
          {valores && <button className="bt forte largo" disabled={formas.length > 0 && !forma} onClick={concluir}>Concluir atendimento</button>}
          <div className="acoes">
            {a.clientPhone && <Zap telefone={a.clientPhone} texto={msgCliente(grupo)} aoAbrir={() => mudar(grupo.map((x) => x.id), { reminderSent: true })}>Avisar cliente</Zap>}
            {a.professionalId !== usuario.id && <Zap telefone={prof?.phone} texto={msgNovoAtendimento(a, grupo)} aoAbrir={() => mudar([a.id], { staffNotified: true })}>Avisar {a.professionalName}</Zap>}
          </div>
        </>
      )}
      {valores && concluido && (
        <>
          {formas.length > 0 && <small>Pago em {formas.find((x) => x.id === (a.paymentMethod || 'pix'))?.nome}</small>}
          <BotaoCerteza certeza="Vai sair do faturamento. Toque de novo" aoConfirmar={() => registrar([a], { status: 'confirmed' }, 'reabriu', 'Reaberto')}>Reabrir atendimento</BotaoCerteza>
        </>
      )}

      {!concluido && (
        <>
          <div className="acoes">
            <button className="bt curto" aria-expanded={painel === 'data'} onClick={() => setPainel(painel === 'data' ? '' : 'data')}>Remarcar</button>
            {valores && <button className="bt curto" aria-expanded={painel === 'valor'} onClick={() => setPainel(painel === 'valor' ? '' : 'valor')}>Mudar valor</button>}
          </div>
          {painel === 'data' && (
            <form className="bloco" onSubmit={remarcar}>
              <div className="dois">
                <Campo nome="Data"><input type="date" required value={r.date} onChange={(e) => { setR({ ...r, date: e.target.value }); setEncaixe(false); }} /></Campo>
                <Campo nome="Horário"><select value={r.startTime} onChange={(e) => { setR({ ...r, startTime: e.target.value }); setEncaixe(false); }}>{horariosCom(r.startTime).map((h) => <option key={h}>{h}</option>)}</select></Campo>
              </div>
              <Campo nome="Profissional">
                <select value={r.professionalId} onChange={(e) => { setR({ ...r, professionalId: e.target.value }); setEncaixe(false); }}>
                  {profissionais.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Campo>
              {valores && r.professionalId !== a.professionalId && <small>O valor continua {reais(valorDe(a))}. Confira em "Mudar valor" se a tabela dela for diferente.</small>}
              {mesmaProf && <p className="nota alerta">{par.professionalName} já está neste atendimento duplo.</p>}
              {choques.length > 0 && (
                <div className="nota alerta"><b>Horário já ocupado</b>{choques.map((c) => <div key={c}>{c}</div>)}
                  <label className="check"><input type="checkbox" checked={encaixe} onChange={(e) => setEncaixe(e.target.checked)} />Encaixar mesmo assim</label></div>
              )}
              <button className="bt forte" disabled={mesmaProf || (choques.length > 0 && !encaixe)}>{par ? 'Remarcar as duas' : 'Remarcar'}</button>
            </form>
          )}
          {painel === 'valor' && (
            <form className="bloco" onSubmit={salvarValor}>
              <Campo nome="Valor do serviço (R$)"><input type="number" inputMode="decimal" step="0.01" min="0" required value={v.price} onChange={(e) => setV({ ...v, price: e.target.value })} /></Campo>
              <div className="dois valor">
                <Campo nome="Adicional"><input value={v.extraDescription} onChange={(e) => setV({ ...v, extraDescription: e.target.value })} /></Campo>
                <Campo nome="Valor (R$)"><input type="number" inputMode="decimal" step="0.01" min="0" value={v.extraPrice} onChange={(e) => setV({ ...v, extraPrice: e.target.value })} /></Campo>
              </div>
              <button className="bt forte">Salvar {reais(Number(v.price || 0) + Number(v.extraPrice || 0))}</button>
            </form>
          )}
          <div className="acoes">
            <BotaoCerteza aoConfirmar={() => cancelar([a])}>{par ? `Cancelar só ${a.professionalName}` : 'Cancelar atendimento'}</BotaoCerteza>
            {par && par.status !== 'completed' && <BotaoCerteza aoConfirmar={() => cancelar(grupo)}>Cancelar os dois</BotaoCerteza>}
          </div>
        </>
      )}
    </Janela>
  );
}
