import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { HORA_INICIO, HORA_LIMITE } from '../../base/config.js';
import { dataBR, deMin, diaSemana, somarDias } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { passoHistorico } from '../../regras/historico.js';
import { BotaoCerteza, Campo, Janela, Seg } from '../../componentes/index.jsx';
import { horariosCom } from './NovoAtendimento.jsx';

const MAXIMO = 60; // dias por bloqueio
// Cada dia vira um bloqueio próprio. Os do mesmo período têm o mesmo serieId.
function diasEntre(de, ate) {
  const dias = [];
  for (let d = de; d <= ate && dias.length <= MAXIMO; d = somarDias(d, 1)) dias.push(d);
  return dias;
}

export default function Bloqueio({ inicial, aoFechar }) {
  return inicial.id ? <Existente b={inicial} aoFechar={aoFechar} /> : <Novo inicial={inicial} aoFechar={aoFechar} />;
}

function Existente({ b: bl, aoFechar }) {
  const { profissionais, bloqueios, usuario, gravar } = useDados();
  const nome = profissionais.find((x) => x.id === bl.professionalId)?.name || '';
  const serie = bl.serieId ? bloqueios.filter((x) => x.serieId === bl.serieId).sort((x, y) => x.date.localeCompare(y.date)) : [bl];
  const liberar = async (lista) => {
    const extra = lista.length > 1 ? { ate: lista.at(-1).date } : {};
    const ok = await gravar((b) => b.lote([
      ...lista.map((x) => ({ fazer: 'apagar', nome: 'blocks', id: x.id })),
      passoHistorico('liberou', [{ ...lista[0], professionalName: nome }], usuario, { diaInteiro: !!bl.diaInteiro, ...extra })
    ]), lista.length > 1 ? 'Período liberado' : 'Horário liberado');
    if (ok) aoFechar();
  };
  return (
    <Janela titulo="Horário bloqueado" aoFechar={aoFechar}>
      <p><b>{bl.reason}</b><br />{nome}, {diaSemana(bl.date)}, {dataBR(bl.date)}<br />{bl.diaInteiro ? 'Dia todo' : `${bl.startTime} às ${bl.endTime}`}</p>
      {serie.length > 1 && <p className="nota">Faz parte de um bloqueio de {serie.length} dias, de {dataBR(serie[0].date)} a {dataBR(serie.at(-1).date)}.</p>}
      <div className="acoes">
        <BotaoCerteza aoConfirmar={() => liberar([bl])}>{serie.length > 1 ? 'Liberar só este dia' : 'Liberar horário'}</BotaoCerteza>
        {serie.length > 1 && <BotaoCerteza aoConfirmar={() => liberar(serie)}>Liberar os {serie.length} dias</BotaoCerteza>}
      </div>
    </Janela>
  );
}

function Novo({ inicial, aoFechar }) {
  const { profissionais, atendimentos, usuario, gravar } = useDados();
  const [modo, setModo] = useState('um');
  const [salvando, setSalvando] = useState(false);
  const [f, setF] = useState({
    date: inicial.data, ate: somarDias(inicial.data, 1), startTime: '12:00', endTime: '13:00', diaInteiro: false, reason: 'Almoço',
    professionalId: inicial.profId || (pode.atende(usuario) ? usuario.id : profissionais[0].id)
  });
  const muda = (k) => (e) => setF({ ...f, [k]: e.target.value });
  // O motivo sugerido acompanha o tipo, até a pessoa escrever outro
  const inteiro = (v) => setF((x) => ({ ...x, diaInteiro: v, reason: ['Almoço', 'Folga'].includes(x.reason) ? (v ? 'Folga' : 'Almoço') : x.reason }));
  const trocarModo = (m) => { setModo(m); inteiro(m === 'varios'); };

  const varios = modo === 'varios';
  const dias = varios ? diasEntre(f.date, f.ate) : [f.date];
  const inicio = f.diaInteiro ? deMin(HORA_INICIO * 60) : f.startTime;
  const fim = f.diaInteiro ? deMin(HORA_LIMITE * 60) : f.endTime;
  const erro = !f.date || (varios && !f.ate) ? 'Escolha as datas.'
    : !dias.length ? 'A última data precisa ser depois da primeira.'
    : dias.length > MAXIMO ? `Dá para bloquear até ${MAXIMO} dias de uma vez.`
    : fim <= inicio ? 'O fim precisa ser depois do início.' : '';
  const marcados = erro ? [] : atendimentos.filter((a) => a.professionalId === f.professionalId && a.status !== 'completed' && dias.includes(a.date)
    && (f.diaInteiro || (a.startTime < fim && a.endTime > inicio))).sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));

  const enviar = async (e) => {
    e.preventDefault();
    if (erro || salvando) return;
    setSalvando(true);
    const nome = profissionais.find((p) => p.id === f.professionalId)?.name || '';
    const serieId = dias.length > 1 ? `serie_${Date.now()}` : '';
    const novos = dias.map((date) => ({
      date, professionalId: f.professionalId, startTime: inicio, endTime: fim, diaInteiro: f.diaInteiro, serieId,
      reason: f.reason.trim() || 'Bloqueado', createdAt: new Date().toISOString()
    }));
    const extra = { diaInteiro: f.diaInteiro, ...(dias.length > 1 ? { ate: dias.at(-1) } : {}) };
    const ok = await gravar((b) => b.criar('blocks', novos, [passoHistorico('bloqueou', [{ ...novos[0], professionalName: nome }], usuario, extra)]),
      dias.length > 1 ? `${dias.length} dias bloqueados` : f.diaInteiro ? 'Dia bloqueado' : 'Horário bloqueado');
    setSalvando(false);
    if (ok) aoFechar();
  };
  return (
    <Janela titulo="Bloquear agenda" aoFechar={aoFechar}>
      <Seg valor={modo} aoMudar={trocarModo} opcoes={[['um', 'Um dia'], ['varios', 'Vários dias']]} />
      <form className="form" onSubmit={enviar}>
        <Campo nome="Profissional"><select value={f.professionalId} onChange={muda('professionalId')}>{profissionais.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Campo>
        {varios ? (
          <div className="dois">
            <Campo nome="Do dia"><input type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value, ate: f.ate < e.target.value ? e.target.value : f.ate })} /></Campo>
            <Campo nome="Até o dia"><input type="date" required min={f.date} value={f.ate} onChange={muda('ate')} /></Campo>
          </div>
        ) : <Campo nome="Data"><input type="date" required value={f.date} onChange={muda('date')} /></Campo>}
        <label className="check"><input type="checkbox" checked={f.diaInteiro} onChange={(e) => inteiro(e.target.checked)} />{varios ? 'Os dias inteiros' : 'O dia inteiro'}</label>
        {!f.diaInteiro && (
          <div className="dois">
            <Campo nome="Das"><select value={f.startTime} onChange={muda('startTime')}>{horariosCom(f.startTime).map((h) => <option key={h}>{h}</option>)}</select></Campo>
            <Campo nome="Até"><select value={f.endTime} onChange={muda('endTime')}>{horariosCom(f.endTime).map((h) => <option key={h}>{h}</option>)}</select></Campo>
          </div>
        )}
        <Campo nome="Motivo"><input value={f.reason} onChange={muda('reason')} placeholder="Férias, viagem, curso" /></Campo>
        {erro && <p className="nota alerta">{erro}</p>}
        {marcados.length > 0 && (
          <div className="nota alerta"><b>{marcados.length === 1 ? 'Já tem 1 cliente marcada' : `Já tem ${marcados.length} clientes marcadas`} nesse período</b>
            {marcados.slice(0, 4).map((a) => <div key={a.id}>{dataBR(a.date).slice(0, 5)} às {a.startTime}, {a.clientName}</div>)}
            {marcados.length > 4 && <div>e mais {marcados.length - 4}</div>}
            O bloqueio não cancela ninguém. Lembre de remarcar.</div>
        )}
        <button className="bt forte largo" disabled={!!erro || salvando}>{dias.length > 1 && !erro ? `Bloquear ${dias.length} dias` : 'Bloquear'}</button>
      </form>
    </Janela>
  );
}
