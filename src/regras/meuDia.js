// O que cada pessoa tem para fazer hoje
import { paraMin, semanaDe, somarDias } from '../base/datas.js';

const DIAS_ATRAS = 30; // até quando cobrar um atendimento esquecido
const ordem = (a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime);
const fim = (a) => paraMin(a.startTime) + Number(a.duration || 60);
export const abertos = (l) => l.filter((a) => a.status !== 'completed');

export const jaTerminou = (a, { hoje, min }) => a.date < hoje || (a.date === hoje && fim(a) <= min);
export const jaComecou = (a, { hoje, min }) => a.date < hoje || (a.date === hoje && paraMin(a.startTime) <= min);
export const porConcluir = (l, agora) =>
  abertos(l).filter((a) => a.date >= somarDias(agora.hoje, -DIAS_ATRAS) && jaTerminou(a, agora)).sort((a, b) => ordem(b, a));
export const aSeguir = (l, agora) => abertos(l).filter((a) => a.date === agora.hoje && !jaTerminou(a, agora)).sort(ordem);
export const aConfirmar = (l, agora) =>
  l.filter((a) => (a.status || 'pending') === 'pending' && a.date >= agora.hoje && a.date <= somarDias(agora.hoje, 1) && !jaComecou(a, agora)).sort(ordem);

export function resumoSemana(l, { hoje }) {
  const s = semanaDe(hoje);
  const da = l.filter((a) => a.date >= s.inicio && a.date <= s.fim);
  const feitos = da.length - abertos(da).length;
  return { feitos, faltam: da.length - feitos, total: da.length };
}
export function faltam(a, { min }) {
  const m = paraMin(a.startTime) - min;
  return m <= 0 ? 'Agora' : m < 60 ? `Em ${m} min` : `Em ${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;
}
export const saudacao = (min) => (min < 12 * 60 ? 'Bom dia' : min < 18 * 60 ? 'Boa tarde' : 'Boa noite');
