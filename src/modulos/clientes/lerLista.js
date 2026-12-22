// Entende uma lista colada: um nome e um telefone por linha, em qualquer ordem,
// separados por vírgula, traço, espaço ou coluna de planilha.
export const digitos = (t) => {
  let n = String(t || '').replace(/\D/g, '').replace(/^0+/, '');
  if (n.length > 11 && n.startsWith('55')) n = n.slice(2).replace(/^0+/, '');
  return n;
};
export const chave = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const bonito = (n) => (n.length === 11 ? `${n.slice(0, 2)} ${n.slice(2, 7)}-${n.slice(7)}` : n.length === 10 ? `${n.slice(0, 2)} ${n.slice(2, 6)}-${n.slice(6)}` : n);
const TEL = /\+?\(?\d[\d\s().-]{6,}\d/;

export function lerLista(texto, ddd, existentes) {
  const linhas = [];
  texto.split(/\r?\n/).forEach((l) => {
    const t = l.replace(/["\t;|]+/g, ' ').replace(/^\s*(?:\d{1,3}\s*[.)ºª]\s+|[-•*]\s*)/, '').trim();
    if (!t || (/^nome\b/i.test(t) && /telefone|whats|celular|fone/i.test(t))) return;
    const tel = t.match(TEL)?.[0] || '';
    const nome = t.replace(tel, ' ').replace(/\b(telefone|tel|whatsapp|whats|celular|cel|fone|nome)\b\.?\s*:?/gi, ' ').replace(/\s+/g, ' ').replace(/^[\s,:.–-]+|[\s,:.–-]+$/g, '');
    const antes = linhas[linhas.length - 1];
    // telefone sozinho na linha de baixo do nome
    if (!nome && tel && antes && !antes.tel) { antes.tel = tel; return; }
    linhas.push({ nome, tel, original: l.trim() });
  });

  const fones = new Set(existentes.map((c) => digitos(c.phone)).filter(Boolean));
  const nomes = new Map(existentes.map((c) => [chave(c.name), digitos(c.phone)]));
  const r = { novas: [], repetidas: [], revisar: [] };
  linhas.forEach(({ nome, tel, original }) => {
    let n = digitos(tel);
    if (n.length === 8 || n.length === 9) n = ddd + n;
    const k = chave(nome);
    if (!/[a-zà-ú]/i.test(nome)) return r.revisar.push({ original, motivo: 'sem nome' });
    if (/\d{3}/.test(nome) || (n && n.length !== 10 && n.length !== 11)) return r.revisar.push({ original, motivo: 'telefone incompleto' });
    if ((n && fones.has(n)) || (nomes.has(k) && (!n || !nomes.get(k)))) return r.repetidas.push(nome);
    if (n) fones.add(n);
    nomes.set(k, n);
    r.novas.push({ name: nome, phone: bonito(n) });
  });
  return r;
}
