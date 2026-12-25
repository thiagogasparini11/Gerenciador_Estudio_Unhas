// Histórico da agenda: quem mexeu, quando e em qual atendimento.
// O registro é gravado junto com a mudança: ou entram os dois, ou nenhum.
const junta = (l, campo) => [...new Set(l.map((x) => x[campo]).filter(Boolean))].join(' e ');

export const ACAO = {
  marcou: 'marcou', remarcou: 'remarcou', cancelou: 'cancelou', confirmou: 'confirmou a presença', desfez: 'desfez a confirmação',
  valor: 'mudou o valor', concluiu: 'concluiu', reabriu: 'reabriu', bloqueou: 'bloqueou horário', liberou: 'liberou horário'
};

export const registroDe = (acao, itens, usuario, extra = {}) => ({
  at: new Date().toISOString(), acao, userId: usuario.id, userName: usuario.name,
  professionalId: itens[0].professionalId, professionalName: junta(itens, 'professionalName'),
  clientName: itens[0].clientName || '', clientPhone: itens[0].clientPhone || '',
  serviceName: junta(itens, 'serviceName') || itens[0].reason || '',
  date: itens[0].date, startTime: itens[0].startTime, ...extra
});
export const passoHistorico = (...args) => ({ fazer: 'salvar', nome: 'history', dados: registroDe(...args) });

// Muda atendimentos e registra, tudo junto
export const mudarRegistrando = (banco, itens, mudancas, acao, usuario, extra) =>
  banco.lote([...itens.map((x) => ({ fazer: 'atualizar', nome: 'appointments', id: x.id, dados: mudancas })), passoHistorico(acao, itens, usuario, extra)]);

// Cancelamentos em que ninguém falou com a cliente ainda
export const faltaContato = (historico) => historico.filter((h) => h.acao === 'cancelou' && !h.contatoEm);
