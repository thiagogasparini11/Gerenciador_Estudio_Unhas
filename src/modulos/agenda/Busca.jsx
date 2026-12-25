// Pesquisa na agenda: quando a cliente veio e quando volta. Tocar na visita abre aquele dia.
import React, { useMemo, useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR } from '../../base/datas.js';
import { buscarClientes, chave, mesmoNome } from '../../regras/clientes.js';
import { vezes, visitasDe } from '../../regras/visitas.js';
import { Avatar, Janela } from '../../componentes/index.jsx';
import Ficha from '../clientes/Ficha.jsx';

export default function Busca({ aoFechar, agendar, verDia }) {
  const { clientes, atendimentos } = useDados();
  const [busca, setBusca] = useState('');
  const [aberta, setAberta] = useState(null);
  const visitas = useMemo(() => visitasDe(clientes, atendimentos), [clientes, atendimentos]);
  const q = chave(busca);
  const lista = q ? buscarClientes(clientes, busca).slice(0, 12) : [];
  // Quem foi atendida sem ter ficha também aparece
  const semFicha = q ? atendimentos.filter((a) => !a.clientId && chave(a.clientName).includes(q) && !mesmoNome(clientes, a.clientName).length)
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6) : [];

  if (aberta) return <Ficha c={aberta} agendar={agendar} verDia={verDia} aoFechar={() => setAberta(null)} />;
  return (
    <Janela titulo="Pesquisar cliente" aoFechar={aoFechar}>
      <input className="busca" type="search" autoFocus aria-label="Nome ou telefone da cliente" placeholder="Nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
      <div className="lista">
        {lista.map((c) => {
          const v = visitas[c.id];
          return (
            <button key={c.id} className="linha" style={{ width: '100%', textAlign: 'left' }} onClick={() => setAberta(c)}>
              <Avatar p={{ name: c.name, color: '#B98A90' }} t={42} />
              <span className="cresce"><b>{c.name}</b><br /><small>{v.ultima ? `Última visita em ${dataBR(v.ultima)} · ${vezes(v.total)}` : 'Nenhuma visita ainda'}{v.proxima && <><br />Próximo horário em {dataBR(v.proxima)}</>}</small></span>
            </button>
          );
        })}
        {semFicha.map((a) => (
          <button key={a.id} className="linha" style={{ width: '100%', textAlign: 'left' }} onClick={() => verDia(a.date)}>
            <span className="cresce"><b>{a.clientName}</b><br /><small>{dataBR(a.date)} às {a.startTime}, {a.serviceName}. Sem ficha.</small></span>
          </button>
        ))}
      </div>
      {q && !lista.length && !semFicha.length && <p className="vazio">Ninguém encontrado com "{busca.trim()}".</p>}
    </Janela>
  );
}
