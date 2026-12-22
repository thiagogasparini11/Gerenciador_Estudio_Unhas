import React, { useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { pode } from '../../base/permissoes.js';
import { BotaoCerteza, Campo, Janela } from '../../componentes/index.jsx';
import { movimento } from './acoes.js';

const UNIDADES = ['unidade', 'frasco', 'pote', 'caixa', 'pacote'];
export default function FormItem({ i, aoFechar }) {
  const { gravar, usuario, colecao } = useDados();
  const [f, setF] = useState({ name: i.name || '', unit: i.unit || 'unidade', quantity: '', min: i.min ?? 2, ideal: i.ideal ?? 4 });
  const muda = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const repetido = colecao('stockItems').some((x) => x.id !== i.id && x.active !== false && x.name.toLowerCase() === f.name.trim().toLowerCase());
  const invalido = Number(f.ideal) <= Number(f.min);
  const enviar = async (e) => {
    e.preventDefault();
    const id = i.id || `est_${Date.now()}`;
    const dados = { id, name: f.name.trim(), unit: f.unit, min: Number(f.min), ideal: Number(f.ideal), active: true };
    const passos = [{ fazer: 'salvar', nome: 'stockItems', id, dados: i.id ? dados : { ...dados, quantity: Number(f.quantity) } }];
    if (!i.id) passos.push({ fazer: 'salvar', nome: 'stockMoves', dados: movimento(dados, 'contagem', Number(f.quantity), usuario) });
    if (await gravar((b) => b.lote(passos), 'Item salvo')) aoFechar();
  };
  const num = { type: 'number', inputMode: 'numeric', min: 0, step: 1, required: true };
  return (
    <Janela titulo={i.id ? 'Editar item' : 'Novo item'} aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar}>
        <Campo nome="Nome"><input required value={f.name} onChange={muda('name')} placeholder="Ex.: Top coat" /></Campo>
        <div className="dois">
          <Campo nome="Contado em"><select value={f.unit} onChange={muda('unit')}>{UNIDADES.map((u) => <option key={u}>{u}</option>)}</select></Campo>
          {!i.id && <Campo nome="Quantos tem agora"><input {...num} value={f.quantity} onChange={muda('quantity')} /></Campo>}
        </div>
        <div className="dois">
          <Campo nome="Avisar quando chegar em"><input {...num} value={f.min} onChange={muda('min')} /></Campo>
          <Campo nome="Quantidade ideal"><input {...num} value={f.ideal} onChange={muda('ideal')} /></Campo>
        </div>
        {repetido && <p className="nota alerta">Já existe um item com esse nome.</p>}
        {invalido && <p className="nota alerta">A quantidade ideal precisa ser maior que a do aviso.</p>}
        <button className="bt forte largo" disabled={repetido || invalido}>Salvar</button>
      </form>
      {i.id && pode.gerirCadastros(usuario) && <BotaoCerteza aoConfirmar={async () => { if (await gravar((b) => b.salvar('stockItems', i.id, { active: false }), 'Item removido')) aoFechar(); }}>Remover do estoque</BotaoCerteza>}
    </Janela>
  );
}
