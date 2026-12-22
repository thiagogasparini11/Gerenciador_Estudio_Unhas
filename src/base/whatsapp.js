// Abre a conversa pelo wa.me com a mensagem pronta. Quem envia é a pessoa.
export function linkWhats(telefone, texto) {
  let n = String(telefone || '').replace(/\D/g, '');
  if (n && n.length <= 11) n = '55' + n;
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
}
