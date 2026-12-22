// Equipe padrão. O que for salvo no banco (nome, foto, telefone, senha) vale por cima.
// commissionType: 'repasse50' (Daiane, Danielle, Gabriela) ou 'c6' (Yasmine).
// As senhas são só do modo teste e saem daqui com o Firebase Authentication.
const PADRAO = [
  { id: 'thiago', name: 'Thiago', role: 'master', email: 'thiago@inspirese.com.br', password: '123', color: '#231F20' },
  { id: 'larissa', name: 'Larissa', role: 'reception', email: 'larissa@inspirese.com.br', password: '123', color: '#8E6C88' },
  { id: 'daiane', name: 'Daiane', initials: 'DA', role: 'professional', commissionType: 'repasse50', email: 'daiane@inspirese.com.br', password: '123', color: '#D9777B' },
  { id: 'danielle', name: 'Danielle', initials: 'DN', role: 'professional', commissionType: 'repasse50', email: 'danielle@inspirese.com.br', password: '123', color: '#A8505F' },
  { id: 'gabriela', name: 'Gabriela', role: 'professional', commissionType: 'repasse50', email: 'gabriela@inspirese.com.br', password: '123', color: '#6D6875' },
  { id: 'yasmine', name: 'Yasmine', role: 'professional', commissionType: 'c6', email: 'yasmine@inspirese.com.br', password: '123', color: '#B9844F' }
];

export const FUNCAO = { master: 'Gerente geral', reception: 'Agendamento', professional: 'Profissional' };
export const funcaoDe = (p) => (p.id === 'yasmine' ? 'Dona do estúdio' : FUNCAO[p.role]);

export function montarEquipe(salvos = []) {
  const padrao = PADRAO.map((p) => ({ ...p, ...salvos.find((s) => s.id === p.id) }));
  const novas = salvos.filter((s) => s.role && !PADRAO.some((p) => p.id === s.id));
  return [...padrao, ...novas];
}
