// Todos os textos de WhatsApp do sistema
import { ESTUDIO } from '../base/config.js';
import { dataBR, dataCurta, diaSemana, hojeISO, somarDias } from '../base/datas.js';
import { reais } from '../base/dinheiro.js';

const quando = (iso) =>
  iso === hojeISO() ? 'hoje' : iso === somarDias(hojeISO(), 1) ? 'amanhã' : `${diaSemana(iso)}, dia ${dataCurta(iso)},`;

export const msgCliente = (grupo) => {
  const a = grupo[0];
  return `Olá, ${a.clientName}! 💖\nPassando para lembrar que ${quando(a.date)} você tem horário no *${ESTUDIO}*:\n\n` +
    `📅 ${dataBR(a.date)} às *${a.startTime}*\n` +
    grupo.map((x) => `💅 ${x.serviceName} com ${x.professionalName}`).join('\n') +
    `\n\nEstá tudo certo para você?`;
};
export const msgNovoAtendimento = (a, grupo) => {
  const par = grupo.find((x) => x.id !== a.id);
  return `Oi, ${a.professionalName}! Você tem cliente ${quando(a.date)} às *${a.startTime}*:\n\n` +
    `👤 ${a.clientName}\n💅 ${a.serviceName}\n📅 ${dataBR(a.date)}, das ${a.startTime} às ${a.endTime}` +
    (par ? `\n👯 Atendimento duplo com ${par.professionalName} (${par.serviceName})` : '') +
    (a.notes ? `\n📝 ${a.notes}` : '');
};
export const msgAgendaDoDia = (prof, data, lista) =>
  `Oi, ${prof.name}! Sua agenda de ${quando(data).replace(/,$/, '')}:\n\n` +
  lista.map((a) => `• *${a.startTime}* ${a.clientName}, ${a.serviceName}`).join('\n');

export const msgCobranca = (prof, f, p) =>
  `Oi, ${prof.name}! Fechamento da semana de ${dataCurta(p.inicio)} a ${dataCurta(p.fim)}:\n\n` +
  `• Atendimentos: ${f.qtd}\n• Total: ${reais(f.bruto)}\n• A pagar ao estúdio (50%): *${reais(f.repasse)}*`;

export const msgResumoGerencia = (linhas, p) =>
  `*Fechamento da semana, ${dataCurta(p.inicio)} a ${dataCurta(p.fim)}*\n\n` +
  linhas.map(({ prof, f }) => `• ${prof.name} tem que pagar *${reais(f.repasse)}* dos ${reais(f.bruto)} que fez`).join('\n') +
  `\n\nTotal a receber: *${reais(linhas.reduce((s, l) => s + l.f.repasse, 0))}*`;
