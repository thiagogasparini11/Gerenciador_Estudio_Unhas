// Quando o horário da cliente termina, lembra a profissional de concluir, em qualquer tela
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { useAgora } from '../../base/agora.js';
import { fimDe } from '../../regras/index.js';
import { porConcluir } from '../../regras/meuDia.js';
import Concluir from './Concluir.jsx';
import './hoje.css';

export default function AvisoConcluir() {
  const { atendimentos, usuario } = useDados();
  const agora = useAgora();
  const [depois, setDepois] = useState([]);
  const a = porConcluir(atendimentos.filter((x) => x.professionalId === usuario.id && x.date === agora.hoje), agora).find((x) => !depois.includes(x.id));
  if (!a) return null;
  return (
    <div className="md-aviso" role="status">
      <span><b>Finalize o atendimento de {a.clientName}</b><small>Terminou às {fimDe(a.startTime, a.duration)}</small></span>
      <Concluir key={a.id} a={a} />
      <button className="icone" aria-label="Lembrar depois" onClick={() => setDepois([...depois, a.id])}><X size={20} /></button>
    </div>
  );
}
