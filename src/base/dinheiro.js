export const reais = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
// Arredonda em centavos para as somas fecharem
export const centavos = (v) => Math.round((Number(v || 0) + Number.EPSILON) * 100) / 100;
