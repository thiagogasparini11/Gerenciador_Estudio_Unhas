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
export const msgCancelamento = (h) =>
  `Olá, ${h.clientName}! 💖\nAqui é do *${ESTUDIO}*. Vi que seu horário de ${dataBR(h.date)} às ${h.startTime} (${h.serviceName}) foi desmarcado.\n\n` +
  `Aconteceu alguma coisa? Se quiser, encontro outro horário para você.`;
export const msgSaudade = (c) =>
  `Olá, ${c.name}! 💖\nAqui é do *${ESTUDIO}*. Faz um tempinho que você não aparece, e estamos com saudade.\n\nQuer que eu veja um horário para você?`;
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

export const msgCobranca = (prof, f, p, pago = 0, falta = f.repasse) =>
  `Oi, ${prof.name}! Fechamento da semana de ${dataCurta(p.inicio)} a ${dataCurta(p.fim)}:\n\n` +
  `• Atendimentos: ${f.qtd}\n• Total: ${reais(f.bruto)}\n• Estúdio (50%): ${reais(f.repasse)}\n` +
  (pago ? `• Já pago: ${reais(pago)}\n` : '') +
  `\nFalta pagar: *${reais(falta)}*. Quando fizer, avise no sistema, em Desempenho.`;

export const msgResumoGerencia = (linhas, p) =>
  `*Fechamento da semana, ${dataCurta(p.inicio)} a ${dataCurta(p.fim)}*\n\n` +
  linhas.map((s) =>
    s.falta > 0 ? `• ${s.prof.name} tem que pagar *${reais(s.falta)}* (fez ${reais(s.f.bruto)}${s.reg ? `, já pagou ${reais(s.reg.valor)}` : ''})`
    : s.estado === 'conferido' ? `• ${s.prof.name} pagou ${reais(s.reg.valor)} ✅ conferido`
    : s.estado === 'informado' ? `• ${s.prof.name} informou que pagou ${reais(s.reg.valor - (s.reg.jaConferido || 0))}, falta conferir`
    : `• ${s.prof.name} não tem valor a pagar`).join('\n') +
  `\n\nAinda falta receber: *${reais(linhas.reduce((t, s) => t + s.falta, 0))}*`;

export const msgCompra = ({ itens, pedidos }, qtdTexto) =>
  `🛒 *Lista de compras, ${ESTUDIO}*\n` +
  (itens.length ? '\n*Estoque acabando*\n' + itens.map((i) => `• ${i.name}: comprar ${qtdTexto(i.comprar, i.unit)}`).join('\n') + '\n' : '') +
  (pedidos.length ? '\n*Pedidos da equipe*\n' + pedidos.map((p) => `• ${p.text} (${p.userName})`).join('\n') : '');

export const msgAcesso = (p, email, senha) =>
  `Oi, ${p.name}! Seu acesso ao sistema do *${ESTUDIO}*:\n\n🔗 ${window.location.origin}\n📧 ${email}\n🔑 Senha provisória: ${senha}\n\nNo primeiro acesso você escolhe a sua senha.`;
