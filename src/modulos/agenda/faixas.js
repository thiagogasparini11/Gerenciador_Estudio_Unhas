// Quando dois atendimentos se sobrepõem, divide a coluna para os dois aparecerem
import { paraMin } from '../../base/datas.js';
export function emFaixas(lista) {
  const itens = [...lista].sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((a) => ({ a, ini: paraMin(a.startTime), fim: paraMin(a.startTime) + Number(a.duration || 60) }));
  let grupo = [], limite = -1;
  const fechar = () => { const n = Math.max(...grupo.map((g) => g.i)) + 1; grupo.forEach((g) => { g.n = n; }); };
  itens.forEach((it) => {
    if (it.ini >= limite && grupo.length) { fechar(); grupo = []; }
    const usados = grupo.filter((g) => g.fim > it.ini).map((g) => g.i);
    it.i = 0;
    while (usados.includes(it.i)) it.i++;
    grupo.push(it);
    limite = Math.max(limite, it.fim);
  });
  if (grupo.length) fechar();
  return itens;
}
