import { hojeISO, somarDias } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { agrupar } from '../../regras/index.js';

// Número do sininho.
// Profissional: atendimentos dela de hoje e amanhã ainda não concluídos.
// Gerência e agendamento: clientes de hoje e amanhã que ainda não receberam lembrete.
export function contarPendencias({ atendimentos, usuario }) {
  const hoje = hojeISO(), amanha = somarDias(hoje, 1);
  const l = atendimentos.filter((a) => (a.date === hoje || a.date === amanha) && a.status !== 'completed');
  if (pode.atende(usuario)) return l.filter((a) => a.professionalId === usuario.id).length;
  return agrupar(l).filter((g) => !g[0].reminderSent && g[0].status !== 'confirmed').length;
}
