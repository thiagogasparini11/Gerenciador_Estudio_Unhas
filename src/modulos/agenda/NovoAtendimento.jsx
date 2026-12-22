import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { HORA_FIM, HORA_INICIO } from '../../base/config.js';
import { dataBR, deMin } from '../../base/datas.js';
import { reais } from '../../base/dinheiro.js';
import { pode } from '../../base/permissoes.js';
import { conflitos, fimDe, precoDe } from '../../regras/index.js';
import { msgCliente, msgNovoAtendimento } from '../../regras/mensagens.js';
import { Campo, Janela, Zap } from '../../componentes/index.jsx';

export const HORARIOS = Array.from({ length: (HORA_FIM - HORA_INICIO) * 2 + 1 }, (_, i) => deMin(HORA_INICIO * 60 + i * 30));
const igual = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();

export default function NovoAtendimento({ inicial, aoFechar, aoSalvar }) {
  const d = useDados();
  const { profissionais, servicos, clientes, usuario } = d;
  const presa = !pode.agendarParaTodas(usuario);
  const prof0 = presa ? usuario.id : inicial.profId || (pode.atende(usuario) ? usuario.id : profissionais[0].id);

  const [f, setF] = useState({ data: inicial.data, inicio: inicial.inicio || '09:00', cliente: '', telefone: '', obs: '', guardar: true });
  // Uma parte por profissional. No atendimento duplo são duas.
  const parte = (profId) => ({ profId, servicoId: '', preco: '', extra: '', extraDesc: '' });
  const [partes, setPartes] = useState([parte(prof0)]);
  const [mesmoAssim, setMesmoAssim] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [salvos, setSalvos] = useState(null);

  const muda = (k) => (e) => { setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }); setMesmoAssim(false); };
  const prof = (id) => profissionais.find((p) => p.id === id);
  const serv = (id) => servicos.find((s) => s.id === id);
  const mudaParte = (i, mud) => {
    setMesmoAssim(false);
    setPartes(partes.map((p, j) => {
      if (j !== i) return p;
      const n = { ...p, ...mud };
      // Trocou serviço ou profissional: o preço vem da regra dela
      if (('servicoId' in mud || 'profId' in mud) && n.servicoId) n.preco = String(precoDe(serv(n.servicoId), prof(n.profId)));
      return n;
    }));
  };
  const total = (p) => Number(p.preco || 0) + Number(p.extra || 0);
  const mudaCliente = (e) => {
    const c = clientes.find((x) => igual(x.name, e.target.value));
    setF({ ...f, cliente: e.target.value, telefone: c?.phone || f.telefone });
  };
  const clienteNova = f.cliente.trim() && !clientes.some((c) => igual(c.name, f.cliente));
  const choques = partes.flatMap((p) =>
    p.servicoId ? conflitos({ profId: p.profId, data: f.data, inicio: f.inicio, duracao: serv(p.servicoId)?.duration }, d.atendimentos, d.bloqueios).map((t) => `${prof(p.profId).name}: ${t}`) : []
  );

  const enviar = async (e) => {
    e.preventDefault();
    if (salvando || (choques.length && !mesmoAssim)) return;
    setSalvando(true);
    const pairId = partes.length > 1 ? `par_${Date.now()}` : '';
    const itens = partes.map((p) => {
      const s = serv(p.servicoId);
      return {
        date: f.data, startTime: f.inicio, endTime: fimDe(f.inicio, s.duration), duration: Number(s.duration || 60),
        professionalId: p.profId, professionalName: prof(p.profId).name,
        serviceId: s.id, serviceName: s.name,
        price: Number(p.preco || 0), extraPrice: Number(p.extra || 0), extraDescription: p.extraDesc.trim(), totalPrice: total(p),
        clientName: f.cliente.trim(), clientPhone: f.telefone.trim(), notes: f.obs.trim(),
        status: 'pending', reminderSent: false, staffNotified: false, pairId, createdAt: new Date().toISOString()
      };
    });
    const novos = await d.gravar((b) => b.criar('appointments', itens), partes.length > 1 ? 'Atendimento duplo salvo' : 'Atendimento salvo');
    if (novos && clienteNova && f.guardar) await d.gravar((b) => b.criar('clients', [{ name: f.cliente.trim(), phone: f.telefone.trim(), createdAt: new Date().toISOString() }]));
    setSalvando(false);
    if (novos) { setSalvos(novos); aoSalvar(f.data); }
  };

  if (salvos) {
    const tel = (id) => prof(id)?.phone;
    const outras = salvos.filter((a) => a.professionalId !== usuario.id);
    return (
      <Janela titulo="Agendado" aoFechar={aoFechar}>
        <p><b>{salvos[0].clientName}</b>, {dataBR(salvos[0].date)} às {salvos[0].startTime}.<br />Quer avisar agora?</p>
        {outras.map((a) => (
          <Zap key={a.id} className="bt zap largo" telefone={tel(a.professionalId)} texto={msgNovoAtendimento(a, salvos)}
            aoAbrir={() => d.gravar((b) => b.atualizar('appointments', [a.id], { staffNotified: true }))}>Avisar {a.professionalName}</Zap>
        ))}
        {salvos[0].clientPhone && <Zap className="bt largo" telefone={salvos[0].clientPhone} texto={msgCliente(salvos)}>Avisar a cliente</Zap>}
        <button className="bt forte largo" onClick={aoFechar}>Pronto</button>
      </Janela>
    );
  }

  return (
    <Janela titulo="Novo atendimento" aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar}>
        <Campo nome="Cliente"><input required list="lista-clientes" autoComplete="off" value={f.cliente} onChange={mudaCliente} placeholder="Nome da cliente" /></Campo>
        <datalist id="lista-clientes">{clientes.map((c) => <option key={c.id} value={c.name} />)}</datalist>
        <Campo nome="WhatsApp da cliente"><input type="tel" value={f.telefone} onChange={muda('telefone')} placeholder="17 99999-9999" /></Campo>
        {clienteNova && <label className="check"><input type="checkbox" checked={f.guardar} onChange={muda('guardar')} />Guardar na lista de clientes</label>}
        <div className="dois">
          <Campo nome="Data"><input type="date" required value={f.data} onChange={muda('data')} /></Campo>
          <Campo nome="Horário"><select value={f.inicio} onChange={muda('inicio')}>{HORARIOS.map((h) => <option key={h}>{h}</option>)}</select></Campo>
        </div>

        {partes.map((p, i) => (
          <div className="bloco" key={i}>
            <Campo nome={i ? 'Segunda profissional' : 'Profissional'}>
              <select value={p.profId} disabled={i === 0 && presa} onChange={(e) => mudaParte(i, { profId: e.target.value })}>
                {profissionais.filter((x) => x.id === p.profId || !partes.some((o) => o.profId === x.id)).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </Campo>
            <div className="dois valor">
              <Campo nome="Serviço">
                <select required value={p.servicoId} onChange={(e) => mudaParte(i, { servicoId: e.target.value })}>
                  <option value="">Escolher</option>
                  {servicos.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.duration} min · {reais(precoDe(s, prof(p.profId)))}</option>)}
                </select>
              </Campo>
              <Campo nome="Valor (R$)"><input type="number" inputMode="decimal" step="0.01" min="0" required value={p.preco} onChange={(e) => mudaParte(i, { preco: e.target.value })} /></Campo>
            </div>
            <div className="dois valor">
              <Campo nome="Adicional (opcional)"><input value={p.extraDesc} onChange={(e) => mudaParte(i, { extraDesc: e.target.value })} placeholder="Arte, francesinha" /></Campo>
              <Campo nome="Valor (R$)"><input type="number" inputMode="decimal" step="0.01" min="0" value={p.extra} onChange={(e) => mudaParte(i, { extra: e.target.value })} /></Campo>
            </div>
            {i === 1 && <button type="button" className="bt curto perigo" onClick={() => setPartes(partes.slice(0, 1))}>Tirar segunda profissional</button>}
          </div>
        ))}
        {partes.length === 1 && profissionais.length > 1 && (
          <button type="button" className="bt" onClick={() => setPartes([...partes, parte(profissionais.find((x) => x.id !== partes[0].profId).id)])}>+ Segunda profissional ao mesmo tempo</button>
        )}
        <Campo nome="Observações"><input value={f.obs} onChange={muda('obs')} /></Campo>

        {choques.length > 0 && (
          <div className="nota alerta" role="alert">
            <b>Horário já ocupado</b>{choques.map((c) => <div key={c}>{c}</div>)}
            <label className="check"><input type="checkbox" checked={mesmoAssim} onChange={(e) => setMesmoAssim(e.target.checked)} />Encaixar mesmo assim</label>
          </div>
        )}
        <div className="total"><span>Total da cliente</span><b className="num">{reais(partes.reduce((s, p) => s + total(p), 0))}</b></div>
        <button className="bt forte largo" disabled={salvando || (choques.length > 0 && !mesmoAssim)}>{salvando ? 'Salvando' : 'Salvar atendimento'}</button>
      </form>
    </Janela>
  );
}
