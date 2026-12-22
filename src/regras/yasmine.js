// REGRA DA YASMINE (dona do estúdio)
// Tabela de preço própria, sem repasse de 50%, e a taxa da maquininha C6 sai do valor dela.
import { centavos } from '../base/dinheiro.js';

export const FORMAS = [
  { id: 'pix', nome: 'Pix', taxa: 0, destino: 'Conta corrente' },
  { id: 'cash', nome: 'Dinheiro', taxa: 0, destino: 'Caixa físico' },
  { id: 'debit', nome: 'Débito', taxa: 0.019, destino: 'Maquininha C6' },
  { id: 'credit', nome: 'Crédito', taxa: 0.0329, destino: 'Maquininha C6' }
];
export const taxaTexto = (t) => (t * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';

export const regraYasmine = {
  tipo: 'c6',
  formas: FORMAS,
  preco: (servico) => Number(servico.yasminePrice) || Number(servico.price) || 0,
  fechamento(lista, valorDe) {
    const linhas = FORMAS.map((f) => {
      const seus = lista.filter((a) => (a.paymentMethod || 'pix') === f.id);
      const bruto = centavos(seus.reduce((s, a) => s + valorDe(a), 0));
      const taxa = centavos(seus.reduce((s, a) => s + centavos(valorDe(a) * f.taxa), 0));
      return { ...f, qtd: seus.length, bruto, desconto: taxa, liquido: centavos(bruto - taxa) };
    });
    const soma = (k) => centavos(linhas.reduce((s, l) => s + l[k], 0));
    return { qtd: lista.length, linhas, bruto: soma('bruto'), taxas: soma('desconto'), repasse: 0, liquido: soma('liquido') };
  }
};
