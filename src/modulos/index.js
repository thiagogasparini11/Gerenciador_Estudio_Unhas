// LISTA DE MÓDULOS. A barra de baixo é montada a partir daqui.
// Para criar um módulo novo (ex.: estoque): crie a pasta e acrescente uma linha.
import { CalendarDays, ChartNoAxesColumn, Users, Wallet } from 'lucide-react';
import { pode } from '../base/permissoes.js';
import Agenda from './agenda/Agenda.jsx';
import Clientes from './clientes/Clientes.jsx';
import Desempenho from './desempenho/Desempenho.jsx';
import Financeiro from './financeiro/Financeiro.jsx';

const todos = () => true;
export const MODULOS = [
  { id: 'agenda', nome: 'Agenda', Icone: CalendarDays, Tela: Agenda, ve: todos },
  { id: 'clientes', nome: 'Clientes', Icone: Users, Tela: Clientes, ve: todos },
  { id: 'desempenho', nome: 'Desempenho', Icone: ChartNoAxesColumn, Tela: Desempenho, ve: todos },
  { id: 'financeiro', nome: 'Financeiro', Icone: Wallet, Tela: Financeiro, ve: pode.verFinanceiro }
];
