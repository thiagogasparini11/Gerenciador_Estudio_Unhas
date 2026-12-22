// Campo de cliente com sugestões. Escolher uma traz o número da ficha.
import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { buscarClientes, mesmoNome, mesmoNumero } from '../../regras/clientes.js';
import { Campo } from '../../componentes/index.jsx';

export default function EscolherCliente({ f, setF }) {
  const { clientes } = useDados();
  const [aberto, setAberto] = useState(false);
  const iguais = mesmoNome(clientes, f.cliente);
  const ficha = clientes.find((c) => c.id === f.clienteId);
  const sugestoes = f.cliente.trim() && !f.clienteId && (aberto || iguais.length > 1) ? buscarClientes(clientes, f.cliente).slice(0, 6) : [];

  const escolher = (c) => { setF({ ...f, cliente: c.name, clienteId: c.id, telefone: c.phone || '' }); setAberto(false); };
  const digitar = (e) => {
    const nome = e.target.value, achou = mesmoNome(clientes, nome);
    setAberto(true);
    if (nome.trim() && achou.length === 1) return setF({ ...f, cliente: nome, clienteId: achou[0].id, telefone: achou[0].phone || '' });
    // Mudou o nome: o número da cliente anterior não pode ficar
    setF({ ...f, cliente: nome, clienteId: '', telefone: f.clienteId ? '' : f.telefone });
  };
  const nova = f.cliente.trim() && !iguais.length;
  return (
    <>
      <Campo nome="Cliente"><input required autoComplete="off" value={f.cliente} onChange={digitar} placeholder="Nome ou telefone" /></Campo>
      {sugestoes.length > 0 && (
        <div className="lista sugestoes">
          {iguais.length > 1 && <small>Há {iguais.length} clientes com esse nome. Toque na certa.</small>}
          {sugestoes.map((c) => <button type="button" className="linha" key={c.id} onClick={() => escolher(c)}><b className="cresce">{c.name}</b><small className="num">{c.phone || 'sem telefone'}</small></button>)}
        </div>
      )}
      <Campo nome="WhatsApp da cliente"><input type="tel" value={f.telefone} onChange={(e) => setF({ ...f, telefone: e.target.value })} placeholder="17 99999-9999" /></Campo>
      {ficha && f.telefone.trim() && !mesmoNumero(f.telefone, ficha.phone) && <small>Este número também vai ser salvo na ficha dela.</small>}
      {nova && <label className="check"><input type="checkbox" checked={f.guardar} onChange={(e) => setF({ ...f, guardar: e.target.checked })} />Guardar na lista de clientes</label>}
    </>
  );
}
