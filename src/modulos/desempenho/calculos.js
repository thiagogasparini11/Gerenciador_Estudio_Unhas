// Contas do desempenho. O líquido vem sempre da regra de cada profissional.
import { dataCurta, hojeISO, noPeriodo, periodoDe, somarDias } from '../../base/datas.js';
import { regraDe, valorDe } from '../../regras/index.js';

const totais = (prof, lista) => {
  const f = regraDe(prof).fechamento(lista, valorDe);
  return { qtd: f.qtd, bruto: f.bruto, liquido: f.liquido };
};
// A semana aparece com o primeiro e o último dia
const rotulo = (modo, q) => (modo === 'semana' ? `${dataCurta(q.inicio)}\na ${dataCurta(q.fim)}` : q.curto);
const feito = (a) => a.status === 'completed';

// Os 4 últimos períodos concluídos
export const historicoDe = (prof, lista, modo, desloc) =>
  [3, 2, 1, 0].map((i) => {
    const q = periodoDe(modo, desloc - i);
    return { nome: rotulo(modo, q), atual: i === 0, ...totais(prof, lista.filter((a) => feito(a) && noPeriodo(a.date, q))) };
  });

// O que está marcado daqui para a frente. Atendimento que já passou e não foi
// concluído fica de fora, porque pode ter sido falta.
export function expectativaDe(prof, lista) {
  const hoje = hojeISO();
  const marcados = lista.filter((a) => !feito(a) && a.date >= hoje);
  const em = (l, q) => l.filter((a) => noPeriodo(a.date, q));
  const [semana, proxSemana, proxMes] = [periodoDe('semana', 0), periodoDe('semana', 1), periodoDe('mes', 1)];
  const cartao = (nome, q) => ({ nome, detalhe: `${dataCurta(q.inicio > hoje ? q.inicio : hoje)} a ${dataCurta(q.fim)}`, ...totais(prof, em(marcados, q)) });
  return {
    cartoes: [cartao('Ainda nesta semana', semana), cartao('Próxima semana', proxSemana), cartao('Próximo mês', proxMes)],
    // Nesta semana soma o que já foi feito com o que falta
    semanas: [0, 1, 2, 3].map((i) => {
      const q = periodoDe('semana', i);
      const l = i === 0 ? [...marcados, ...lista.filter(feito)] : marcados;
      return { nome: rotulo('semana', q), atual: i === 0, ...totais(prof, em(l, q)) };
    }),
    total: em(marcados, { inicio: hoje, fim: somarDias(hoje, 365) }).length
  };
}

// Serviços mais feitos: os 5 primeiros, e o resto junto em "Outros"
export function servicosDe(lista) {
  const m = {};
  lista.forEach((a) => {
    const x = (m[a.serviceName || 'Outro'] ||= { nome: a.serviceName || 'Outro', qtd: 0, total: 0 });
    x.qtd++; x.total += valorDe(a);
  });
  const l = Object.values(m).sort((a, b) => b.qtd - a.qtd || b.total - a.total);
  if (l.length <= 6) return l;
  const resto = l.slice(5);
  return [...l.slice(0, 5), { nome: `Outros ${resto.length} serviços`, outros: true, qtd: resto.reduce((s, x) => s + x.qtd, 0), total: resto.reduce((s, x) => s + x.total, 0) }];
}
