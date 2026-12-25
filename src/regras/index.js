// Porta de entrada das regras. Os módulos perguntam aqui e não sabem quem é quem.
import { regraYasmine } from './yasmine.js';
import { regraRepasse50 } from './repasse50.js';
import { deMin, paraMin } from '../base/datas.js';

const REGRAS = { c6: regraYasmine, repasse50: regraRepasse50 };
export const regraDe = (prof) => REGRAS[prof?.commissionType] || regraRepasse50;

export const precoDe = (servico, prof) => (servico ? regraDe(prof).preco(servico) : 0);
export const valorDe = (a) => Number(a.totalPrice ?? a.price ?? 0);
export const fechamentoDe = (prof, atendimentos, periodo) =>
  regraDe(prof).fechamento(
    atendimentos.filter((a) => a.professionalId === prof.id && a.status === 'completed' && a.date >= periodo.inicio && a.date <= periodo.fim),
    valorDe
  );

// pending → confirmed (a cliente disse que vem) → completed (atendida, entra no faturamento)
export const STATUS = { pending: 'A confirmar', confirmed: 'Confirmada', completed: 'Concluído' };
export const statusDe = (a) => a.status || 'pending';

export const fimDe = (inicio, duracao) => deMin(paraMin(inicio) + Number(duracao || 60));

// O que já ocupa este horário na agenda da profissional
export function conflitos({ profId, data, inicio, duracao, ignorar = [] }, atendimentos, bloqueios) {
  const a = paraMin(inicio), b = a + Number(duracao || 60);
  const bate = (i, f) => i < b && f > a;
  return [
    ...atendimentos
      .filter((x) => x.professionalId === profId && x.date === data && !ignorar.includes(x.id))
      .filter((x) => bate(paraMin(x.startTime), paraMin(x.startTime) + Number(x.duration || 60)))
      .map((x) => `${x.clientName}, ${x.startTime} às ${fimDe(x.startTime, x.duration)}`),
    ...bloqueios
      .filter((x) => x.professionalId === profId && x.date === data && bate(paraMin(x.startTime), paraMin(x.endTime)))
      .map((x) => `Bloqueado (${x.reason}), ${x.diaInteiro ? 'dia todo' : `${x.startTime} às ${x.endTime}`}`)
  ];
}

// Atendimento duplo: os dois lados têm o mesmo pairId
export const grupoDe = (a, lista) => (a.pairId ? lista.filter((x) => x.pairId === a.pairId) : [a]);
export const agrupar = (lista) => {
  const vistos = new Set();
  return lista.filter((a) => !a.pairId || (!vistos.has(a.pairId) && vistos.add(a.pairId))).map((a) => grupoDe(a, lista));
};
