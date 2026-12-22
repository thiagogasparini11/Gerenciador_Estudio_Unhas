const p2 = (n) => String(n).padStart(2, '0');

export const isoDe = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const dataDe = (iso) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
};
export const hojeISO = () => isoDe(new Date());
export const somarDias = (iso, n) => {
  const d = dataDe(iso);
  d.setDate(d.getDate() + n);
  return isoDe(d);
};
export const dataBR = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
export const dataCurta = (iso) => dataBR(iso).slice(0, 5);
export const diaSemana = (iso, estilo = 'long') =>
  dataDe(iso).toLocaleDateString('pt-BR', { weekday: estilo }).replace('.', '');

export const paraMin = (h) => {
  const [a, b] = (h || '0:0').split(':').map(Number);
  return a * 60 + (b || 0);
};
export const deMin = (t) => `${p2(Math.floor(t / 60) % 24)}:${p2(t % 60)}`;

// Semana de segunda a domingo
export const semanaDe = (iso) => {
  const dia = dataDe(iso).getDay();
  const inicio = somarDias(iso, dia === 0 ? -6 : 1 - dia);
  return { inicio, fim: somarDias(inicio, 6) };
};
export const diasDaSemana = (iso) => {
  const { inicio } = semanaDe(iso);
  return [0, 1, 2, 3, 4, 5, 6].map((i) => somarDias(inicio, i));
};

export function periodoDe(modo, desloc) {
  const h = new Date();
  if (modo === 'semana') {
    const s = semanaDe(somarDias(hojeISO(), desloc * 7));
    return { ...s, nome: desloc === 0 ? 'Esta semana' : desloc === -1 ? 'Semana passada' : 'Semana', curto: dataCurta(s.inicio) };
  }
  const passo = modo === 'mes' ? 1 : 3;
  const mes = (modo === 'mes' ? h.getMonth() : Math.floor(h.getMonth() / 3) * 3) + desloc * passo;
  const ini = new Date(h.getFullYear(), mes, 1, 12);
  const fim = new Date(h.getFullYear(), mes + passo, 0, 12);
  const tri = Math.floor(ini.getMonth() / 3) + 1;
  return {
    inicio: isoDe(ini),
    fim: isoDe(fim),
    nome: modo === 'mes' ? ini.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : `${tri}º trimestre de ${ini.getFullYear()}`,
    curto: modo === 'mes' ? ini.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') : `${tri}º tri`
  };
}
export const noPeriodo = (iso, p) => iso >= p.inicio && iso <= p.fim;
