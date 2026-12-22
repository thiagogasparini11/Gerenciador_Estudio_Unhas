// REGRA DAS PROFISSIONAIS: pagam ao estúdio 50% do valor bruto, no fim da semana.
// A taxa da maquininha é por conta delas e não aparece no sistema.
import { centavos } from '../base/dinheiro.js';

export const regraRepasse50 = {
  tipo: 'repasse50',
  formas: [],
  preco: (servico) => Number(servico.price) || 0,
  fechamento(lista, valorDe) {
    const bruto = centavos(lista.reduce((s, a) => s + valorDe(a), 0));
    const repasse = centavos(bruto * 0.5);
    return { qtd: lista.length, linhas: [], bruto, taxas: 0, repasse, liquido: centavos(bruto - repasse) };
  }
};
