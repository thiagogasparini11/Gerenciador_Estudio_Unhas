// Banco de mentira, em memória: mesmas funções do bancoFirebase, com dados fictícios.
// Recarregar a página volta tudo ao começo.
import { montarServicos } from '../regras/servicos.js';
import { conferir, idPagamento, informar, situacaoPagamento } from '../regras/pagamentos.js';
import { precoDe, fimDe } from '../regras/index.js';
import { montarEquipe } from '../regras/equipe.js';
import { ITENS_INICIAIS } from '../regras/estoque.js';
import { dataDe, hojeISO, paraMin, periodoDe, semanaDe, somarDias } from './datas.js';

export const DEMO = true;

let avisarConta = () => {};
export const conta = {
  ouvir: (f) => { avisarConta = f; f(null); return () => {}; },
  entrarComo: (id) => avisarConta({ id, uid: `u_${id}`, provisoria: false }),
  sair: async () => avisarConta(null),
  trocarSenha: async () => {},
  criarAcesso: async (staffId, email) => { await banco.criar('acessos', [{ staffId, email, provisoria: true }]); }
};

const nomes = ['Ana Paula Reis', 'Beatriz Moura', 'Camila Duarte', 'Débora Lins', 'Elaine Prado', 'Fernanda Sá', 'Helena Costa', 'Isabela Nunes', 'Juliana Alves', 'Karina Melo', 'Letícia Braga', 'Mariana Rocha', 'Natália Dias', 'Patrícia Gomes', 'Renata Lima', 'Sabrina Teles', 'Tatiane Freitas', 'Vanessa Prado'];
const clients = nomes.map((name, i) => ({ id: `c${i}`, name, phone: `17 00000-00${String(i + 10)}` }));

function gerar() {
  const servicos = montarServicos();
  const equipe = montarEquipe().filter((p) => p.role === 'professional');
  let s = 7;
  const sorte = (n) => ((s = (s * 48271) % 2147483647) % n);
  const hoje = hojeISO();
  const agora = new Date().getHours() * 60 + new Date().getMinutes();
  const lista = [];
  const por = (id) => servicos.find((x) => x.id === id);
  const add = (prof, date, startTime, serv, cli, extra = {}) => {
    const price = precoDe(serv, prof);
    const extraPrice = sorte(6) === 0 ? 20 : 0;
    const passou = date < hoje || (date === hoje && paraMin(startTime) + serv.duration <= agora);
    lista.push({
      id: `a${lista.length}`, date, startTime, endTime: fimDe(startTime, serv.duration), duration: serv.duration,
      professionalId: prof.id, professionalName: prof.name, serviceId: serv.id, serviceName: serv.name,
      price, extraPrice, extraDescription: extraPrice ? 'Arte' : '', totalPrice: price + extraPrice,
      clientName: cli.name, clientPhone: cli.phone, notes: '', pairId: '', reminderSent: false, staffNotified: false,
      status: passou ? 'completed' : sorte(3) === 0 ? 'confirmed' : 'pending',
      ...(prof.commissionType === 'c6' ? { paymentMethod: passou ? ['pix', 'credit', 'debit', 'cash', 'credit'][sorte(5)] : '' } : {}), ...extra
    });
  };
  const inicio = somarDias(semanaDe(hoje).inicio, -28);
  for (let d = 0; d < 63; d++) {
    const dia = somarDias(inicio, d);
    if (dataDe(dia).getDay() === 0) continue;
    const longe = dia > somarDias(hoje, 3);
    equipe.forEach((p, k) => {
      let t = 9 * 60 + (k % 2) * 30;
      while (t < 17 * 60) {
        const serv = servicos.filter((x) => x.duration > 30)[sorte(10)];
        const h = `${String(Math.floor(t / 60)).padStart(2, '0')}:${t % 60 ? '30' : '00'}`;
        const duploAmanha = dia === somarDias(hoje, 1) && (p.id === 'daiane' || p.id === 'danielle') && t < 15.5 * 60 && t + serv.duration > 14 * 60;
        const almoco = p.id === 'gabriela' && t < 780 && t + serv.duration > 720;
        if (!duploAmanha && !almoco && sorte(10) < (longe ? 3 : 7)) add(p, dia, h, serv, clients[sorte(16)]);
        t += serv.duration + 30 * sorte(2);
      }
    });
  }
  // O último que terminou hoje fica sem concluir, para mostrar o lembrete
  equipe.forEach((p) => { const u = lista.filter((a) => a.professionalId === p.id && a.date === hoje && a.status === 'completed').pop(); if (u) u.status = 'confirmed'; });
  // Duas clientes que não vêm há um tempo
  [[16, 47], [17, 95]].forEach(([c, dias]) => [0, 21, 45].forEach((mais) => add(equipe[c - 16], somarDias(hoje, -dias - mais), '10:00', por('mao_esmaltacao_gel'), clients[c])));
  // Atendimento duplo de amanhã às 14h: Daiane nos pés, Danielle nas mãos
  const am = somarDias(hoje, 1), cli = clients[6];
  add(equipe.find((p) => p.id === 'daiane'), am, '14:00', por('pe_esmaltacao_gel'), cli, { pairId: 'par_demo', status: 'pending' });
  add(equipe.find((p) => p.id === 'danielle'), am, '14:00', por('mao_esmaltacao_gel'), cli, { pairId: 'par_demo', status: 'pending' });
  return lista;
}

// Semanas antigas conferidas. Na passada, uma de cada jeito.
function pagamentosDemo() {
  const equipe = montarEquipe();
  const novo = (id, n, conf) => {
    const prof = equipe.find((p) => p.id === id), periodo = periodoDe('semana', n);
    const s = situacaoPagamento(prof, periodo, dados.appointments, []);
    return { id: idPagamento(prof, periodo), ...informar(s, prof), ...(conf ? conferir({ name: 'Thiago' }) : {}) };
  };
  return [...[-4, -3, -2].flatMap((n) => ['daiane', 'danielle', 'gabriela'].map((id) => novo(id, n, true))), novo('daiane', -1, true), novo('danielle', -1, false)];
}

function estoqueDemo() {
  const ha = (dias, h) => new Date(Date.now() - dias * 864e5 - h * 36e5).toISOString();
  const qtd = [5, 1, 3, 6, 2, 0, 7, 4];
  const stockItems = ITENS_INICIAIS.map((i, k) => ({ ...i, quantity: qtd[k] }));
  const mov = (id, itemName, type, qty, userId, userName, at) => ({ id, itemId: stockItems.find((i) => i.name === itemName).id, itemName, type, qty, userId, userName, at });
  return {
    stockItems,
    stockMoves: [
      mov('m1', 'Top coat', 'saida', 1, 'danielle', 'Danielle', ha(0, 1)), mov('m2', 'Álcool isopropílico', 'saida', 1, 'daiane', 'Daiane', ha(1, 2)),
      mov('m3', 'Luvas', 'saida', 1, 'gabriela', 'Gabriela', ha(1, 4)), mov('m4', 'Lixas', 'entrada', 5, 'larissa', 'Larissa', ha(3, 0))
    ],
    stockRequests: [
      { id: 'p1', text: 'Esmalte roxo', userId: 'daiane', userName: 'Daiane', at: ha(1, 1), status: 'aberto' },
      { id: 'p2', text: 'Esmalte vermelho vivo', userId: 'gabriela', userName: 'Gabriela', at: ha(2, 1), status: 'aberto' }
    ],
    settings: [{ id: 'estoque', proximaCompra: somarDias(hojeISO(), 2) }]
  };
}

const dados = {
  clients, appointments: gerar(), services: [], staff: [], settings: [],
  blocks: [0, 1, 2, 3].map((n) => ({ id: `b${n}`, date: somarDias(hojeISO(), n), professionalId: 'gabriela', startTime: '12:00', endTime: '13:00', reason: 'Almoço' }))
};
Object.assign(dados, estoqueDemo(), { payments: pagamentosDemo() });
dados.acessos = montarEquipe().map((p) => ({ id: `u_${p.id}`, staffId: p.id, email: `${p.id}@exemplo.com`, provisoria: false }));
const ha = (h) => new Date(Date.now() - h * 36e5).toISOString();
dados.history = [
  { id: 'h1', at: ha(1), acao: 'cancelou', userId: 'daiane', userName: 'Daiane', professionalId: 'daiane', professionalName: 'Daiane', clientName: 'Beatriz Moura', clientPhone: '17 00000-0011', serviceName: 'Manutenção', date: somarDias(hojeISO(), 1), startTime: '10:00' },
  { id: 'h2', at: ha(3), acao: 'remarcou', userId: 'danielle', userName: 'Danielle', professionalId: 'daiane', professionalName: 'Daiane', clientName: 'Camila Duarte', clientPhone: '17 00000-0012', serviceName: 'Spa', date: hojeISO(), startTime: '15:00', para: { date: somarDias(hojeISO(), 2), startTime: '09:00', professionalName: 'Daiane' } },
  { id: 'h3', at: ha(27), acao: 'cancelou', userId: 'gabriela', userName: 'Gabriela', professionalId: 'gabriela', professionalName: 'Gabriela', clientName: 'Renata Lima', clientPhone: '17 00000-0024', serviceName: 'Pé Normal', date: hojeISO(), startTime: '16:00', motivo: 'Ficou doente, remarca semana que vem', contatoPor: 'Larissa', contatoEm: ha(25) }
];
const ouvintes = {};
const emitir = (nome) => (ouvintes[nome] || []).forEach((f) => f([...dados[nome]]));
let seq = 0;

export const banco = {
  ouvir(nome, f) {
    (ouvintes[nome] ||= []).push(f);
    f([...dados[nome]]);
    return () => { ouvintes[nome] = ouvintes[nome].filter((x) => x !== f); };
  },
  async criar(nome, itens, passos = []) {
    const novos = itens.map((x) => ({ ...x, id: `n${seq++}` }));
    dados[nome] = [...dados[nome], ...novos];
    emitir(nome);
    for (const p of passos) await banco.criar(p.nome, [p.dados]);
    return novos;
  },
  async salvar(nome, id, mud) {
    const existe = dados[nome].some((x) => x.id === id);
    dados[nome] = existe ? dados[nome].map((x) => (x.id === id ? { ...x, ...mud } : x)) : [...dados[nome], { ...mud, id }];
    emitir(nome);
  },
  async atualizar(nome, ids, mud) {
    dados[nome] = dados[nome].map((x) => (ids.includes(x.id) ? { ...x, ...mud } : x));
    emitir(nome);
  },
  async apagar(nome, ids) {
    dados[nome] = dados[nome].filter((x) => !ids.includes(x.id));
    emitir(nome);
  },
  async somar(nome, id, campo, delta, registro) {
    const novo = Number(dados[nome].find((x) => x.id === id)?.[campo] || 0) + delta;
    if (novo < 0) throw new Error('não há quantidade suficiente');
    await banco.atualizar(nome, [id], { [campo]: novo });
    return (await banco.criar(registro.nome, [registro.dados]))[0].id;
  },
  async lote(passos) {
    for (const { fazer, nome, id, campo, valor, dados: d } of passos) {
      if (fazer === 'somar') await banco.atualizar(nome, [id], { [campo]: Number(dados[nome].find((x) => x.id === id)[campo] || 0) + valor });
      if (fazer === 'atualizar') await banco.atualizar(nome, [id], d);
      if (fazer === 'salvar') id ? await banco.salvar(nome, id, d) : await banco.criar(nome, [d]);
      if (fazer === 'apagar') await banco.apagar(nome, [id]);
    }
  }
};
