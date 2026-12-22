import React, { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataBR } from '../../base/datas.js';
import { Avatar, BotaoCerteza, Campo, Janela } from '../../componentes/index.jsx';
import { linkWhats } from '../../base/whatsapp.js';

const semAcento = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Clientes() {
  const { clientes, atendimentos } = useDados();
  const [busca, setBusca] = useState('');
  const [aberta, setAberta] = useState(null);
  const q = semAcento(busca.trim());
  const num = q.replace(/\D/g, '');
  const lista = clientes
    .filter((c) => !q || semAcento(c.name).includes(q) || (num && (c.phone || '').replace(/\D/g, '').includes(num)))
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  const ultima = (c) => atendimentos.filter((a) => a.status === 'completed' && semAcento(a.clientName) === semAcento(c.name)).map((a) => a.date).sort().pop();
  return (
    <div className="pagina">
      <div className="linha">
        <label className="cresce" style={{ position: 'relative' }}>
          <Search size={19} style={{ position: 'absolute', left: 13, top: 14, color: 'var(--texto)' }} />
          <input className="busca" style={{ paddingLeft: 40 }} type="search" aria-label="Buscar cliente" placeholder="Buscar nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <button className="icone" aria-label="Nova cliente" title="Nova cliente" onClick={() => setAberta({})}><UserPlus size={25} /></button>
      </div>
      <div className="lista">
        {lista.map((c) => {
          const u = ultima(c);
          return (
            <button key={c.id} className="linha" style={{ width: '100%', textAlign: 'left' }} onClick={() => setAberta(c)}>
              <Avatar p={{ name: c.name, color: '#B98A90' }} t={46} />
              <span className="cresce"><b>{c.name}</b><br /><small>{u ? `Última visita em ${dataBR(u)}` : c.phone || 'Sem telefone'}</small></span>
            </button>
          );
        })}
        {!lista.length && <p className="vazio">{busca ? 'Ninguém encontrado com essa busca.' : 'Nenhuma cliente cadastrada. Toque no ícone acima para adicionar.'}</p>}
      </div>
      {aberta && <Ficha c={aberta} aoFechar={() => setAberta(null)} />}
    </div>
  );
}

function Ficha({ c, aoFechar }) {
  const { gravar, DEMO } = useDados();
  const [f, setF] = useState({ name: c.name || '', phone: c.phone || '' });
  const enviar = async (e) => {
    e.preventDefault();
    const dados = { name: f.name.trim(), phone: f.phone.trim() };
    const ok = await gravar((b) => (c.id ? b.salvar('clients', c.id, dados) : b.criar('clients', [{ ...dados, createdAt: new Date().toISOString() }])), 'Cliente salva');
    if (ok) aoFechar();
  };
  return (
    <Janela titulo={c.id ? c.name : 'Nova cliente'} aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar}>
        <Campo nome="Nome"><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Campo>
        <Campo nome="WhatsApp"><input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="17 99999-9999" /></Campo>
        <button className="bt forte largo">Salvar</button>
      </form>
      {c.id && (
        <div className="acoes">
          {c.phone && !DEMO && <a className="bt zap curto" href={linkWhats(c.phone, '')} target="_blank" rel="noreferrer">Abrir conversa</a>}
          <BotaoCerteza aoConfirmar={async () => { if (await gravar((b) => b.apagar('clients', [c.id]), 'Cliente excluída')) aoFechar(); }}>Excluir cliente</BotaoCerteza>
        </div>
      )}
    </Janela>
  );
}
