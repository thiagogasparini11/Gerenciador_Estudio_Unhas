import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { pode } from '../../base/permissoes.js';
import { BotaoCerteza, Campo, Janela } from '../../componentes/index.jsx';
import { HORARIOS } from './NovoAtendimento.jsx';

// Sem id: cria um bloqueio. Com id: mostra e permite liberar o horário.
export default function Bloqueio({ inicial, aoFechar }) {
  const { profissionais, usuario, gravar } = useDados();
  const presa = !pode.agendarParaTodas(usuario);
  const [f, setF] = useState({ date: inicial.data, professionalId: pode.atende(usuario) ? usuario.id : profissionais[0].id, startTime: '12:00', endTime: '13:00', reason: 'Almoço' });
  const muda = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (inicial.id) {
    const p = profissionais.find((x) => x.id === inicial.professionalId);
    return (
      <Janela titulo="Horário bloqueado" aoFechar={aoFechar}>
        <p><b>{inicial.reason}</b><br />{p?.name}, {inicial.startTime} às {inicial.endTime}</p>
        {pode.editar(usuario, inicial) && <BotaoCerteza aoConfirmar={async () => { if (await gravar((b) => b.apagar('blocks', [inicial.id]), 'Horário liberado')) aoFechar(); }}>Liberar horário</BotaoCerteza>}
      </Janela>
    );
  }
  const invertido = f.endTime <= f.startTime;
  const enviar = async (e) => {
    e.preventDefault();
    if (await gravar((b) => b.criar('blocks', [{ ...f, reason: f.reason.trim() || 'Bloqueado', createdAt: new Date().toISOString() }]), 'Horário bloqueado')) aoFechar();
  };
  return (
    <Janela titulo="Bloquear horário" aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar}>
        <Campo nome="Profissional"><select value={f.professionalId} disabled={presa} onChange={muda('professionalId')}>{profissionais.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Campo>
        <Campo nome="Data"><input type="date" required value={f.date} onChange={muda('date')} /></Campo>
        <div className="dois">
          <Campo nome="Das"><select value={f.startTime} onChange={muda('startTime')}>{HORARIOS.map((h) => <option key={h}>{h}</option>)}</select></Campo>
          <Campo nome="Até"><select value={f.endTime} onChange={muda('endTime')}>{HORARIOS.map((h) => <option key={h}>{h}</option>)}</select></Campo>
        </div>
        <Campo nome="Motivo"><input value={f.reason} onChange={muda('reason')} /></Campo>
        {invertido && <p className="nota alerta">O fim precisa ser depois do início.</p>}
        <button className="bt forte largo" disabled={invertido}>Bloquear</button>
      </form>
    </Janela>
  );
}
