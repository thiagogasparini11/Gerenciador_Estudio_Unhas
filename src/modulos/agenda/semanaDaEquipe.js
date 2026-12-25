// Atendimentos e bloqueios de cada dia da semana, em ordem de horário
import { diasDaSemana } from '../../base/datas.js';

export function semanaDaEquipe(data, colunas, atendimentos, bloqueios) {
  const ids = new Set(colunas.map((p) => p.id));
  return diasDaSemana(data).map((iso) => {
    const dela = (x) => x.date === iso && ids.has(x.professionalId);
    const ats = atendimentos.filter(dela);
    return { iso, qtd: ats.length, itens: [...ats, ...bloqueios.filter(dela)].sort((a, b) => a.startTime.localeCompare(b.startTime)) };
  });
}
