// Banco de mentira, em memória: mesmas funções do bancoFirebase, com dados fictícios.
// Recarregar a página volta tudo ao começo.
import { montarServicos } from '../regras/servicos.js';
import { precoDe, fimDe } from '../regras/index.js';
import { montarEquipe } from '../regras/equipe.js';
import { dataDe, hojeISO, paraMin, semanaDe, somarDias } from './datas.js';

export const DEMO = true;

const nomes = ['Ana Paula Reis', 'Beatriz Moura', 'Camila Duarte', 'Débora Lins', 'Elaine Prado', 'Fernanda Sá', 'Helena Costa', 'Isabela Nunes', 'Juliana Alves', 'Karina Melo', 'Letícia Braga', 'Mariana Rocha', 'Natália Dias', 'Patrícia Gomes', 'Renata Lima', 'Sabrina Teles'];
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
  for (let d = 0; d < 42; d++) {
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
        if (!duploAmanha && !almoco && sorte(10) < (longe ? 3 : 7)) add(p, dia, h, serv, clients[sorte(clients.length)]);
        t += serv.duration + 30 * sorte(2);
      }
    });
  }
  // Atendimento duplo de amanhã às 14h: Daiane nos pés, Danielle nas mãos
  const am = somarDias(hoje, 1), cli = clients[6];
  add(equipe.find((p) => p.id === 'daiane'), am, '14:00', por('pe_esmaltacao_gel'), cli, { pairId: 'par_demo', status: 'pending' });
  add(equipe.find((p) => p.id === 'danielle'), am, '14:00', por('mao_esmaltacao_gel'), cli, { pairId: 'par_demo', status: 'pending' });
  return lista;
}

const dados = {
  clients, appointments: gerar(), services: [], staff: [], settings: [],
  blocks: [0, 1, 2, 3].map((n) => ({ id: `b${n}`, date: somarDias(hojeISO(), n), professionalId: 'gabriela', startTime: '12:00', endTime: '13:00', reason: 'Almoço' }))
};
const ouvintes = {};
const emitir = (nome) => (ouvintes[nome] || []).forEach((f) => f([...dados[nome]]));
let seq = 0;

export const banco = {
  ouvir(nome, f) {
    (ouvintes[nome] ||= []).push(f);
    f([...dados[nome]]);
    return () => { ouvintes[nome] = ouvintes[nome].filter((x) => x !== f); };
  },
  async criar(nome, itens) {
    const novos = itens.map((x) => ({ ...x, id: `n${seq++}` }));
    dados[nome] = [...dados[nome], ...novos];
    emitir(nome);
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
  }
};
