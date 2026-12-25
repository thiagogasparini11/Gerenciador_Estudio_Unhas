// Conclui com um toque. Quem recebe por forma de pagamento escolhe a forma, e já conclui.
import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { regraDe } from '../../regras/index.js';
import { mudarRegistrando } from '../../regras/historico.js';

export default function Concluir({ a }) {
  const { gravar, avisar, usuario, profissionais } = useDados();
  const [ocupado, setOcupado] = useState(false);
  const [escolher, setEscolher] = useState(false);
  const formas = regraDe(profissionais.find((p) => p.id === a.professionalId)).formas;
  const concluir = async (forma) => {
    setOcupado(true);
    const antes = a.status || 'pending';
    const ok = await gravar((b) => mudarRegistrando(b, [a], { status: 'completed', ...(forma ? { paymentMethod: forma } : {}) }, 'concluiu', usuario));
    if (ok) avisar(`Atendimento de ${a.clientName} concluído`, false, () => gravar((b) => mudarRegistrando(b, [a], { status: antes }, 'reabriu', usuario)));
    else setOcupado(false);
  };
  if (escolher) return (
    <div className="md-formas"><small>Como ela pagou?</small>
      <div className="acoes">{formas.map((f) => <button key={f.id} className="bt curto" disabled={ocupado} onClick={() => concluir(f.id)}>{f.nome}</button>)}</div></div>
  );
  return <button className="bt forte curto" disabled={ocupado} onClick={() => (formas.length ? setEscolher(true) : concluir())}><Check size={18} />Concluir</button>;
}
