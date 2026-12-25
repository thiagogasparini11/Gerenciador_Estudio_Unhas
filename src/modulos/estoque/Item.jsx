import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { qtdTexto, SITUACAO, situacaoDe } from '../../regras/estoque.js';
import { Caixa, Campo, Janela } from '../../componentes/index.jsx';
import { movimentar, movimento } from './acoes.js';
import FormItem from './FormItem.jsx';
import { Movimentos } from './Historico.jsx';

export default function Item({ id, aoFechar }) {
  const d = useDados();
  const i = d.colecao('stockItems').find((x) => x.id === id);
  const [n, setN] = useState(1);
  const [contar, setContar] = useState(i?.quantity == null);
  const [contagem, setContagem] = useState('');
  const [editar, setEditar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  if (!i || i.active === false) return null;
  if (editar) return <FormItem i={i} aoFechar={() => setEditar(false)} />;

  const s = situacaoDe(i);
  const mover = async (tipo) => {
    setOcupado(true);
    const ok = await movimentar(d, i, tipo, n);
    setOcupado(false);
    if (ok) aoFechar();
  };
  const salvarContagem = async (e) => {
    e.preventDefault();
    const quantity = Number(contagem);
    const ok = await d.gravar((b) => b.lote([
      { fazer: 'salvar', nome: 'stockItems', id: i.id, dados: { quantity } },
      { fazer: 'salvar', nome: 'stockMoves', dados: movimento(i, 'contagem', quantity, d.usuario) }
    ]), 'Contagem salva');
    if (ok) aoFechar();
  };
  const meus = d.colecao('stockMoves').filter((m) => m.itemId === i.id);

  return (
    <Janela titulo={i.name} aoFechar={aoFechar}>
      {!contar && (
        <>
          <div className="linha"><b className={`qtd num ${s}`}>{i.quantity}</b>
            <span className="cresce"><b>{qtdTexto(i.quantity, i.unit)}</b>{SITUACAO[s] && `, ${SITUACAO[s].toLowerCase()}`}<br /><small>Avisa quando chegar em {i.min}. Ideal: {i.ideal}</small></span></div>
          <div className="passo">
            <button aria-label="Menos" disabled={n <= 1} onClick={() => setN(n - 1)}><Minus /></button><output className="num">{n}</output><button aria-label="Mais" onClick={() => setN(n + 1)}><Plus /></button>
          </div>
          <div className="acoes">
            <button className="bt forte" disabled={ocupado || n > i.quantity} onClick={() => mover('saida')}>Retirar {n}</button>
            <button className="bt" disabled={ocupado} onClick={() => mover('entrada')}>Adicionar {n}</button>
          </div>
        </>
      )}
      {contar && (
        <form className="form" onSubmit={salvarContagem}>
          <Campo nome={`Quantos tem agora? (${i.unit}s)`}><input type="number" inputMode="numeric" min="0" step="1" required autoFocus value={contagem} onChange={(e) => setContagem(e.target.value)} /></Campo>
          <button className="bt forte largo">Salvar contagem</button>
        </form>
      )}
      <div className="acoes">
        {!contar && <button className="bt curto" onClick={() => setContar(true)}>Corrigir contagem</button>}
        <button className="bt curto" onClick={() => setEditar(true)}>Editar item</button>
      </div>
      {meus.length > 0 && <Caixa titulo="Últimas movimentações"><Movimentos lista={meus.slice(0, 8)} semNome /></Caixa>}
    </Janela>
  );
}
