import React, { useState } from 'react';
import { CalendarDays, CalendarPlus, ChevronRight, History, MessageCircle, UserRound } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, dataCurta, diaSemana, hojeISO } from '../../base/datas.js';
import { linkWhats } from '../../base/whatsapp.js';
import { agrupar, grupoDe, STATUS, statusDe } from '../../regras/index.js';
import { daCliente } from '../../regras/clientes.js';
import { diasDesde, visitasDe } from '../../regras/visitas.js';
import { msgCliente } from '../../regras/mensagens.js';
import './clientes.css';
import { BotaoCerteza, Caixa, Campo, Janela, Zap } from '../../componentes/index.jsx';

export default function Ficha({ c: inicial, agendar, verDia, aoFechar }) {
  const { gravar, DEMO, clientes, atendimentos } = useDados();
  const c = clientes.find((x) => x.id === inicial.id) || inicial;
  const [editar, setEditar] = useState(!c.id);
  const [f, setF] = useState({ name: c.name || '', phone: c.phone || '' });
  const enviar = async (e) => {
    e.preventDefault();
    const dados = { name: f.name.trim(), phone: f.phone.trim() };
    const ok = await gravar((b) => (c.id ? b.salvar('clients', c.id, dados) : b.criar('clients', [{ ...dados, createdAt: new Date().toISOString() }])), 'Cliente salva');
    if (ok) c.id ? setEditar(false) : aoFechar();
  };
  const dela = c.id ? daCliente(atendimentos, c, clientes) : [];
  const v = c.id ? visitasDe(clientes, dela)[c.id] : null;
  const [tudo, setTudo] = useState(false);
  const hoje = hojeISO();
  const proximos = agrupar(dela.filter((a) => a.date >= hoje && a.status !== 'completed').sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime)));
  const feitos = dela.filter((a) => a.status === 'completed');

  return (
    <Janela titulo={c.id ? c.name : 'Nova cliente'} aoFechar={aoFechar}>
      {c.id && !editar && (
        <>
          <div className="linha"><span className="cresce">{c.phone || 'Sem telefone'}</span><button className="bt curto" onClick={() => setEditar(true)}>Editar</button></div>
          {v.total > 0 && <div className="cli-resumo">
            <div><b className="num">{v.total}</b>{v.total === 1 ? 'visita' : 'visitas'}</div>
            <div>{diasDesde(v.ultima) === 0 ? <><b>Hoje</b>última visita</> : <><b className="num">{diasDesde(v.ultima)}</b>{diasDesde(v.ultima) === 1 ? 'dia' : 'dias'} sem vir</>}</div>
            {v.ritmo > 0 && <div>costuma vir a cada<b className="num">{v.ritmo} {v.ritmo === 1 ? 'dia' : 'dias'}</b></div>}
          </div>}
          <div className="acoes">
            <button className="bt forte" onClick={() => agendar(c)}><CalendarPlus size={19} />Agendar</button>
            {c.phone && !DEMO && <a className="bt zap" href={linkWhats(c.phone, '')} target="_blank" rel="noreferrer"><MessageCircle size={18} />WhatsApp</a>}
          </div>
          {proximos.length > 0 && (
            <Caixa titulo="Próximos horários" Icone={CalendarDays} tom="confirmed"><div className="lista">
              {proximos.map((g) => {
                const a = g[0], grupo = grupoDe(a, atendimentos);
                return (
                  <div className="linha" key={a.id}><span className="cresce"><b>{diaSemana(a.date, 'short')}, {dataCurta(a.date)} às {a.startTime}</b><br />
                    <small>{grupo.map((x) => `${x.serviceName}, ${x.professionalName}`).join(' e ')}<br />{STATUS[statusDe(a)]}</small></span>
                    {a.clientPhone && <Zap telefone={a.clientPhone} texto={msgCliente(grupo)}
                      aoAbrir={() => gravar((b) => b.atualizar('appointments', grupo.filter((x) => x.status !== 'completed').map((x) => x.id), { reminderSent: true }))}>Lembrar</Zap>}</div>
                );
              })}
            </div></Caixa>
          )}
          {v?.total > 0 && (
            <Caixa titulo="Visitas" Icone={History} qtd={v.total}>
              <div className="lista">
                {v.dias.slice(0, tudo ? undefined : 5).map((dia) => (
                  <button className="linha" key={dia} style={{ width: '100%', textAlign: 'left' }} disabled={!verDia} onClick={() => verDia(dia)}>
                    <span className="cresce"><b className="num">{dataBR(dia)}</b>, {diaSemana(dia)}<br /><small>{feitos.filter((a) => a.date === dia).map((a) => `${a.serviceName}, ${a.professionalName}`).join(' e ')}</small></span>{verDia && <ChevronRight size={18} />}
                  </button>
                ))}
              </div>
              {!tudo && v.total > 5 && <button className="bt curto largo" onClick={() => setTudo(true)}>Ver todas as visitas</button>}
            </Caixa>
          )}
        </>
      )}
      {editar && (
        <>
          <form className="form" onSubmit={enviar}>
            <Caixa titulo="Dados da cliente" Icone={UserRound}>
            <Campo nome="Nome"><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Campo>
            <Campo nome="WhatsApp"><input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="17 99999-9999" /></Campo>
            </Caixa>
            <button className="bt forte largo">Salvar</button>
          </form>
          {c.id && <BotaoCerteza aoConfirmar={async () => { if (await gravar((b) => b.apagar('clients', [c.id]), 'Cliente excluída')) aoFechar(); }}>Excluir cliente</BotaoCerteza>}
        </>
      )}
    </Janela>
  );
}
