import React, { useState } from 'react';
import { CalendarPlus, MessageCircle } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, dataCurta, diaSemana, hojeISO } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { linkWhats } from '../../base/whatsapp.js';
import { agrupar, grupoDe, STATUS, statusDe } from '../../regras/index.js';
import { daCliente } from '../../regras/clientes.js';
import { msgCliente } from '../../regras/mensagens.js';
import { BotaoCerteza, Campo, Janela, Zap } from '../../componentes/index.jsx';

export default function Ficha({ c: inicial, agendar, aoFechar }) {
  const { gravar, DEMO, clientes, atendimentos, usuario } = useDados();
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
  const hoje = hojeISO();
  const proximos = agrupar(dela.filter((a) => a.date >= hoje && a.status !== 'completed').sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime)));
  const feitos = dela.filter((a) => a.status === 'completed').sort((a, b) => b.date.localeCompare(a.date));

  return (
    <Janela titulo={c.id ? c.name : 'Nova cliente'} aoFechar={aoFechar}>
      {c.id && !editar && (
        <>
          <div className="linha"><span className="cresce">{c.phone || 'Sem telefone'}</span><button className="bt curto" onClick={() => setEditar(true)}>Editar</button></div>
          <div className="acoes">
            <button className="bt forte" onClick={() => agendar(c)}><CalendarPlus size={19} />Agendar</button>
            {c.phone && !DEMO && <a className="bt zap" href={linkWhats(c.phone, '')} target="_blank" rel="noreferrer"><MessageCircle size={18} />WhatsApp</a>}
          </div>
          {proximos.length > 0 && (
            <section><h3>Próximos horários</h3><div className="lista">
              {proximos.map((g) => {
                const a = g[0], grupo = grupoDe(a, atendimentos);
                return (
                  <div className="linha" key={a.id}><span className="cresce"><b>{diaSemana(a.date, 'short')}, {dataCurta(a.date)} às {a.startTime}</b><br />
                    <small>{grupo.map((x) => `${x.serviceName}, ${x.professionalName}`).join(' e ')}<br />{STATUS[statusDe(a)]}</small></span>
                    {a.clientPhone && g.some((x) => pode.editar(usuario, x)) && <Zap telefone={a.clientPhone} texto={msgCliente(grupo)}
                      aoAbrir={() => gravar((b) => b.atualizar('appointments', grupo.filter((x) => x.status !== 'completed').map((x) => x.id), { reminderSent: true }))}>Lembrar</Zap>}</div>
                );
              })}
            </div></section>
          )}
          {feitos.length > 0 && (
            <section><h3>Últimas visitas</h3><div className="lista">
              {feitos.slice(0, 5).map((a) => <div className="linha" key={a.id}><span className="cresce">{a.serviceName}<br /><small>{a.professionalName}</small></span><small className="num">{dataBR(a.date)}</small></div>)}
            </div></section>
          )}
        </>
      )}
      {editar && (
        <>
          <form className="form" onSubmit={enviar}>
            <Campo nome="Nome"><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Campo>
            <Campo nome="WhatsApp"><input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="17 99999-9999" /></Campo>
            <button className="bt forte largo">Salvar</button>
          </form>
          {c.id && <BotaoCerteza aoConfirmar={async () => { if (await gravar((b) => b.apagar('clients', [c.id]), 'Cliente excluída')) aoFechar(); }}>Excluir cliente</BotaoCerteza>}
        </>
      )}
    </Janela>
  );
}
