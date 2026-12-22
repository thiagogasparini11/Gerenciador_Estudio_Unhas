import React, { useMemo, useState } from 'react';
import { useDados } from '../../base/Dados.jsx';
import { Campo, Janela } from '../../componentes/index.jsx';
import { lerLista } from './lerLista.js';

export default function Importar({ aoFechar }) {
  const { clientes, gravar, avisar } = useDados();
  const [texto, setTexto] = useState('');
  const [ddd, setDdd] = useState('17');
  const [conferir, setConferir] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const r = useMemo(() => lerLista(texto, ddd, clientes), [texto, ddd, clientes]);
  const semTel = r.novas.filter((c) => !c.phone).length;

  const salvar = async () => {
    setOcupado(true);
    const createdAt = new Date().toISOString();
    const lista = r.novas.map((c) => ({ ...c, createdAt }));
    // O banco aceita até 500 por vez. Se parar no meio, basta colar de novo: as já salvas são puladas.
    for (let i = 0; i < lista.length; i += 400)
      if (!(await gravar((b) => b.criar('clients', lista.slice(i, i + 400))))) return setOcupado(false);
    avisar(`${lista.length} ${lista.length === 1 ? 'cliente adicionada' : 'clientes adicionadas'}`);
    aoFechar();
  };

  if (!conferir)
    return (
      <Janela titulo="Colar lista de clientes" aoFechar={aoFechar}>
        <form className="form" onSubmit={(e) => { e.preventDefault(); setConferir(true); }}>
          <Campo nome="Uma cliente por linha, com nome e telefone">
            <textarea className="colar" required rows={9} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={'Maria Souza, 17 99999-9999\nJoana Lima - (17) 98888-8888'} />
          </Campo>
          <small>Pode copiar do bloco de notas, do WhatsApp ou de uma planilha. Nada é salvo antes de você conferir.</small>
          <Campo nome="DDD para números que estiverem sem"><input inputMode="numeric" pattern="[1-9][0-9]" maxLength={2} required value={ddd} onChange={(e) => setDdd(e.target.value)} /></Campo>
          <button className="bt forte largo">Conferir</button>
        </form>
      </Janela>
    );
  return (
    <Janela titulo="Confira antes de salvar" aoFechar={aoFechar}>
      <p><b>{r.novas.length} para adicionar</b>{semTel > 0 && `, ${semTel} sem telefone`}{r.repetidas.length > 0 && <><br />{r.repetidas.length} já cadastradas ou repetidas, que serão puladas</>}</p>
      {r.revisar.length > 0 && <div className="nota alerta"><b>{r.revisar.length} não entram. Corrija a linha e confira de novo:</b>{r.revisar.map((x, i) => <div key={i}>{x.original} ({x.motivo})</div>)}</div>}
      <div className="lista previa">{r.novas.map((c, i) => <div className="linha" key={i}><b className="cresce">{c.name}</b><small className="num">{c.phone || 'sem telefone'}</small></div>)}</div>
      <div className="acoes"><button className="bt" onClick={() => setConferir(false)}>Voltar e corrigir</button>
        <button className="bt forte" disabled={ocupado || !r.novas.length} onClick={salvar}>{ocupado ? 'Salvando' : `Adicionar ${r.novas.length}`}</button></div>
    </Janela>
  );
}
