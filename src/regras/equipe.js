// Equipe padrão. O que for salvo no banco (nome, foto, telefone) vale por cima.
// commissionType: 'repasse50' (Daiane, Danielle, Gabriela) ou 'c6' (Yasmine).
// Quem pode entrar fica em "acessos", criado em Minha conta > Equipe.
const PADRAO = [
  { id: 'thiago', name: 'Thiago', role: 'master', color: '#231F20' },
  { id: 'larissa', name: 'Larissa', role: 'reception', color: '#8E6C88' },
  { id: 'daiane', name: 'Daiane', initials: 'DA', role: 'professional', commissionType: 'repasse50', color: '#D9777B' },
  { id: 'danielle', name: 'Danielle', initials: 'DN', role: 'professional', commissionType: 'repasse50', color: '#A8505F' },
  { id: 'gabriela', name: 'Gabriela', role: 'professional', commissionType: 'repasse50', color: '#6D6875' },
  { id: 'yasmine', name: 'Yasmine', role: 'professional', commissionType: 'c6', color: '#B9844F' }
];

export const FUNCAO = { master: 'Gerente geral', reception: 'Agendamento', professional: 'Profissional' };
export const funcaoDe = (p) => (p.id === 'yasmine' ? 'Dona do estúdio' : FUNCAO[p.role]);

export function montarEquipe(salvos = []) {
  const padrao = PADRAO.map((p) => ({ ...p, ...salvos.find((s) => s.id === p.id) }));
  const novas = salvos.filter((s) => s.role && !PADRAO.some((p) => p.id === s.id));
  return [...padrao, ...novas];
}
