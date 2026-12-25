// Peças visuais usadas por todos os módulos
import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, X } from 'lucide-react';
import { useDados } from '../base/Dados.jsx';
import { linkWhats } from '../base/whatsapp.js';

export function Avatar({ p, t = 40 }) {
  const est = { width: t, height: t, fontSize: t * 0.36 };
  if (p?.photoUrl) return <img className="avatar" style={est} src={p.photoUrl} alt="" />;
  return <span className="avatar" aria-hidden="true" style={{ ...est, background: p?.color || '#6D6875' }}>{p?.initials || (p?.name || '?').slice(0, 2)}</span>;
}

export function Logo() {
  const { logo } = useDados();
  return <div className="logo">{logo ? <img src={logo} alt="Inspire-se Nails Studio" /> : 'inspire-se'}</div>;
}

export function Janela({ titulo, aoFechar, children }) {
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && aoFechar();
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [aoFechar]);
  return (
    <div className="fundo" onClick={(e) => e.target === e.currentTarget && aoFechar()}>
      <section className="janela" role="dialog" aria-modal="true" aria-label={titulo}>
        <header><h2>{titulo}</h2><button className="icone" onClick={aoFechar} aria-label="Fechar"><X /></button></header>
        <div className="corpo">{children}</div>
      </section>
    </div>
  );
}

// Botão de WhatsApp. Na demonstração mostra a mensagem em vez de abrir o aplicativo.
export function Zap({ telefone, texto, children, aoAbrir, className = 'bt zap curto' }) {
  const { DEMO, setMensagem } = useDados();
  const dentro = <><MessageCircle size={18} />{children}</>;
  if (DEMO) return <button type="button" className={className} onClick={() => { setMensagem(texto); aoAbrir?.(); }}>{dentro}</button>;
  return <a className={className} href={linkWhats(telefone, texto)} target="_blank" rel="noreferrer" onClick={aoAbrir}>{dentro}</a>;
}

// Pede um segundo toque antes de apagar
export function BotaoCerteza({ children, certeza = 'Toque de novo para confirmar', aoConfirmar }) {
  const [armado, setArmado] = useState(false);
  useEffect(() => {
    if (!armado) return;
    const t = setTimeout(() => setArmado(false), 3500);
    return () => clearTimeout(t);
  }, [armado]);
  return (
    <button type="button" className={`bt perigo curto ${armado ? 'certeza' : ''}`} onClick={() => (armado ? aoConfirmar() : setArmado(true))}>
      {armado ? certeza : children}
    </button>
  );
}

export function Seg({ opcoes, valor, aoMudar }) {
  return (
    <div className="seg">
      {opcoes.map(([id, nome]) => <button type="button" key={id} aria-pressed={valor === id} onClick={() => aoMudar(id)}>{nome}</button>)}
    </div>
  );
}

export function Navegador({ titulo, detalhe, aoMover }) {
  return (
    <div className="linha">
      <button className="icone" onClick={() => aoMover(-1)} aria-label="Período anterior"><ChevronLeft /></button>
      <div className="cresce" style={{ textAlign: 'center' }}><h2 style={{ textTransform: 'none' }}>{titulo}</h2><small className="num">{detalhe}</small></div>
      <button className="icone" onClick={() => aoMover(1)} aria-label="Próximo período"><ChevronRight /></button>
    </div>
  );
}

export const Campo = ({ nome, children }) => <label className="campo">{nome}{children}</label>;

// Caixa de um assunto. A faixa do título leva a cor do tom: pending, confirmed, completed ou perigo.
export function Caixa({ titulo, detalhe, qtd, tom = '', Icone, children }) {
  return (
    <section className={`caixa ${tom}`}>
      <header>{Icone && <Icone size={21} />}<div><h2>{titulo}</h2>{detalhe && <small>{detalhe}</small>}</div>{qtd > 0 && <b className="num">{qtd}</b>}</header>
      <div className="dentro">{children}</div>
    </section>
  );
}
