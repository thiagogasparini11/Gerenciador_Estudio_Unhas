// Quem mexeu na agenda. Nos cancelamentos, dá para falar com a cliente e anotar o motivo.
import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, dataCurta, diaSemana, hojeISO, isoDe, somarDias } from '../../base/datas.js';
import { ACAO } from '../../regras/historico.js';
import { msgCancelamento } from '../../regras/mensagens.js';
import { Campo, Janela, Seg, Zap } from '../../componentes/index.jsx';

const FILTROS = { tudo: () => true, cancelou: (h) => h.acao === 'cancelou', remarcou: (h) => h.acao === 'remarcou' };
const horaDe = (iso) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const diaDe = (iso) => {
  const dia = isoDe(new Date(iso)), hoje = hojeISO();
  return dia === hoje ? 'Hoje' : dia === somarDias(hoje, -1) ? 'Ontem' : `${diaSemana(dia)}, ${dataCurta(dia)}`;
};

export default function Historico({ aoFechar }) {
  const { colecao } = useDados();
  const [filtro, setFiltro] = useState('tudo');
  const lista = colecao('history').filter(FILTROS[filtro]).sort((a, b) => b.at.localeCompare(a.at));
  const dias = [...new Set(lista.map((h) => diaDe(h.at)))];
  return (
    <Janela titulo="Histórico da agenda" aoFechar={aoFechar}>
      <Seg valor={filtro} aoMudar={setFiltro} opcoes={[['tudo', 'Tudo'], ['cancelou', 'Cancelados'], ['remarcou', 'Remarcados']]} />
      {!lista.length && <p className="vazio">Nada registrado ainda.</p>}
      {dias.map((dia) => (
        <section key={dia}>
          <h3>{dia}</h3>
          <div className="lista">{lista.filter((h) => diaDe(h.at) === dia).map((h) => <Registro key={h.id} h={h} />)}</div>
        </section>
      ))}
    </Janela>
  );
}

function Registro({ h }) {
  const { equipe } = useDados();
  const quem = equipe.find((p) => p.id === h.userId)?.name || h.userName;
  const cancelado = h.acao === 'cancelou';
  return (
    <div className="registro">
      <div><b>{quem}</b> {ACAO[h.acao] || h.acao} <small className="num">às {horaDe(h.at)}</small></div>
      <div>
        {h.clientName && <><b>{h.clientName}</b>{h.clientPhone && <span className="num"> · {h.clientPhone}</span>}<br /></>}
        <small>{h.serviceName}, {h.professionalName}</small><br />
        {h.para
          ? <small className="num">De {dataBR(h.date)} às {h.startTime}{h.para.professionalName !== h.professionalName && ` com ${h.professionalName}`} para <b>{dataBR(h.para.date)} às {h.para.startTime}</b>{h.para.professionalName !== h.professionalName && ` com ${h.para.professionalName}`}</small>
          : <small className="num">{dataBR(h.date)}{h.ate && ` a ${dataBR(h.ate)}`}{h.diaInteiro ? ', dia todo' : ` às ${h.startTime}`}</small>}
      </div>
      {cancelado && <Contato h={h} />}
    </div>
  );
}

function Contato({ h }) {
  const { gravar, usuario } = useDados();
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState(h.motivo || '');
  const salvar = async (e) => {
    e.preventDefault();
    if (await gravar((b) => b.atualizar('history', [h.id], { motivo: motivo.trim(), contatoPor: usuario.name, contatoEm: new Date().toISOString() }), 'Contato anotado')) setAberto(false);
  };
  if (h.contatoEm && !aberto) return <p className="nota"><b>{h.contatoPor} falou com ela.</b> {h.motivo || 'Sem motivo anotado.'}</p>;
  return (
    <>
      <div className="acoes">
        {h.clientPhone && <Zap telefone={h.clientPhone} texto={msgCancelamento(h)}>Falar com ela</Zap>}
        <button className="bt curto" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>Anotar motivo</button>
      </div>
      {aberto && (
        <form className="bloco" onSubmit={salvar}>
          <Campo nome="O que a cliente disse?"><input value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ficou doente, quer remarcar" /></Campo>
          <button className="bt forte">Salvar</button>
        </form>
      )}
    </>
  );
}
