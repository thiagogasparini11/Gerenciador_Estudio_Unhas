// Encontrar a cliente certa e o número dela
export const chave = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const so = (t) => (t || '').replace(/\D/g, '');

export function buscarClientes(clientes, busca) {
  const q = chave(busca), n = so(busca);
  return clientes
    .filter((c) => !q || chave(c.name).includes(q) || (n.length >= 3 && so(c.phone).includes(n)))
    .sort((a, b) => chave(b.name).startsWith(q) - chave(a.name).startsWith(q) || (a.name || '').localeCompare(b.name || ''));
}
export const mesmoNome = (clientes, nome) => clientes.filter((c) => chave(c.name) === chave(nome));
export const mesmoNumero = (a, b) => so(a) === so(b);

// O atendimento usa sempre o número atual da ficha. Nos antigos, sem ligação com a
// ficha, procura pelo nome, mas só se não houver duas clientes com o mesmo nome.
export function comNumeroDaFicha(atendimentos, clientes) {
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const porNome = new Map();
  clientes.forEach((c) => porNome.set(chave(c.name), porNome.has(chave(c.name)) ? null : c));
  return atendimentos.map((a) => {
    const c = a.clientId ? porId.get(a.clientId) : !a.clientPhone && porNome.get(chave(a.clientName));
    return c?.phone && c.phone !== a.clientPhone ? { ...a, clientPhone: c.phone } : a;
  });
}
export const daCliente = (atendimentos, c, clientes) => {
  const unica = mesmoNome(clientes, c.name).length === 1;
  return atendimentos.filter((a) => (a.clientId ? a.clientId === c.id : unica && chave(a.clientName) === chave(c.name)));
};
