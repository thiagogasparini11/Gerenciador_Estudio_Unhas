// Quem pode ver e fazer o quê. Toda regra de acesso mora aqui.
const ehGerente = (u) => u.role === 'master';
const ehDona = (u) => u.id === 'yasmine';
const ehRecepcao = (u) => u.role === 'reception';

export const pode = {
  atende: (u) => u.role === 'professional',
  verFinanceiro: (u) => ehGerente(u) || ehDona(u),
  verEquipe: (u) => ehGerente(u) || ehDona(u) || ehRecepcao(u),
  verValores: (u) => !ehRecepcao(u), // no desempenho
  gerirCadastros: (u) => ehGerente(u) || ehDona(u),
  agendarParaTodas: (u) => ehGerente(u) || ehDona(u) || ehRecepcao(u),
  editar: (u, at) => ehGerente(u) || ehDona(u) || ehRecepcao(u) || at.professionalId === u.id
};
