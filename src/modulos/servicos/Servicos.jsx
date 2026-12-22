import React, { useState } from 'react';
import { ChevronRight, Plus } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { reais } from '../../base/dinheiro.js';
import { BotaoCerteza, Campo, Janela } from '../../componentes/index.jsx';

export default function Servicos({ aoFechar }) {
  const { servicos } = useDados();
  const [s, setS] = useState(null);
  if (s) return <Form s={s} aoFechar={() => setS(null)} />;
  return (
    <Janela titulo="Serviços e preços" aoFechar={aoFechar}>
      <button className="bt largo" onClick={() => setS({})}><Plus size={19} />Novo serviço</button>
      <div className="lista">
        {servicos.map((x) => (
          <button key={x.id} className="linha" style={{ width: '100%', textAlign: 'left' }} onClick={() => setS(x)}>
            <span className="cresce"><b>{x.name}</b><br /><small>{x.duration} min · {reais(x.price)}{x.yasminePrice > 0 && ` · Yasmine ${reais(x.yasminePrice)}`}</small></span><ChevronRight size={20} />
          </button>
        ))}
      </div>
    </Janela>
  );
}

function Form({ s, aoFechar }) {
  const { gravar } = useDados();
  const [f, setF] = useState({ name: s.name || '', price: s.price ?? '', yasminePrice: s.yasminePrice || '', duration: s.duration || 60 });
  const muda = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const enviar = async (e) => {
    e.preventDefault();
    const id = s.id || `srv_${Date.now()}`;
    const dados = { id, name: f.name.trim(), category: s.category || 'Esmalteria', price: Number(f.price || 0), yasminePrice: Number(f.yasminePrice || 0), duration: Number(f.duration || 60), active: true };
    if (await gravar((b) => b.salvar('services', id, dados), 'Serviço salvo')) aoFechar();
  };
  return (
    <Janela titulo={s.id ? s.name : 'Novo serviço'} aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar}>
        <Campo nome="Nome"><input required value={f.name} onChange={muda('name')} /></Campo>
        <div className="dois">
          <Campo nome="Valor (R$)"><input type="number" inputMode="decimal" min="0" step="0.01" required value={f.price} onChange={muda('price')} /></Campo>
          <Campo nome="Valor da Yasmine (R$)"><input type="number" inputMode="decimal" min="0" step="0.01" value={f.yasminePrice} onChange={muda('yasminePrice')} placeholder="Igual" /></Campo>
        </div>
        <Campo nome="Duração (minutos)"><input type="number" inputMode="numeric" min="5" step="5" required value={f.duration} onChange={muda('duration')} /></Campo>
        <button className="bt forte largo">Salvar</button>
      </form>
      {s.id && <BotaoCerteza aoConfirmar={async () => { if (await gravar((b) => b.salvar('services', s.id, { name: s.name, active: false }), 'Serviço removido')) aoFechar(); }}>Remover serviço</BotaoCerteza>}
    </Janela>
  );
}
