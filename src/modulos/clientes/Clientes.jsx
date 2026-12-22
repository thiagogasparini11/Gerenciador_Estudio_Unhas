import React, { useMemo, useState } from 'react';
import { CalendarPlus, ClipboardPaste, Search, UserPlus } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, hojeISO } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { buscarClientes, chave } from '../../regras/clientes.js';
import { Avatar } from '../../componentes/index.jsx';
import Ficha from './Ficha.jsx';
import Importar from './Importar.jsx';
import './clientes.css';

export default function Clientes({ data, abrirNovo }) {
  const { clientes, atendimentos, usuario } = useDados();
  const [busca, setBusca] = useState('');
  const [aberta, setAberta] = useState(null);
  const [importar, setImportar] = useState(false);
  const lista = useMemo(() => buscarClientes(clientes, busca), [clientes, busca]);
  const ultimas = useMemo(() => {
    const m = {};
    atendimentos.forEach((a) => {
      const k = a.clientId || chave(a.clientName);
      if (a.status === 'completed' && !(m[k] > a.date)) m[k] = a.date;
    });
    return m;
  }, [atendimentos]);
  const ultima = (c) => [ultimas[c.id], ultimas[chave(c.name)]].filter(Boolean).sort().pop();

  const agendar = (c) => {
    setAberta(null);
    const hoje = hojeISO();
    abrirNovo({ data: data < hoje ? hoje : data, cliente: c });
  };
  return (
    <div className="pagina">
      <div className="linha">
        <label className="cresce" style={{ position: 'relative' }}>
          <Search size={19} style={{ position: 'absolute', left: 13, top: 14, color: 'var(--texto)' }} />
          <input className="busca" style={{ paddingLeft: 40 }} type="search" aria-label="Buscar cliente" placeholder="Buscar nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <button className="icone" aria-label="Nova cliente" title="Nova cliente" onClick={() => setAberta({})}><UserPlus size={25} /></button>
      </div>
      {pode.verEquipe(usuario) && !busca && <button className="bt" onClick={() => setImportar(true)}><ClipboardPaste size={19} />Colar lista de clientes</button>}
      <div className="lista">
        {lista.map((c) => {
          const u = ultima(c);
          return (
            <div key={c.id} className="linha">
              <button className="linha cresce" style={{ textAlign: 'left' }} onClick={() => setAberta(c)}>
                <Avatar p={{ name: c.name, color: '#B98A90' }} t={46} />
                <span className="cresce"><b>{c.name}</b><br /><small>{c.phone || 'Sem telefone'}{u && <><br />Última visita em {dataBR(u)}</>}</small></span>
              </button>
              <button className="bt curto" aria-label={`Agendar ${c.name}`} onClick={() => agendar(c)}><CalendarPlus size={18} />Agendar</button>
            </div>
          );
        })}
      </div>
      {!lista.length && (busca.trim()
        ? <div className="vazio form"><p>Ninguém encontrado com "{busca.trim()}".</p>
            {/[a-zà-ú]/i.test(busca) && <button className="bt forte" onClick={() => agendar({ name: busca.trim() })}>Agendar como cliente nova</button>}</div>
        : <p className="vazio">Nenhuma cliente cadastrada. Toque no ícone acima para adicionar.</p>)}
      {importar && <Importar aoFechar={() => setImportar(false)} />}
      {aberta && <Ficha c={aberta} agendar={agendar} aoFechar={() => setAberta(null)} />}
    </div>
  );
}
