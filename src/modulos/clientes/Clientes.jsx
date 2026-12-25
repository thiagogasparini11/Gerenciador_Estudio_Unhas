import React, { useMemo, useState } from 'react';
import { ClipboardPaste, Clock, Search, Trophy, UserPlus, Users } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR, hojeISO } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { buscarClientes } from '../../regras/clientes.js';
import { msgSaudade } from '../../regras/mensagens.js';
import { diasDesde, sumidas, vezes, visitasDe } from '../../regras/visitas.js';
import { Avatar, Caixa, Campo, Seg, Zap } from '../../componentes/index.jsx';
import Ficha from './Ficha.jsx';
import Importar from './Importar.jsx';
import './clientes.css';

export default function Clientes({ data, abrirNovo, irPara }) {
  const { clientes, atendimentos, usuario } = useDados();
  const [busca, setBusca] = useState('');
  const [aberta, setAberta] = useState(null);
  const [importar, setImportar] = useState(false);
  const [ordem, setOrdem] = useState('nome');
  const [dias, setDias] = useState(30);
  const visitas = useMemo(() => visitasDe(clientes, atendimentos), [clientes, atendimentos]);
  const lista = useMemo(() => {
    const achadas = buscarClientes(clientes, busca);
    if (ordem === 'visitas') return achadas.sort((a, b) => visitas[b.id].total - visitas[a.id].total);
    return ordem === 'sumidas' ? sumidas(achadas, visitas, dias) : achadas;
  }, [clientes, busca, ordem, dias, visitas]);

  const agendar = (c) => {
    setAberta(null);
    const hoje = hojeISO();
    abrirNovo({ data: data < hoje ? hoje : data, cliente: c });
  };
  return (
    <div className="pagina com-caixas">
      <div className="linha">
        <label className="cresce" style={{ position: 'relative' }}>
          <Search size={19} style={{ position: 'absolute', left: 13, top: 14, color: 'var(--texto)' }} />
          <input className="busca" style={{ paddingLeft: 40 }} type="search" aria-label="Buscar cliente" placeholder="Buscar nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <button className="icone cli-nova" aria-label="Nova cliente" title="Nova cliente" onClick={() => setAberta({})}><UserPlus size={25} /></button>
      </div>
      <Seg valor={ordem} aoMudar={setOrdem} opcoes={[['nome', 'Todas'], ['visitas', 'Mais visitas'], ['sumidas', 'Sem vir']]} />
      {ordem === 'sumidas' && <Campo nome="Sem vir e sem horário marcado há"><select value={dias} onChange={(e) => setDias(Number(e.target.value))}>{[20, 30, 45, 60, 90].map((x) => <option key={x} value={x}>{x} dias ou mais</option>)}</select></Campo>}
      {ordem === 'nome' && pode.verEquipe(usuario) && !busca && <button className="bt" onClick={() => setImportar(true)}><ClipboardPaste size={19} />Colar lista de clientes</button>}
      {lista.length > 0 && <Caixa key={ordem} {...{ nome: { titulo: busca.trim() ? 'Encontradas' : 'Todas as clientes', Icone: Users }, visitas: { titulo: 'Quem mais vem', Icone: Trophy, tom: 'confirmed' }, sumidas: { titulo: 'Sem vir', detalhe: `Há ${dias} dias ou mais, sem horário marcado`, Icone: Clock, tom: 'pending' } }[ordem]} qtd={lista.length}><div className="lista">
        {lista.map((c) => {
          const v = visitas[c.id];
          return (
            <div key={c.id} className="linha">
              <button className="linha cresce" style={{ textAlign: 'left' }} onClick={() => setAberta(c)}>
                <Avatar p={{ name: c.name, color: '#B98A90' }} t={46} />
                <span className="cresce"><b>{c.name}</b><br /><small>{!v.ultima ? c.phone || 'Sem telefone' : <><b>{ordem === 'sumidas' ? `Há ${diasDesde(v.ultima)} dias` : vezes(v.total)}</b><br />{ordem === 'sumidas' ? vezes(v.total) : `Última: ${dataBR(v.ultima)}`}</>}</small></span>
              </button>
              {ordem === 'sumidas' && c.phone ? <Zap telefone={c.phone} texto={msgSaudade(c)}>Chamar</Zap>
                : <button className="bt curto" aria-label={`Agendar ${c.name}`} onClick={() => agendar(c)}>Agendar</button>}
            </div>
          );
        })}
      </div></Caixa>}
      {!lista.length && (ordem === 'sumidas' ? <p className="vazio">Ninguém há {dias} dias ou mais sem vir.</p> : busca.trim()
        ? <div className="vazio form"><p>Ninguém encontrado com "{busca.trim()}".</p>
            {/[a-zà-ú]/i.test(busca) && <button className="bt forte" onClick={() => agendar({ name: busca.trim() })}>Agendar como cliente nova</button>}</div>
        : <p className="vazio">Nenhuma cliente cadastrada. Toque no ícone acima para adicionar.</p>)}
      {importar && <Importar aoFechar={() => setImportar(false)} />}
      {aberta && <Ficha c={aberta} agendar={agendar} verDia={(iso) => irPara('agenda', iso)} aoFechar={() => setAberta(null)} />}
    </div>
  );
}
