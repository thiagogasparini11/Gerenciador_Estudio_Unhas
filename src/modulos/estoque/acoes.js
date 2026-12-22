// Gravações do estoque. Toda entrada e saída registra quem fez e quando.
export const movimento = (item, type, qty, u) => ({ itemId: item.id, itemName: item.name, type, qty, userId: u.id, userName: u.name, at: new Date().toISOString() });

export async function movimentar({ gravar, avisar, usuario }, item, type, qty) {
  const delta = type === 'saida' ? -qty : qty;
  const idMov = await gravar((b) => b.somar('stockItems', item.id, 'quantity', delta, { nome: 'stockMoves', dados: movimento(item, type, qty, usuario) }));
  if (!idMov) return false;
  avisar(`${type === 'saida' ? 'Você retirou' : 'Você adicionou'} ${qty} ${item.name}`, false, () =>
    gravar((b) => b.lote([
      { fazer: 'somar', nome: 'stockItems', id: item.id, campo: 'quantity', valor: -delta },
      { fazer: 'apagar', nome: 'stockMoves', id: idMov }
    ]), 'Desfeito'));
  return true;
}
