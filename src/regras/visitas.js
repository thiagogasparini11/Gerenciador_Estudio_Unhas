// Visitas de cada cliente. Conta por dia: atendimento duplo é uma visita só.
import { dataDe, hojeISO } from '../base/datas.js';
import { chave } from './clientes.js';

export const diasDesde = (de, ate = hojeISO()) => Math.round((dataDe(ate) - dataDe(de)) / 864e5);
export const vezes = (n) => `${n} ${n === 1 ? 'visita' : 'visitas'}`;

// { [id da cliente]: { total, dias (da mais nova para a mais antiga), ultima, proxima, ritmo } }
export function visitasDe(clientes, atendimentos) {
  const hoje = hojeISO();
  // Atendimentos antigos não têm ligação com a ficha: vale o nome, se for único
  const porNome = new Map();
  clientes.forEach((c) => porNome.set(chave(c.name), porNome.has(chave(c.name)) ? null : c.id));
  const r = Object.fromEntries(clientes.map((c) => [c.id, { feitas: new Set(), proxima: '' }]));
  atendimentos.forEach((a) => {
    const v = r[a.clientId || porNome.get(chave(a.clientName))];
    if (!v) return;
    if (a.status === 'completed') v.feitas.add(a.date);
    else if (a.date >= hoje && (!v.proxima || a.date < v.proxima)) v.proxima = a.date;
  });
  Object.keys(r).forEach((id) => {
    const dias = [...r[id].feitas].sort().reverse();
    // De quantos em quantos dias ela costuma vir. Só com 3 visitas ou mais.
    const ritmo = dias.length >= 3 ? Math.round(diasDesde(dias.at(-1), dias[0]) / (dias.length - 1)) : 0;
    r[id] = { total: dias.length, dias, ultima: dias[0] || '', proxima: r[id].proxima, ritmo };
  });
  return r;
}

// Já veio, não vem há X dias e não tem horário marcado. As mais sumidas primeiro.
export const sumidas = (clientes, visitas, dias) =>
  clientes.filter((c) => visitas[c.id]?.ultima && !visitas[c.id].proxima && diasDesde(visitas[c.id].ultima) >= dias)
    .sort((a, b) => visitas[a.id].ultima.localeCompare(visitas[b.id].ultima));
