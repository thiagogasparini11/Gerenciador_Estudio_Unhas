// Quem pode ver e fazer o quê. Toda regra de acesso mora aqui.
const ehGerente = (u) => u.role === 'master';
const ehDona = (u) => u.id === 'yasmine';
const ehRecepcao = (u) => u.role === 'reception';

// O que cada um baixa do banco. Precisa combinar com o arquivo firestore.rules.
export function leitura(nome, id) {
  const gestao = id === 'thiago' || id === 'yasmine';
  if (nome === 'acessos') return gestao ? {} : null;
  if (nome === 'payments') return gestao ? {} : id === 'larissa' ? null : { soDe: id };
  if (nome === 'history') return gestao || id === 'larissa' ? { recentes: 300 } : null;
  if (nome === 'stockMoves') return { recentes: 200 };
  return {};
}

export const pode = {
  atende: (u) => u.role === 'professional',
  verFinanceiro: (u) => ehGerente(u) || ehDona(u),
  verEquipe: (u) => ehGerente(u) || ehDona(u) || ehRecepcao(u),
  verValores: (u) => !ehRecepcao(u), // no desempenho
  gerirCadastros: (u) => ehGerente(u) || ehDona(u),
  registrarCompra: (u) => ehGerente(u) || ehDona(u) || ehRecepcao(u),
  verHistorico: (u) => ehGerente(u) || ehDona(u) || ehRecepcao(u),
  // Toda a equipe mexe na agenda de todas. Só muda como o formulário abre:
  // para as profissionais, o nome já vem fechado, com a opção de trocar.
  escolheProfissional: (u) => ehGerente(u) || ehDona(u) || ehRecepcao(u),
  // Valor, conclusão e reabertura mexem no faturamento: só a própria e a gestão
  mexerNoValor: (u, at) => ehGerente(u) || ehDona(u) || ehRecepcao(u) || at.professionalId === u.id
};
