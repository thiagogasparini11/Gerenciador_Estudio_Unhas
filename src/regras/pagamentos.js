// Pagamento semanal da equipe ao estúdio.
// aberto → informado (ela disse que pagou, um check) → conferido (gerência viu o valor na conta, dois checks)
import { centavos } from '../base/dinheiro.js';
import { dataDe, hojeISO, periodoDe } from '../base/datas.js';
import { fechamentoDe } from './index.js';

export const idPagamento = (prof, periodo) => `${prof.id}_${periodo.inicio}`;

// Se ela concluir mais atendimentos depois de pagar, a diferença aparece em "falta".
export function situacaoPagamento(prof, periodo, atendimentos, pagamentos) {
  const f = fechamentoDe(prof, atendimentos, periodo);
  const reg = pagamentos.find((p) => p.id === idPagamento(prof, periodo) && p.valor > 0) || null;
  const falta = centavos(f.repasse - (reg?.valor || 0));
  const estado = !reg ? 'aberto' : !reg.confirmedAt ? 'informado' : 'conferido';
  return { prof, periodo, f, reg, estado, falta: Math.max(0, falta), aMais: Math.max(0, -falta), recebido: reg?.confirmedAt ? reg.valor : reg?.jaConferido || 0 };
}

export const pagaRepasse = (p) => p.role === 'professional' && p.commissionType !== 'c6';

// Semanas que ela precisa acertar: a passada e, no sábado e domingo, a atual
export function semanasDevendo(prof, atendimentos, pagamentos) {
  const fimDeSemana = [0, 6].includes(dataDe(hojeISO()).getDay());
  return (fimDeSemana ? [-1, 0] : [-1])
    .map((n) => situacaoPagamento(prof, periodoDe('semana', n), atendimentos, pagamentos))
    .filter((s) => s.falta > 0);
}

// Pagamentos que alguém informou e a gerência ainda não conferiu, de qualquer semana
export const aConferir = (equipe, pagamentos) =>
  pagamentos.filter((p) => p.valor > 0 && !p.confirmedAt)
    .map((reg) => ({ reg, prof: equipe.find((x) => x.id === reg.professionalId) }))
    .filter((x) => x.prof)
    .sort((a, b) => a.reg.inicio.localeCompare(b.reg.inicio));

// Gravações
export const informar = (s, u) => ({
  professionalId: s.prof.id, professionalName: s.prof.name, inicio: s.periodo.inicio, fim: s.periodo.fim,
  valor: s.f.repasse, paidAt: new Date().toISOString(), paidBy: u.name, confirmedAt: '', confirmedBy: '',
  // Se uma parte já tinha sido conferida, ela fica guardada e só a diferença espera conferência
  ...(s.reg?.confirmedAt ? { jaConferido: s.reg.valor, jaConferidoEm: s.reg.confirmedAt, jaConferidoPor: s.reg.confirmedBy } : { jaConferido: s.reg?.jaConferido || 0 })
});
export const desfazerAviso = (reg) =>
  reg.jaConferido ? { valor: reg.jaConferido, confirmedAt: reg.jaConferidoEm, confirmedBy: reg.jaConferidoPor } : { valor: 0 };
// Quanto deve aparecer na conta agora
export const esperando = (reg) => centavos(reg.valor - (reg.jaConferido || 0));
export const conferir = (u) => ({ confirmedAt: new Date().toISOString(), confirmedBy: u.name });
