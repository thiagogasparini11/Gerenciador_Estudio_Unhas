// Regras do estoque e da compra quinzenal
import { hojeISO, somarDias } from '../base/datas.js';

export const DIAS_ENTRE_COMPRAS = 15;
const DIAS_DE_AVISO = 2; // começa a lembrar 2 dias antes

// Lista para começar. Entram sem quantidade, para o estúdio contar.
const I = (id, name, unit = 'unidade') => ({ id: `est_${id}`, name, unit, quantity: null, min: 2, ideal: 4, active: true });
export const ITENS_INICIAIS = [
  I('base_coat', 'Base coat', 'frasco'), I('top_coat', 'Top coat', 'frasco'), I('gel', 'Gel de construção', 'pote'),
  I('luvas', 'Luvas', 'caixa'), I('mascaras', 'Máscaras cirúrgicas', 'caixa'), I('alcool', 'Álcool isopropílico', 'frasco'),
  I('lixas', 'Lixas', 'pacote'), I('buffers', 'Buffers', 'pacote')
];

export const SITUACAO = { contar: 'Falta contar', acabou: 'Acabou', baixo: 'Acabando', ok: '' };
export const situacaoDe = (i) =>
  i.quantity == null ? 'contar' : i.quantity <= 0 ? 'acabou' : i.quantity <= Number(i.min || 0) ? 'baixo' : 'ok';

const ordem = { acabou: 0, baixo: 1, contar: 2, ok: 3 };
export const itensAtivos = (lista) =>
  lista.filter((i) => i.active !== false)
    .sort((a, b) => ordem[situacaoDe(a)] - ordem[situacaoDe(b)] || a.name.localeCompare(b.name));

// O que está baixo entra sozinho na lista, com o que falta para chegar na quantidade ideal
export const paraComprar = (lista) =>
  itensAtivos(lista).filter((i) => ['acabou', 'baixo'].includes(situacaoDe(i)))
    .map((i) => ({ ...i, comprar: Math.max(1, Number(i.ideal || 0) - Number(i.quantity)) }));

export const pedidosAbertos = (lista) => lista.filter((p) => p.status === 'aberto').sort((a, b) => a.at.localeCompare(b.at));

export const qtdTexto = (n, unidade) => {
  if (Number(n) === 1) return `1 ${unidade}`;
  return `${n} ${unidade}s`;
};

// Tudo que as telas precisam saber da compra
export function resumoCompra(colecao) {
  const data = colecao('settings').find((s) => s.id === 'estoque')?.proximaCompra || '';
  const itens = paraComprar(colecao('stockItems'));
  const pedidos = pedidosAbertos(colecao('stockRequests'));
  const total = itens.length + pedidos.length;
  return { data, itens, pedidos, total, lembrar: total > 0 && !!data && data <= somarDias(hojeISO(), DIAS_DE_AVISO) };
}
