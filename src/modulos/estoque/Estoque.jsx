import React, { useState } from 'react';
import { CircleAlert, CircleCheck, ClipboardList, Plus, Search } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { ITENS_INICIAIS, itensAtivos, qtdTexto, resumoCompra, SITUACAO, situacaoDe } from '../../regras/estoque.js';
import { Caixa, Seg } from '../../componentes/index.jsx';
import { movimentar } from './acoes.js';
import Item from './Item.jsx';
import FormItem from './FormItem.jsx';
import Compras from './Compras.jsx';
import Historico from './Historico.jsx';
import './estoque.css';

// Primeiro o que pede atenção
const GRUPOS = [
  { titulo: 'Precisa repor', Icone: CircleAlert, tom: 'pending', de: ['acabou', 'baixo'] },
  { titulo: 'Falta contar', Icone: ClipboardList, tom: '', de: ['contar'] },
  { titulo: 'Em dia', Icone: CircleCheck, tom: 'confirmed', de: ['ok'] }
];

export default function Estoque() {
  const d = useDados();
  const [aba, setAba] = useState('itens');
  const n = resumoCompra(d.colecao).total;
  return (
    <div className="pagina com-caixas">
      <Seg valor={aba} aoMudar={setAba} opcoes={[['itens', 'Estoque'], ['compras', n ? `Compras (${n})` : 'Compras'], ['historico', 'Histórico']]} />
      {aba === 'itens' ? <Itens /> : aba === 'compras' ? <Compras /> : <Historico />}
    </div>
  );
}

function Itens() {
  const d = useDados();
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState(null);
  const [novo, setNovo] = useState(false);
  const [ocupado, setOcupado] = useState('');
  const todos = itensAtivos(d.colecao('stockItems'));
  const lista = todos.filter((i) => i.name.toLowerCase().includes(busca.trim().toLowerCase()));

  const retirar = async (i) => { setOcupado(i.id); await movimentar(d, i, 'saida', 1); setOcupado(''); };
  const comecar = () => d.gravar((b) => b.lote(ITENS_INICIAIS.map((i) => ({ fazer: 'salvar', nome: 'stockItems', id: i.id, dados: i }))), 'Lista criada. Agora conte cada item');

  return (
    <>
      <div className="linha">
        <label className="cresce" style={{ position: 'relative' }}>
          <Search size={19} style={{ position: 'absolute', left: 13, top: 14, color: 'var(--texto)' }} />
          <input className="busca" style={{ paddingLeft: 40 }} type="search" aria-label="Buscar item" placeholder="Buscar item" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <button className="bt" onClick={() => setNovo(true)}><Plus size={19} />Item</button>
      </div>
      {!todos.length && (
        <div className="vazio form"><p>O estoque ainda está vazio.</p><button className="bt forte" onClick={comecar}>Começar com uma lista pronta</button>
          <small>{ITENS_INICIAIS.map((i) => i.name).join(', ')}</small></div>
      )}
      {todos.length > 0 && !lista.length && <p className="vazio">Nenhum item com esse nome.</p>}
      {GRUPOS.map(({ de, ...g }) => [g, lista.filter((i) => de.includes(situacaoDe(i)))]).filter(([, itens]) => itens.length).map(([g, itens]) => (
      <Caixa key={g.titulo} {...g} qtd={itens.length}><div className="lista">
        {itens.map((i) => {
          const s = situacaoDe(i);
          return (
            <div className="linha item" key={i.id}>
              <button className="linha cresce" onClick={() => setAberto(i.id)}>
                <b className={`qtd num ${s}`}>{i.quantity ?? '?'}</b>
                <span className="cresce"><b>{i.name}</b><br /><small>{s === 'contar' || s === 'acabou' ? SITUACAO[s] : qtdTexto(i.quantity, i.unit)}</small></span>
              </button>
              {s === 'contar'
                ? <button className="bt curto" onClick={() => setAberto(i.id)}>Contar</button>
                : <button className="bt curto" disabled={s === 'acabou' || ocupado === i.id} aria-label={`Retirar 1 ${i.name}`} onClick={() => retirar(i)}>Retirar 1</button>}
            </div>
          );
        })}
      </div></Caixa>))}
      {aberto && <Item id={aberto} aoFechar={() => setAberto(null)} />}
      {novo && <FormItem i={{}} aoFechar={() => setNovo(false)} />}
    </>
  );
}
