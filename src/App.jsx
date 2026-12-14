import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Calendar,
  Users,
  Plus,
  BarChart3,
  Wallet,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  X,
  Search,
  Upload,
  UserPlus,
  Trash2,
  Lock,
  MessageCircle,
  Ban,
  UserCheck,
  Layers,
  Repeat,
  Send,
  Copy,
  Filter,
  ArrowDownCircle,
  ArrowUpCircle,
  LogOut,
  KeyRound,
  Mail,
  Eye,
  EyeOff,
} from 'lucide-react';

// ============================================================================
// CONFIGURAÇÃO DO FIREBASE (PROJETO OFICIAL INSPIRE-SE ESTÚDIO)
// ============================================================================
const firebaseConfig = {
  apiKey: 'AIzaSyBGXZU6CUIISP3PQ440B7PuGy6KcohVsQ',
  authDomain: 'inspirese-estudio.firebaseapp.com',
  projectId: 'inspirese-estudio',
  storageBucket: 'inspirese-estudio.firebasestorage.app',
  messagingSenderId: '342613772153',
  appId: '1:342613772153:web:8fdc6f007662adf4cbd1a8',
  measurementId: 'G-XZ2K7SY471',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'inspire-se-esmalteria';

// ============================================================================
// DADOS FIXOS DA EQUIPE, LOGINS INICIAIS E CATÁLOGO DE SERVIÇOS
// ============================================================================
const DEFAULT_USERS = [
  {
    id: 'thiago',
    name: 'Thiago Guimarães',
    shortName: 'Thiago',
    role: 'master',
    roleLabel: 'Gestor Master',
    email: 'thiago@inspirese.com.br',
    password: '123',
  },
  {
    id: 'larissa',
    name: 'Larissa Salomão',
    shortName: 'Larissa',
    role: 'reception',
    roleLabel: 'Agendamentos / Recepção',
    email: 'larissa@inspirese.com.br',
    password: '123',
  },
  {
    id: 'daiane',
    name: 'Daiane Concilio',
    shortName: 'Daiane',
    role: 'professional',
    roleLabel: 'Profissional',
    email: 'daiane@inspirese.com.br',
    password: '123',
  },
  {
    id: 'danielle',
    name: 'Danielle Martins',
    shortName: 'Danielle',
    role: 'professional',
    roleLabel: 'Profissional',
    email: 'danielle@inspirese.com.br',
    password: '123',
  },
  {
    id: 'gabriela',
    name: 'Gabriela Mendonça dos Santos',
    shortName: 'Gabriela',
    role: 'professional',
    roleLabel: 'Profissional',
    email: 'gabriela@inspirese.com.br',
    password: '123',
  },
  {
    id: 'yasmine',
    name: 'Yasmine Salomão Moreira',
    shortName: 'Yasmine',
    role: 'professional',
    roleLabel: 'Profissional',
    email: 'yasmine@inspirese.com.br',
    password: '123',
  },
];

const PROFESSIONALS = [
  {
    id: 'daiane',
    name: 'Daiane Concilio',
    shortName: 'Daiane',
    avatarBg: 'bg-[#FADADD] text-[#231F20]',
    dotColor: '#D88C9A',
  },
  {
    id: 'danielle',
    name: 'Danielle Martins',
    shortName: 'Danielle',
    avatarBg: 'bg-[#231F20] text-[#FADADD]',
    dotColor: '#231F20',
  },
  {
    id: 'gabriela',
    name: 'Gabriela Mendonça dos Santos',
    shortName: 'Gabriela',
    avatarBg: 'bg-rose-200 text-[#231F20]',
    dotColor: '#E11D48',
  },
  {
    id: 'yasmine',
    name: 'Yasmine Salomão Moreira',
    shortName: 'Yasmine',
    avatarBg: 'bg-amber-200 text-[#231F20]',
    dotColor: '#D97706',
  },
];

const DEFAULT_SERVICES = [
  { id: 'srv-1', name: 'Alongamento', price: 265, duration: 180 },
  { id: 'srv-2', name: 'Alongamento Individual', price: 15, duration: 15 },
  { id: 'srv-3', name: 'Base Rubber', price: 135, duration: 120 },
  { id: 'srv-4', name: 'Lente de Contato', price: 190, duration: 150 },
  { id: 'srv-5', name: 'Manutenção', price: 165, duration: 150 },
  { id: 'srv-6', name: 'Mão Esmaltação em Gel', price: 115, duration: 90 },
  { id: 'srv-7', name: 'Pé Esmaltação em Gel', price: 95, duration: 60 },
  { id: 'srv-8', name: 'Pé Normal', price: 50, duration: 60 },
  { id: 'srv-9', name: 'Spa', price: 110, duration: 60 },
  {
    id: 'srv-10',
    name: 'Spa dos Pés com Esmaltação em Gel',
    price: 165,
    duration: 90,
  },
];

const EXPENSE_CATEGORIES = [
  'Energia (CPFL)',
  'Insumos & Materiais',
  'Aluguel & Condomínio',
  'Internet & Água',
  'Limpeza & Café',
  'Outros',
];

// ============================================================================
// CONSTANTES DA GRADE HORÁRIA (05:00 ÀS 22:00)
// ============================================================================
const START_HOUR_MINUTES = 5 * 60; // 05:00
const END_HOUR_MINUTES = 22 * 60; // 22:00
const CORE_START_MINUTES = 6 * 60; // 06:00
const CORE_END_MINUTES = 21 * 60; // 21:00
const PIXELS_PER_MINUTE = 1.35;
const TOTAL_GRID_MINUTES = END_HOUR_MINUTES - START_HOUR_MINUTES;

const HOUR_TICKS = [];
for (let m = START_HOUR_MINUTES; m <= END_HOUR_MINUTES; m += 30) {
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  HOUR_TICKS.push({
    minutes: m,
    label: `${hh}:${mm}`,
    isFullHour: m % 60 === 0,
  });
}

const TIME_OPTIONS = [];
for (let m = START_HOUR_MINUTES; m < END_HOUR_MINUTES; m += 15) {
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  TIME_OPTIONS.push(`${hh}:${mm}`);
}

// ============================================================================
// FUNÇÕES AUXILIARES DE DATA, MOEDA E WHATSAPP
// ============================================================================
function toISODate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseISODate(isoStr) {
  const [y, m, d] = (isoStr || toISODate(new Date())).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

function formatDateBR(isoStr) {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-');
  return `${d}/${m}/${y}`;
}

function formatShortDateBR(isoStr) {
  if (!isoStr) return '';
  const [, m, d] = isoStr.split('-');
  return `${d}/${m}`;
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function formatPhoneDisplay(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return phone || '';
}

function timeToMinutes(timeStr) {
  const [hh, mm] = (timeStr || '09:00').split(':').map(Number);
  return (hh || 0) * 60 + (mm || 0);
}

function minutesToTime(totalMinutes) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getMondayOfWeek(dateObj) {
  const d = new Date(
    dateObj.getFullYear(),
    dateObj.getMonth(),
    dateObj.getDate(),
    12,
    0,
    0
  );
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function buildWhatsAppUrl(appt, profName) {
  let cleanPhone = String(appt.clientPhone || '').replace(/\D/g, '');
  if (cleanPhone && !cleanPhone.startsWith('55') && cleanPhone.length <= 11) {
    cleanPhone = `55${cleanPhone}`;
  }

  const lines = [
    `Ola, *${appt.clientName}*! Tudo bem?`,
    ``,
    `Passando para confirmar seu horario na *Inspire-se Nails Studio*:`,
    `- *Data:* ${formatDateBR(appt.date)}`,
    `- *Horario:* ${appt.time}`,
    `- *Procedimento:* ${appt.serviceName}`,
    `- *Profissional:* ${profName}`,
    ``,
    `Por favor, responda *SIM* para confirmar sua presenca. Esperamos voce!`,
  ];

  const text = encodeURIComponent(lines.join('\n'));
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

// ============================================================================
// LOGOMARCA VETORIAL OFICIAL: INSPIRE-SE NAILS STUDIO
// ============================================================================
function InspireLogo({ compact = false }) {
  if (compact) {
    return (
      <div className="flex items-center gap-2 select-none">
        <div className="w-10 h-10 rounded-2xl bg-[#FADADD] border border-[#F3BFC6] flex items-center justify-center shadow-2xs relative overflow-hidden">
          <svg viewBox="0 0 64 64" className="w-8 h-8">
            <rect x="22" y="24" width="20" height="28" rx="8" fill="#FFFDFD" />
            <path
              d="M19 25 L16 11 L25 18 L32 9 L39 18 L48 11 L45 25 Q32 21 19 25 Z"
              fill="none"
              stroke="#231F20"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="leading-tight">
          <p className="font-serif italic font-bold text-base text-[#231F20] tracking-tight">
            inspire-se
          </p>
          <p className="text-[9px] font-bold tracking-[0.22em] text-[#6D5959] uppercase">
            Nails Studio
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center select-none">
      <div className="w-16 h-16 rounded-3xl bg-[#FADADD] border border-[#F3BFC6] flex items-center justify-center shadow-sm mb-2">
        <svg viewBox="0 0 64 64" className="w-12 h-12">
          <rect x="22" y="24" width="20" height="28" rx="8" fill="#FFFDFD" />
          <path
            d="M19 25 L16 11 L25 18 L32 9 L39 18 L48 11 L45 25 Q32 21 19 25 Z"
            fill="none"
            stroke="#231F20"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h1 className="font-serif italic font-bold text-3xl text-[#231F20] tracking-tight">
        inspire-se
      </h1>
      <p className="text-[11px] font-bold tracking-[0.28em] text-[#6D5959] uppercase mt-0.5">
        Nails Studio
      </p>
    </div>
  );
}

// ============================================================================
// TELA DE LOGIN INDIVIDUAL (E-MAIL & SENHA - LIMPA SEM BOTÕES DE TESTE)
// ============================================================================
function LoginScreen({ users, studioLogo, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === cleanPass
    );

    if (!found) {
      setErrorMsg('E-mail ou senha incorretos. Verifique com o gestor Thiago.');
      return;
    }

    setErrorMsg('');
    onLogin(found);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FADADD]/45 via-[#FFFDFD] to-[#FAF7F5] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#F3D8DC] shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center">
          {studioLogo ? (
            <img
              src={studioLogo}
              alt="Inspire-se Nails Studio"
              className="h-20 w-auto object-contain mb-2"
            />
          ) : (
            <InspireLogo />
          )}
          <p className="text-xs text-[#8A716A] mt-2">
            Acesse com seu e-mail e senha individual da equipe
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold text-[#231F20] mb-1">
              E-mail de Acesso
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8A716A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="ex: daiane@inspirese.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-3 rounded-2xl border border-[#F3D8DC] bg-[#FFFDFD] text-sm focus:ring-2 focus:ring-[#FADADD] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#231F20] mb-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8A716A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-2xl border border-[#F3D8DC] bg-[#FFFDFD] text-sm focus:ring-2 focus:ring-[#FADADD] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A716A]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#231F20] hover:bg-[#3A3436] text-[#FADADD] font-extrabold text-sm shadow-md transition-colors"
          >
            Entrar no Sistema
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: GERENCIAR E-MAILS E SENHAS DA EQUIPE (EXCLUSIVO THIAGO MASTER)
// ============================================================================
function StaffAccessModal({ users, onClose, onSaveCredential }) {
  const [editingId, setEditingId] = useState(users[0]?.id || 'thiago');
  const currentUser = users.find((u) => u.id === editingId) || users[0];

  const [emailInput, setEmailInput] = useState(currentUser.email);
  const [passInput, setPassInput] = useState(currentUser.password);

  useEffect(() => {
    const found = users.find((u) => u.id === editingId);
    if (found) {
      setEmailInput(found.email);
      setPassInput(found.password);
    }
  }, [editingId, users]);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#F3EAE8] pb-3">
          <div>
            <h3 className="font-extrabold text-base text-[#231F20]">
              Logins & Senhas da Equipe
            </h3>
            <p className="text-xs text-[#8A716A]">
              Defina o e-mail e a senha individual de cada profissional
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#FAF7F5] text-[#6D5959]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#231F20] mb-1">
              Selecione o Membro da Equipe
            </label>
            <select
              value={editingId}
              onChange={(e) => setEditingId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#F3D8DC] bg-[#FFF6F7] text-xs font-extrabold text-[#231F20]"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.roleLabel})
                </option>
              ))}
            </select>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!emailInput.trim() || !passInput.trim()) return;
              await onSaveCredential(editingId, emailInput, passInput);
            }}
            className="space-y-3 p-3.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5]"
          >
            <div>
              <label className="block text-xs font-bold text-[#231F20] mb-1">
                E-mail de Login
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E8D8D5] bg-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#231F20] mb-1">
                Senha de Acesso
              </label>
              <input
                type="text"
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E8D8D5] bg-white text-xs font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#231F20] text-[#FADADD] font-extrabold text-xs"
            >
              Salvar Credenciais de {currentUser.shortName}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL DO SISTEMA INSPIRE-SE NAILS STUDIO
// ============================================================================
export default function App() {
  const [firebaseReady, setFirebaseReady] = useState(false);

  // Estado dos usuários & sessão salva
  const [users, setUsers] = useState(DEFAULT_USERS);
  const [loggedUserId, setLoggedUserId] = useState(() => {
    try {
      return localStorage.getItem('inspirese_logged_user_id') || null;
    } catch {
      return null;
    }
  });

  const activeProfile = useMemo(
    () => users.find((u) => u.id === loggedUserId) || null,
    [users, loggedUserId]
  );

  // Navegação principal
  const [activeTab, setActiveTab] = useState('agenda');
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [showSunday, setShowSunday] = useState(false);
  const [profFilter, setProfFilter] = useState('all');

  // Semanas independentes para Desempenho e Financeiro
  const [perfWeekRefDate, setPerfWeekRefDate] = useState(() =>
    toISODate(new Date())
  );
  const [financeWeekRefDate, setFinanceWeekRefDate] = useState(() =>
    toISODate(new Date())
  );

  // Coleções sincronizadas do Firestore
  const [appointments, setAppointments] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [clients, setClients] = useState([]);
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [transactions, setTransactions] = useState([]);
  const [studioLogo, setStudioLogo] = useState('');

  // Modais e notificações
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isNewApptOpen, setIsNewApptOpen] = useState(false);
  const [apptPrefill, setApptPrefill] = useState(null);
  const [isNewBlockOpen, setIsNewBlockOpen] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [isStaffAccessOpen, setIsStaffAccessOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // 1. Autenticação anônima no Firebase para liberar leitura/escrita em tempo real
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseReady(true);
      } else {
        try {
          await signInAnonymously(auth);
        } catch (err) {
          console.error('Erro ao conectar Firebase Auth:', err);
        }
      }
    });
    return () => unsub();
  }, []);

  // 2. Assinaturas em tempo real do Firestore
  useEffect(() => {
    if (!firebaseReady) return;

    const basePath = ['artifacts', appId, 'public', 'data'];

    const unsubAppts = onSnapshot(
      collection(db, ...basePath, 'appointments'),
      (snap) => {
        setAppointments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubBlocks = onSnapshot(
      collection(db, ...basePath, 'blocks'),
      (snap) => {
        setBlocks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubClients = onSnapshot(
      collection(db, ...basePath, 'clients'),
      (snap) => {
        setClients(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubServices = onSnapshot(
      collection(db, ...basePath, 'services'),
      (snap) => {
        if (!snap.empty) {
          setServices(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      }
    );

    const unsubTx = onSnapshot(
      collection(db, ...basePath, 'transactions'),
      (snap) => {
        setTransactions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubUsers = onSnapshot(
      collection(db, ...basePath, 'users'),
      (snap) => {
        if (!snap.empty) {
          const dbMap = {};
          snap.docs.forEach((d) => {
            dbMap[d.id] = d.data();
          });
          setUsers(
            DEFAULT_USERS.map((def) => ({
              ...def,
              ...(dbMap[def.id] || {}),
            }))
          );
        }
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, ...basePath, 'settings', 'brand'),
      (snap) => {
        if (snap.exists() && snap.data().logoUrl) {
          setStudioLogo(snap.data().logoUrl);
        }
      }
    );

    return () => {
      unsubAppts();
      unsubBlocks();
      unsubClients();
      unsubServices();
      unsubTx();
      unsubUsers();
      unsubSettings();
    };
  }, [firebaseReady]);

  // Dias da semana da Agenda
  const visibleWeekDays = useMemo(() => {
    const monday = getMondayOfWeek(parseISODate(selectedDate));
    const names = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const count = showSunday ? 7 : 6;
    const list = [];
    for (let i = 0; i < count; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      list.push({
        iso: toISODate(d),
        dayName: names[i],
        dayNumber: String(d.getDate()).padStart(2, '0'),
      });
    }
    return list;
  }, [selectedDate, showSunday]);

  // Semana de referência do Desempenho
  const perfWeekInfo = useMemo(() => {
    const monday = getMondayOfWeek(parseISODate(perfWeekRefDate));
    const names = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push({ iso: toISODate(d), dayName: names[i] });
    }
    const startISO = days[0].iso;
    const endISO = days[6].iso;
    const weekAppts = appointments.filter(
      (a) => a.date >= startISO && a.date <= endISO && a.status !== 'canceled'
    );
    const summary = PROFESSIONALS.map((prof) => {
      const list = weekAppts.filter((a) => a.professionalId === prof.id);
      const completed = list.filter((a) => a.status === 'completed');
      const expectedGross = list.reduce((s, a) => s + Number(a.price || 0), 0);
      const completedGross = completed.reduce(
        (s, a) => s + Number(a.price || 0),
        0
      );
      return {
        professional: prof,
        totalClientsWeek: list.length,
        completedCount: completed.length,
        expectedGross,
        completedGross,
        studioShareCompleted: completedGross * 0.5,
      };
    });
    return { days, startISO, endISO, weekAppts, summary };
  }, [perfWeekRefDate, appointments]);

  // Semana de referência do Financeiro
  const financeWeekInfo = useMemo(() => {
    const monday = getMondayOfWeek(parseISODate(financeWeekRefDate));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const startISO = toISODate(monday);
    const endISO = toISODate(sunday);
    const weekKey = `${startISO}_${endISO}`;

    const summary = PROFESSIONALS.map((prof) => {
      const completedItems = appointments.filter(
        (a) =>
          a.professionalId === prof.id &&
          a.date >= startISO &&
          a.date <= endISO &&
          a.status === 'completed'
      );
      const completedGross = completedItems.reduce(
        (s, a) => s + Number(a.price || 0),
        0
      );
      const studioShare = completedGross * 0.5;
      const paidThisWeek = transactions
        .filter(
          (t) =>
            t.type === 'payout_in' &&
            t.professionalId === prof.id &&
            t.weekKey === weekKey
        )
        .reduce((s, t) => s + Number(t.amount || 0), 0);

      return {
        professional: prof,
        weekKey,
        completedItems,
        completedGross,
        studioShare,
        paidThisWeek,
        remainingToPay: Math.max(0, studioShare - paidThisWeek),
      };
    });

    return { startISO, endISO, summary };
  }, [financeWeekRefDate, appointments, transactions]);

  // Handlers de Login / Logout
  const handleLogin = (userObj) => {
    setLoggedUserId(userObj.id);
    try {
      localStorage.setItem('inspirese_logged_user_id', userObj.id);
    } catch {
      // ignora erro de storage
    }
    setActiveTab('agenda');
    notify(`Bem-vindo(a), ${userObj.shortName}!`);
  };

  const handleLogout = () => {
    setLoggedUserId(null);
    try {
      localStorage.removeItem('inspirese_logged_user_id');
    } catch {
      // ignora erro de storage
    }
  };

  // Upload de logo customizada pelo Master
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setStudioLogo(dataUrl);
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'brand'),
          { logoUrl: dataUrl },
          { merge: true }
        );
        notify('Logomarca atualizada!');
      } catch (err) {
        console.error(err);
      }
    };
    reader.readAsDataURL(file);
  };

  // Salvar credencial da equipe
  const handleSaveCredential = async (userId, newEmail, newPass) => {
    const cleanEmail = newEmail.trim().toLowerCase();
    const cleanPass = newPass.trim();
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'users', userId),
      { email: cleanEmail, password: cleanPass },
      { merge: true }
    );
    notify('E-mail e senha salvos com sucesso!');
  };

  // Salvar Novo Agendamento (com Pé+Mão simultâneo e Recorrência)
  const handleSaveAppointment = async (payload) => {
    const baseCol = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'appointments'
    );
    const clientsCol = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'clients'
    );

    // Auto-cadastra cliente se ainda não existir
    const existsClient = clients.some(
      (c) => (c.name || '').toLowerCase() === payload.clientName.toLowerCase()
    );
    if (!existsClient) {
      await addDoc(clientsCol, {
        name: payload.clientName,
        phone: payload.clientPhone,
        createdAt: new Date().toISOString(),
      });
    }

    const totalSessions =
      payload.recurrenceInterval > 0 ? payload.recurrenceCount : 1;
    const prof1 = PROFESSIONALS.find((p) => p.id === payload.prof1Id);
    const prof2 = PROFESSIONALS.find((p) => p.id === payload.prof2Id);

    let firstApptForWhatsApp = null;

    for (let i = 0; i < totalSessions; i++) {
      const sessionDateObj = parseISODate(payload.date);
      sessionDateObj.setDate(
        sessionDateObj.getDate() + i * payload.recurrenceInterval
      );
      const sessionISO = toISODate(sessionDateObj);
      const linkedGroupId = payload.hasSecondService
        ? `grp_${Date.now()}_${i}`
        : null;

      const doc1 = {
        clientName: payload.clientName,
        clientPhone: payload.clientPhone,
        date: sessionISO,
        time: payload.time,
        professionalId: payload.prof1Id,
        serviceId: payload.service1.id,
        serviceName: payload.service1.name,
        duration: payload.service1.duration,
        price: Number(payload.price1),
        status: 'pending',
        linkedGroupId,
        linkedWithName: payload.hasSecondService ? prof2?.shortName || '' : '',
        recurrenceTag: totalSessions > 1 ? `Rec ${i + 1}/${totalSessions}` : '',
        createdAt: new Date().toISOString(),
      };

      await addDoc(baseCol, doc1);
      if (i === 0) firstApptForWhatsApp = doc1;

      if (payload.hasSecondService && payload.service2) {
        const doc2 = {
          clientName: payload.clientName,
          clientPhone: payload.clientPhone,
          date: sessionISO,
          time: payload.time,
          professionalId: payload.prof2Id,
          serviceId: payload.service2.id,
          serviceName: payload.service2.name,
          duration: payload.service2.duration,
          price: Number(payload.price2),
          status: 'pending',
          linkedGroupId,
          linkedWithName: prof1?.shortName || '',
          recurrenceTag:
            totalSessions > 1 ? `Rec ${i + 1}/${totalSessions}` : '',
          createdAt: new Date().toISOString(),
        };
        await addDoc(baseCol, doc2);
      }
    }

    setIsNewApptOpen(false);
    setApptPrefill(null);
    notify(
      totalSessions > 1
        ? `${totalSessions} sessões recorrentes agendadas!`
        : 'Agendamento salvo na agenda!'
    );

    if (payload.sendWhatsAppNow && firstApptForWhatsApp) {
      const url = buildWhatsAppUrl(
        firstApptForWhatsApp,
        prof1?.shortName || ''
      );
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  // Se não estiver logado, exibe a tela de login oficial
  if (!activeProfile) {
    return (
      <LoginScreen
        users={users}
        studioLogo={studioLogo}
        onLogin={handleLogin}
      />
    );
  }

  const isMaster = activeProfile.role === 'master';
  const isReception = activeProfile.role === 'reception';

  return (
    <div className="min-h-screen bg-[#FAF7F5] text-[#231F20] pb-24">
      {/* CABEÇALHO SUPERIOR */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#F3D8DC] px-4 py-2.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isMaster ? (
              <label
                className="cursor-pointer"
                title="Clique para trocar a logomarca"
              >
                {studioLogo ? (
                  <img
                    src={studioLogo}
                    alt="Inspire-se"
                    className="h-10 w-auto object-contain"
                  />
                ) : (
                  <InspireLogo compact />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            ) : studioLogo ? (
              <img
                src={studioLogo}
                alt="Inspire-se"
                className="h-10 w-auto object-contain"
              />
            ) : (
              <InspireLogo compact />
            )}
          </div>

          <div className="flex items-center gap-2">
            {isMaster && (
              <button
                onClick={() => setIsStaffAccessOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#FFF6F7] hover:bg-[#FADADD] border border-[#F3BFC6] text-[#231F20] text-xs font-extrabold flex items-center gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#B56576]" />
                <span className="hidden sm:inline">Logins Equipe</span>
              </button>
            )}

            <div className="px-3 py-1.5 rounded-xl bg-[#FADADD]/60 border border-[#F3BFC6] text-right">
              <p className="text-xs font-extrabold text-[#231F20] leading-none">
                {activeProfile.shortName}
              </p>
              <p className="text-[10px] font-bold text-[#6D5959] mt-0.5">
                {activeProfile.roleLabel}
              </p>
            </div>

            <button
              onClick={handleLogout}
              title="Sair da conta"
              className="p-2 rounded-xl bg-[#FAF7F5] hover:bg-rose-50 text-[#6D5959] hover:text-rose-600 border border-[#E8D8D5]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* NOTIFICAÇÃO FLUTUANTE */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl bg-[#231F20] text-[#FADADD] text-xs font-extrabold shadow-lg">
          {toastMsg}
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-5xl mx-auto p-3 sm:p-4">
        {activeTab === 'agenda' && (
          <AgendaGendoView
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            visibleWeekDays={visibleWeekDays}
            showSunday={showSunday}
            setShowSunday={setShowSunday}
            profFilter={profFilter}
            setProfFilter={setProfFilter}
            appointments={appointments}
            blocks={blocks}
            onClickEmptySlot={(profId, timeStr) => {
              setApptPrefill({ profId, time: timeStr });
              setIsNewApptOpen(true);
            }}
            onSelectAppointment={(appt) => setSelectedAppt(appt)}
            onDeleteBlock={async (blockId) => {
              await deleteDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'blocks', blockId)
              );
              notify('Horário liberado!');
            }}
          />
        )}

        {activeTab === 'clientes' && (
          <ClientesView
            clients={clients}
            appointments={appointments}
            isMaster={isMaster}
            onAddClient={async (clientData) => {
              await addDoc(
                collection(db, 'artifacts', appId, 'public', 'data', 'clients'),
                { ...clientData, createdAt: new Date().toISOString() }
              );
              notify('Cliente cadastrada!');
            }}
            onBulkImport={async (list) => {
              const colRef = collection(
                db,
                'artifacts',
                appId,
                'public',
                'data',
                'clients'
              );
              for (const item of list) {
                await addDoc(colRef, {
                  name: item.name,
                  phone: item.phone,
                  createdAt: new Date().toISOString(),
                });
              }
              notify(`${list.length} clientes importadas!`);
            }}
            onDeleteClient={async (clientId) => {
              await deleteDoc(
                doc(
                  db,
                  'artifacts',
                  appId,
                  'public',
                  'data',
                  'clients',
                  clientId
                )
              );
              notify('Cliente removida.');
            }}
            onQuickSchedule={(clientObj) => {
              setApptPrefill({
                clientName: clientObj.name,
                clientPhone: clientObj.phone,
              });
              setIsNewApptOpen(true);
            }}
          />
        )}

        {activeTab === 'desempenho' && (
          <DesempenhoView
            activeProfile={activeProfile}
            weeklySummary={perfWeekInfo.summary}
            weekAppointments={perfWeekInfo.weekAppts}
            appointments={appointments}
            weekDays={perfWeekInfo.days}
            weekStartISO={perfWeekInfo.startISO}
            weekEndISO={perfWeekInfo.endISO}
            onShiftPerfWeek={(days) => {
              const d = parseISODate(perfWeekRefDate);
              d.setDate(d.getDate() + days);
              setPerfWeekRefDate(toISODate(d));
            }}
            onResetPerfWeek={() => setPerfWeekRefDate(toISODate(new Date()))}
            onNotify={notify}
          />
        )}

        {activeTab === 'financeiro' && !isReception && (
          <FinanceiroView
            activeProfile={activeProfile}
            services={services}
            weeklySummary={financeWeekInfo.summary}
            transactions={transactions}
            weekStartISO={financeWeekInfo.startISO}
            weekEndISO={financeWeekInfo.endISO}
            onShiftFinanceWeek={(days) => {
              const d = parseISODate(financeWeekRefDate);
              d.setDate(d.getDate() + days);
              setFinanceWeekRefDate(toISODate(d));
            }}
            onResetFinanceWeek={() =>
              setFinanceWeekRefDate(toISODate(new Date()))
            }
            onConfirmPayout={async (item) => {
              await addDoc(
                collection(
                  db,
                  'artifacts',
                  appId,
                  'public',
                  'data',
                  'transactions'
                ),
                {
                  type: 'payout_in',
                  professionalId: item.professional.id,
                  weekKey: item.weekKey,
                  description: `Repasse Semanal 50% - ${item.professional.shortName}`,
                  amount: item.remainingToPay,
                  date: toISODate(new Date()),
                  createdAt: new Date().toISOString(),
                }
              );
              notify(`Repasse de ${item.professional.shortName} baixado!`);
            }}
            onAddExpense={async (expData) => {
              await addDoc(
                collection(
                  db,
                  'artifacts',
                  appId,
                  'public',
                  'data',
                  'transactions'
                ),
                {
                  type: 'expense',
                  ...expData,
                  createdAt: new Date().toISOString(),
                }
              );
              notify('Despesa lançada no caixa!');
            }}
            onDeleteTransaction={async (txId) => {
              await deleteDoc(
                doc(
                  db,
                  'artifacts',
                  appId,
                  'public',
                  'data',
                  'transactions',
                  txId
                )
              );
              notify('Lançamento removido.');
            }}
          />
        )}
      </main>

      {/* MENU DE AÇÃO RÁPIDA AO CLICAR NO BOTÃO "+" CENTRAL */}
      {isQuickActionOpen && (
        <div
          onClick={() => setIsQuickActionOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-2xs flex items-end justify-center pb-24 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-3xl p-4 shadow-2xl border border-[#F3D8DC] space-y-2.5"
          >
            <button
              onClick={() => {
                setIsQuickActionOpen(false);
                setApptPrefill(null);
                setIsNewApptOpen(true);
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#231F20] text-[#FADADD] font-extrabold text-sm flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Novo Agendamento (Cliente)
            </button>

            <button
              onClick={() => {
                setIsQuickActionOpen(false);
                setIsNewBlockOpen(true);
              }}
              className="w-full py-3 px-4 rounded-2xl bg-[#FFF6F7] hover:bg-[#FADADD]/60 border border-[#F3BFC6] text-[#231F20] font-extrabold text-xs flex items-center justify-center gap-2"
            >
              <Ban className="w-4 h-4 text-[#B56576]" />
              Bloquear Horário / Folga
            </button>
          </div>
        </div>
      )}

      {/* BARRA DE NAVEGAÇÃO INFERIOR (ESTILO APP MOBILE) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#F3D8DC] px-2 py-1.5 shadow-lg">
        <div className="max-w-lg mx-auto flex items-center justify-around">
          <button
            onClick={() => setActiveTab('agenda')}
            className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-colors ${
              activeTab === 'agenda'
                ? 'text-[#231F20] font-extrabold'
                : 'text-[#8A716A]'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Agenda</span>
          </button>

          <button
            onClick={() => setActiveTab('clientes')}
            className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-colors ${
              activeTab === 'clientes'
                ? 'text-[#231F20] font-extrabold'
                : 'text-[#8A716A]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Clientes</span>
          </button>

          <button
            onClick={() => setIsQuickActionOpen(!isQuickActionOpen)}
            className="-mt-6 w-14 h-14 rounded-full bg-[#231F20] text-[#FADADD] shadow-xl border-4 border-white flex items-center justify-center active:scale-95 transition-transform"
            title="Novo Agendamento ou Bloqueio"
          >
            <Plus className="w-7 h-7" />
          </button>

          <button
            onClick={() => setActiveTab('desempenho')}
            className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-colors ${
              activeTab === 'desempenho'
                ? 'text-[#231F20] font-extrabold'
                : 'text-[#8A716A]'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Desempenho</span>
          </button>

          {!isReception && (
            <button
              onClick={() => setActiveTab('financeiro')}
              className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-colors ${
                activeTab === 'financeiro'
                  ? 'text-[#231F20] font-extrabold'
                  : 'text-[#8A716A]'
              }`}
            >
              <Wallet className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">Financeiro</span>
            </button>
          )}
        </div>
      </nav>

      {/* MODAIS */}
      {isNewApptOpen && (
        <NewAppointmentModal
          onClose={() => {
            setIsNewApptOpen(false);
            setApptPrefill(null);
          }}
          services={services}
          clients={clients}
          defaultDate={selectedDate}
          prefill={apptPrefill}
          activeProfile={activeProfile}
          onSave={handleSaveAppointment}
        />
      )}

      {isNewBlockOpen && (
        <NewBlockModal
          onClose={() => setIsNewBlockOpen(false)}
          defaultDate={selectedDate}
          activeProfile={activeProfile}
          onSave={async (blkData) => {
            await addDoc(
              collection(db, 'artifacts', appId, 'public', 'data', 'blocks'),
              { ...blkData, createdAt: new Date().toISOString() }
            );
            setIsNewBlockOpen(false);
            notify('Bloqueio salvo na agenda!');
          }}
        />
      )}

      {selectedAppt && (
        <AppointmentDetailModal
          appt={selectedAppt}
          onClose={() => setSelectedAppt(null)}
          onUpdateStatus={async (newStatus) => {
            await updateDoc(
              doc(
                db,
                'artifacts',
                appId,
                'public',
                'data',
                'appointments',
                selectedAppt.id
              ),
              { status: newStatus }
            );
            setSelectedAppt(null);
            notify(
              newStatus === 'completed'
                ? 'Atendimento concluído e contabilizado!'
                : 'Agendamento confirmado!'
            );
          }}
          onDelete={async () => {
            await deleteDoc(
              doc(
                db,
                'artifacts',
                appId,
                'public',
                'data',
                'appointments',
                selectedAppt.id
              )
            );
            setSelectedAppt(null);
            notify('Agendamento excluído.');
          }}
        />
      )}

      {isStaffAccessOpen && isMaster && (
        <StaffAccessModal
          users={users}
          onClose={() => setIsStaffAccessOpen(false)}
          onSaveCredential={handleSaveCredential}
        />
      )}
    </div>
  );
}

// ============================================================================
// 1. ABA AGENDA ESTILO GENDO (05:00 ÀS 22:00 + LINHA TEMPO REAL + PÉ & MÃO)
// ============================================================================
function AgendaGendoView({
  selectedDate,
  setSelectedDate,
  visibleWeekDays,
  showSunday,
  setShowSunday,
  profFilter,
  setProfFilter,
  appointments,
  blocks,
  onClickEmptySlot,
  onSelectAppointment,
  onDeleteBlock,
}) {
  const [nowMinutes, setNowMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const displayedProfessionals = useMemo(() => {
    if (profFilter === 'all') return PROFESSIONALS;
    return PROFESSIONALS.filter((p) => p.id === profFilter);
  }, [profFilter]);

  const dayAppointments = useMemo(
    () =>
      appointments.filter(
        (a) => a.date === selectedDate && a.status !== 'canceled'
      ),
    [appointments, selectedDate]
  );

  const dayBlocks = useMemo(
    () => blocks.filter((b) => b.date === selectedDate),
    [blocks, selectedDate]
  );

  const gridHeightPx = TOTAL_GRID_MINUTES * PIXELS_PER_MINUTE;
  const isToday = selectedDate === toISODate(new Date());
  const showTimeLine =
    isToday &&
    nowMinutes >= START_HOUR_MINUTES &&
    nowMinutes <= END_HOUR_MINUTES;
  const timeLineTop = (nowMinutes - START_HOUR_MINUTES) * PIXELS_PER_MINUTE;

  const shiftWeek = (daysOffset) => {
    const d = parseISODate(selectedDate);
    d.setDate(d.getDate() + daysOffset);
    setSelectedDate(toISODate(d));
  };

  return (
    <div className="space-y-3">
      <div className="bg-white p-3 rounded-3xl border border-[#F3D8DC] shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => shiftWeek(-7)}
              className="p-1.5 rounded-xl bg-[#FFF6F7] hover:bg-[#FADADD]/60 text-[#231F20]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedDate(toISODate(new Date()))}
              className="px-3 py-1 rounded-xl bg-[#FADADD] text-[#231F20] text-xs font-extrabold"
            >
              Hoje ({formatShortDateBR(toISODate(new Date()))})
            </button>
            <button
              onClick={() => shiftWeek(7)}
              className="p-1.5 rounded-xl bg-[#FFF6F7] hover:bg-[#FADADD]/60 text-[#231F20]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setShowSunday(!showSunday)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition-colors ${
              showSunday
                ? 'bg-[#231F20] text-[#FADADD] border-[#231F20]'
                : 'bg-[#FFF6F7] text-[#6D5959] border-[#F3D8DC]'
            }`}
          >
            {showSunday ? 'Ocultar Domingo' : '+ Domingo'}
          </button>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-7 gap-1.5">
          {visibleWeekDays.map((day) => {
            const active = day.iso === selectedDate;
            return (
              <button
                key={day.iso}
                onClick={() => setSelectedDate(day.iso)}
                className={`py-2 px-1 rounded-2xl flex flex-col items-center transition-all ${
                  active
                    ? 'bg-[#231F20] text-[#FADADD] shadow-sm scale-[1.02]'
                    : 'bg-[#FFF6F7] hover:bg-[#FADADD]/50 text-[#231F20]'
                }`}
              >
                <span className="text-[10px] font-bold uppercase opacity-80">
                  {day.dayName}
                </span>
                <span className="text-sm font-extrabold mt-0.5">
                  {day.dayNumber}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            onClick={() => setProfFilter('all')}
            className={`px-3 py-1 rounded-xl text-[11px] font-extrabold shrink-0 ${
              profFilter === 'all'
                ? 'bg-[#FADADD] text-[#231F20] border border-[#F3BFC6]'
                : 'bg-[#FAF7F5] text-[#6D5959]'
            }`}
          >
            Todas ({PROFESSIONALS.length})
          </button>
          {PROFESSIONALS.map((p) => (
            <button
              key={p.id}
              onClick={() => setProfFilter(p.id)}
              className={`px-3 py-1 rounded-xl text-[11px] font-extrabold shrink-0 ${
                profFilter === p.id
                  ? 'bg-[#FADADD] text-[#231F20] border border-[#F3BFC6]'
                  : 'bg-[#FAF7F5] text-[#6D5959]'
              }`}
            >
              {p.shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#F3D8DC] shadow-xs overflow-x-auto">
        <div className="min-w-[680px]">
          <div className="grid grid-cols-[58px_1fr] border-b border-[#F3D8DC] bg-[#FFF6F7] sticky top-0 z-20">
            <div className="p-2 text-[10px] font-extrabold text-[#8A716A] flex items-center justify-center border-r border-[#F3D8DC]">
              {formatShortDateBR(selectedDate)}
            </div>
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${displayedProfessionals.length}, minmax(0, 1fr))`,
              }}
            >
              {displayedProfessionals.map((prof) => (
                <div
                  key={prof.id}
                  className="p-2.5 flex items-center justify-center gap-2 border-r border-[#F3D8DC] last:border-r-0"
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold ${prof.avatarBg}`}
                  >
                    {prof.shortName.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-xs font-extrabold text-[#231F20] truncate">
                    {prof.shortName}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="grid grid-cols-[58px_1fr] relative"
            style={{ height: `${gridHeightPx}px` }}
          >
            <div className="relative border-r border-[#F3D8DC] bg-[#FFFDFD]">
              {HOUR_TICKS.map((tick) => {
                const topPx =
                  (tick.minutes - START_HOUR_MINUTES) * PIXELS_PER_MINUTE;
                return (
                  <div
                    key={tick.minutes}
                    style={{ top: `${topPx}px` }}
                    className="absolute inset-x-0 -translate-y-1/2 text-center"
                  >
                    <span
                      className={`text-[10px] ${
                        tick.isFullHour
                          ? 'font-extrabold text-[#231F20]'
                          : 'font-medium text-[#8A716A]/70'
                      }`}
                    >
                      {tick.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className="grid relative"
              style={{
                gridTemplateColumns: `repeat(${displayedProfessionals.length}, minmax(0, 1fr))`,
              }}
            >
              {HOUR_TICKS.map((tick) => {
                const topPx =
                  (tick.minutes - START_HOUR_MINUTES) * PIXELS_PER_MINUTE;
                return (
                  <div
                    key={tick.minutes}
                    style={{ top: `${topPx}px` }}
                    className={`absolute inset-x-0 border-t pointer-events-none ${
                      tick.isFullHour ? 'border-[#F3D8DC]' : 'border-[#FAF0F2]'
                    }`}
                  />
                );
              })}

              <div
                style={{
                  top: 0,
                  height: `${
                    (CORE_START_MINUTES - START_HOUR_MINUTES) *
                    PIXELS_PER_MINUTE
                  }px`,
                  backgroundImage:
                    'repeating-linear-gradient(45deg, rgba(250,218,221,0.22), rgba(250,218,221,0.22) 6px, transparent 6px, transparent 12px)',
                }}
                className="absolute inset-x-0 pointer-events-none z-0"
              />
              <div
                style={{
                  top: `${
                    (CORE_END_MINUTES - START_HOUR_MINUTES) * PIXELS_PER_MINUTE
                  }px`,
                  height: `${
                    (END_HOUR_MINUTES - CORE_END_MINUTES) * PIXELS_PER_MINUTE
                  }px`,
                  backgroundImage:
                    'repeating-linear-gradient(45deg, rgba(250,218,221,0.22), rgba(250,218,221,0.22) 6px, transparent 6px, transparent 12px)',
                }}
                className="absolute inset-x-0 pointer-events-none z-0"
              />

              {showTimeLine && (
                <div
                  style={{ top: `${timeLineTop}px` }}
                  className="absolute inset-x-0 z-20 pointer-events-none flex items-center"
                >
                  <span className="-ml-12 px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[9px] font-extrabold shadow-xs">
                    {minutesToTime(nowMinutes)}
                  </span>
                  <div className="flex-1 h-[2px] bg-rose-600" />
                </div>
              )}

              {displayedProfessionals.map((prof) => {
                const profAppts = dayAppointments.filter(
                  (a) => a.professionalId === prof.id
                );
                const profBlocks = dayBlocks.filter(
                  (b) => b.professionalId === prof.id
                );

                return (
                  <div
                    key={prof.id}
                    className="relative border-r border-[#F3D8DC] last:border-r-0 h-full"
                  >
                    {HOUR_TICKS.slice(0, -1).map((tick) => {
                      const topPx =
                        (tick.minutes - START_HOUR_MINUTES) * PIXELS_PER_MINUTE;
                      const heightPx = 30 * PIXELS_PER_MINUTE;
                      return (
                        <button
                          key={tick.minutes}
                          type="button"
                          onClick={() => onClickEmptySlot(prof.id, tick.label)}
                          style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                          title={`Agendar ${prof.shortName} às ${tick.label}`}
                          className="absolute inset-x-0 hover:bg-[#FADADD]/30 transition-colors z-0"
                        />
                      );
                    })}

                    {profBlocks.map((blk) => {
                      const startMin = blk.fullDay
                        ? START_HOUR_MINUTES
                        : timeToMinutes(blk.startTime);
                      const endMin = blk.fullDay
                        ? END_HOUR_MINUTES
                        : Math.max(startMin + 30, timeToMinutes(blk.endTime));
                      const topPx = Math.max(
                        0,
                        (startMin - START_HOUR_MINUTES) * PIXELS_PER_MINUTE
                      );
                      const heightPx = Math.max(
                        28,
                        (endMin - startMin) * PIXELS_PER_MINUTE
                      );

                      return (
                        <div
                          key={blk.id}
                          style={{
                            top: `${topPx}px`,
                            height: `${heightPx}px`,
                            backgroundImage:
                              'repeating-linear-gradient(-45deg, #525B66, #525B66 8px, #47505A 8px, #47505A 16px)',
                          }}
                          className="absolute inset-x-1 rounded-xl p-2 text-white shadow-xs z-10 flex flex-col justify-between overflow-hidden"
                        >
                          <div>
                            <p className="text-[10px] font-bold opacity-90">
                              {blk.fullDay
                                ? 'Dia Inteiro'
                                : `${blk.startTime} - ${blk.endTime}`}
                            </p>
                            <p className="text-xs font-extrabold truncate">
                              Bloqueio - {blk.reason}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteBlock(blk.id)}
                            className="self-end text-[10px] underline opacity-85 hover:opacity-100"
                          >
                            Liberar
                          </button>
                        </div>
                      );
                    })}

                    {profAppts.map((appt) => {
                      const startMin = timeToMinutes(appt.time);
                      const dur = Number(appt.duration || 60);
                      const endTimeStr = minutesToTime(startMin + dur);
                      const topPx = Math.max(
                        0,
                        (startMin - START_HOUR_MINUTES) * PIXELS_PER_MINUTE
                      );
                      const heightPx = Math.max(
                        36,
                        dur * PIXELS_PER_MINUTE - 2
                      );

                      const cardStyle =
                        appt.status === 'completed'
                          ? 'bg-[#231F20] text-white border-[#231F20]'
                          : appt.status === 'confirmed'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-amber-400 text-[#231F20] border-amber-500';

                      return (
                        <button
                          key={appt.id}
                          type="button"
                          onClick={() => onSelectAppointment(appt)}
                          style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                          className={`absolute inset-x-1 rounded-xl p-2 border text-left shadow-sm z-10 flex flex-col justify-between overflow-hidden transition-transform active:scale-[0.99] ${cardStyle}`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-extrabold opacity-90 truncate">
                                {appt.time} - {endTimeStr}
                              </span>
                              {appt.linkedGroupId && (
                                <span className="px-1.5 py-0.2 rounded-md bg-[#FADADD] text-[#231F20] text-[9px] font-extrabold shrink-0">
                                  Pé+Mão ({appt.linkedWithName})
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-extrabold truncate mt-0.5">
                              {appt.clientName}
                            </p>
                            <p className="text-[11px] opacity-90 truncate">
                              {appt.serviceName}
                            </p>
                          </div>

                          {dur >= 60 && (
                            <div className="flex items-center justify-between text-[10px] font-bold opacity-90">
                              <span>{formatCurrency(appt.price)}</span>
                              <span>
                                {appt.status === 'completed'
                                  ? 'Concluído'
                                  : appt.status === 'confirmed'
                                  ? 'Confirmado'
                                  : 'Aguardando'}
                              </span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. ABA CLIENTES (CADASTRO + IMPORTAÇÃO DO GENDO EXCLUSIVA DO THIAGO)
// ============================================================================
function ClientesView({
  clients,
  appointments,
  isMaster,
  onAddClient,
  onBulkImport,
  onDeleteClient,
  onQuickSchedule,
}) {
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const filteredClients = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = [...clients].sort((a, b) =>
      (a.name || '').localeCompare(b.name || '')
    );
    if (!q) return list;
    return list.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
    );
  }, [clients, search]);

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-[#231F20]">
            Base de Clientes Inspire-se
          </h2>
          <p className="text-xs text-[#8A716A]">
            {clients.length} clientes cadastradas para autopreenchimento na
            agenda
          </p>
        </div>

        {isMaster && (
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3.5 py-2 rounded-2xl bg-[#231F20] hover:bg-[#3A3436] text-[#FADADD] text-xs font-extrabold flex items-center gap-1.5 shadow-xs"
          >
            <Upload className="w-4 h-4 text-[#FADADD]" />
            Importar do Gendo
          </button>
        )}
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!newName.trim()) return;
          await onAddClient({ name: newName.trim(), phone: newPhone.trim() });
          setNewName('');
          setNewPhone('');
        }}
        className="bg-white p-4 rounded-3xl border border-[#E8D8D5] grid grid-cols-1 sm:grid-cols-3 gap-2.5"
      >
        <input
          type="text"
          required
          placeholder="Nome da cliente..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="px-3.5 py-2.5 rounded-2xl border border-[#E8D8D5] text-xs"
        />
        <input
          type="tel"
          required
          placeholder="WhatsApp (Ex: 17 99999-9999)"
          value={newPhone}
          onChange={(e) => setNewPhone(e.target.value)}
          className="px-3.5 py-2.5 rounded-2xl border border-[#E8D8D5] text-xs"
        />
        <button
          type="submit"
          className="py-2.5 px-4 rounded-2xl bg-[#231F20] text-[#FADADD] text-xs font-extrabold flex items-center justify-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          Salvar Cliente
        </button>
      </form>

      <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5] space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8A716A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar cliente por nome ou telefone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs"
          />
        </div>

        {filteredClients.length === 0 ? (
          <p className="text-center text-xs text-[#8A716A] py-6">
            Nenhuma cliente encontrada.
          </p>
        ) : (
          <div className="divide-y divide-[#F3EAE8]">
            {filteredClients.map((c) => {
              const visits = appointments.filter(
                (a) =>
                  (a.clientName || '').toLowerCase() ===
                    (c.name || '').toLowerCase() && a.status !== 'canceled'
              ).length;

              return (
                <div
                  key={c.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#231F20]">
                      {c.name}
                    </p>
                    <p className="text-[11px] text-[#8A716A]">
                      {formatPhoneDisplay(c.phone) || 'Sem telefone'} • {visits}{' '}
                      agendamento(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onQuickSchedule(c)}
                      className="px-3 py-1.5 rounded-xl bg-[#FFF6F7] hover:bg-[#FADADD] border border-[#F3BFC6] text-[#231F20] text-[11px] font-extrabold"
                    >
                      + Agendar
                    </button>
                    {isMaster && (
                      <button
                        onClick={() => onDeleteClient(c.id)}
                        className="p-1.5 rounded-xl text-[#8A716A] hover:text-red-600 hover:bg-red-50"
                        title="Excluir cliente"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isImportModalOpen && isMaster && (
        <BulkImportModal
          onClose={() => setIsImportModalOpen(false)}
          onImport={async (list) => {
            await onBulkImport(list);
            setIsImportModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

// ============================================================================
// 3. ABA DESEMPENHO (SEMANAL / MENSAL / TRIMESTRAL + RELATÓRIO WHATSAPP)
// ============================================================================
function DesempenhoView({
  activeProfile,
  weeklySummary,
  weekAppointments,
  appointments,
  weekDays,
  weekStartISO,
  weekEndISO,
  onShiftPerfWeek,
  onResetPerfWeek,
  onNotify,
}) {
  const isProf = activeProfile.role === 'professional';
  const isReception = activeProfile.role === 'reception';
  const isMaster = activeProfile.role === 'master';

  const [reportScope, setReportScope] = useState('weekly');
  const [selectedMonth, setSelectedMonth] = useState(() =>
    toISODate(new Date()).slice(0, 7)
  );

  const filteredAppts = useMemo(() => {
    if (isProf) {
      return weekAppointments.filter(
        (a) => a.professionalId === activeProfile.id
      );
    }
    return weekAppointments;
  }, [isProf, weekAppointments, activeProfile.id]);

  const expectedTotal = filteredAppts.reduce(
    (s, a) => s + Number(a.price || 0),
    0
  );
  const completedTotal = filteredAppts
    .filter((a) => a.status === 'completed')
    .reduce((s, a) => s + Number(a.price || 0), 0);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysISO = toISODate(thirtyDaysAgo);
  const last30Clients = appointments.filter(
    (a) =>
      (!isProf || a.professionalId === activeProfile.id) &&
      a.date >= thirtyDaysISO &&
      (a.status === 'completed' || a.status === 'confirmed')
  ).length;

  const avgClientsPerDay = (
    filteredAppts.length / Math.max(1, weekDays.length)
  ).toFixed(1);

  const dailyChartData = useMemo(() => {
    return weekDays.map((day) => {
      const dayList = filteredAppts.filter((a) => a.date === day.iso);
      const expected = dayList.reduce((s, a) => s + Number(a.price || 0), 0);
      const realized = dayList
        .filter((a) => a.status === 'completed')
        .reduce((s, a) => s + Number(a.price || 0), 0);
      const countTotal = dayList.length;
      const countCompleted = dayList.filter(
        (a) => a.status === 'completed'
      ).length;
      return {
        label: day.dayName,
        expected,
        realized,
        countTotal,
        countCompleted,
      };
    });
  }, [weekDays, filteredAppts]);

  const maxBarVal = isReception
    ? Math.max(...dailyChartData.map((d) => d.countTotal), 4)
    : Math.max(...dailyChartData.map((d) => d.expected), 100);

  const statusCounts = useMemo(() => {
    const completed = filteredAppts.filter(
      (a) => a.status === 'completed'
    ).length;
    const confirmed = filteredAppts.filter(
      (a) => a.status === 'confirmed'
    ).length;
    const pending = filteredAppts.filter((a) => a.status === 'pending').length;
    const total = Math.max(1, completed + confirmed + pending);
    return {
      completed,
      confirmed,
      pending,
      total,
      pctCompleted: Math.round((completed / total) * 100),
      pctConfirmed: Math.round((confirmed / total) * 100),
      pctPending: Math.round((pending / total) * 100),
    };
  }, [filteredAppts]);

  const donutGradient = `conic-gradient(
    #231F20 0% ${statusCounts.pctCompleted}%,
    #10b981 ${statusCounts.pctCompleted}% ${
    statusCounts.pctCompleted + statusCounts.pctConfirmed
  }%,
    #fbbf24 ${statusCounts.pctCompleted + statusCounts.pctConfirmed}% 100%
  )`;

  const sortedRanking = useMemo(() => {
    return [...weeklySummary].sort(
      (a, b) => b.totalClientsWeek - a.totalClientsWeek
    );
  }, [weeklySummary]);

  const maxRankingClients = Math.max(
    ...sortedRanking.map((r) => r.totalClientsWeek),
    1
  );

  const periodReportData = useMemo(() => {
    const [yearStr, monthStr] = selectedMonth.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);

    let startISO = `${selectedMonth}-01`;
    let endISO = `${selectedMonth}-31`;
    let periodLabel = `Mês ${monthStr}/${yearStr}`;

    if (reportScope === 'quarterly') {
      const quarterIndex = Math.floor((month - 1) / 3);
      const qStartMonth = quarterIndex * 3 + 1;
      const qEndMonth = qStartMonth + 2;
      startISO = `${year}-${String(qStartMonth).padStart(2, '0')}-01`;
      endISO = `${year}-${String(qEndMonth).padStart(2, '0')}-31`;
      periodLabel = `${quarterIndex + 1}º Trimestre/${year} (${String(
        qStartMonth
      ).padStart(2, '0')}/${year} a ${String(qEndMonth).padStart(
        2,
        '0'
      )}/${year})`;
    }

    const periodAppts = appointments.filter(
      (a) =>
        a.date >= startISO &&
        a.date <= endISO &&
        a.status !== 'canceled' &&
        (!isProf || a.professionalId === activeProfile.id)
    );

    const completedAppts = periodAppts.filter((a) => a.status === 'completed');
    const totalGross = completedAppts.reduce(
      (s, a) => s + Number(a.price || 0),
      0
    );
    const expectedGross = periodAppts.reduce(
      (s, a) => s + Number(a.price || 0),
      0
    );
    const studioNet = totalGross * 0.5;

    const byProf = PROFESSIONALS.map((p) => {
      const list = periodAppts.filter((a) => a.professionalId === p.id);
      const done = list.filter((a) => a.status === 'completed');
      const gross = done.reduce((s, a) => s + Number(a.price || 0), 0);
      return {
        prof: p,
        totalCount: list.length,
        doneCount: done.length,
        gross,
        studioShare: gross * 0.5,
      };
    });

    const byServiceMap = {};
    completedAppts.forEach((a) => {
      if (!byServiceMap[a.serviceName]) {
        byServiceMap[a.serviceName] = { count: 0, total: 0 };
      }
      byServiceMap[a.serviceName].count += 1;
      byServiceMap[a.serviceName].total += Number(a.price || 0);
    });

    const byService = Object.entries(byServiceMap)
      .map(([name, info]) => ({ name, ...info }))
      .sort((a, b) => b.total - a.total);

    return {
      periodLabel,
      totalCount: periodAppts.length,
      doneCount: completedAppts.length,
      totalGross,
      expectedGross,
      studioNet,
      byProf,
      byService,
    };
  }, [appointments, selectedMonth, reportScope, isProf, activeProfile.id]);

  const weeklyWhatsAppReportText = useMemo(() => {
    const studioTotalCount = weekAppointments.length;
    const studioCompletedCount = weekAppointments.filter(
      (a) => a.status === 'completed'
    ).length;
    const studioGrossCompleted = weeklySummary.reduce(
      (s, i) => s + i.completedGross,
      0
    );
    const studioGrossExpected = weeklySummary.reduce(
      (s, i) => s + i.expectedGross,
      0
    );
    const studioFinalReceivable = studioGrossCompleted * 0.5;

    const lines = [
      `*RELATORIO SEMANAL - INSPIRE-SE NAILS STUDIO*`,
      `Periodo: ${formatShortDateBR(weekStartISO)} a ${formatShortDateBR(
        weekEndISO
      )}`,
      ``,
      `*RESUMO GERAL DO ESTUDIO:*`,
      `- Atendimentos na semana: ${studioTotalCount} (${studioCompletedCount} concluidos)`,
      `- Faturamento bruto concluido: ${formatCurrency(studioGrossCompleted)}`,
      `- Expectativa total da semana: ${formatCurrency(studioGrossExpected)}`,
      `- *Valor final a receber pelo estudio (50%): ${formatCurrency(
        studioFinalReceivable
      )}*`,
      ``,
      `*DETALHAMENTO POR PROFISSIONAL:*`,
    ];

    weeklySummary.forEach((item) => {
      lines.push(
        `- *${item.professional.shortName}:* ${item.totalClientsWeek} atend. (${
          item.completedCount
        } concl.) | Bruto: ${formatCurrency(
          item.completedGross
        )} | *Repasse Domingo: ${formatCurrency(item.studioShareCompleted)}*`
      );
    });

    lines.push(``, `Fechamento gerado pelo sistema Inspire-se.`);
    return lines.join('\n');
  }, [weekAppointments, weeklySummary, weekStartISO, weekEndISO]);

  const isWeekendClosingDay = useMemo(() => {
    const day = new Date().getDay();
    return day === 6 || day === 0;
  }, []);

  const handleSendWeeklyReportWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(
      weeklyWhatsAppReportText
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyReport = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(weeklyWhatsAppReportText);
      onNotify('Relatório copiado! Cole no WhatsApp da equipe.');
    }
  };

  const handleSendIndividualReminder = (item) => {
    const msg = [
      `Ola, *${item.professional.shortName}*!`,
      ``,
      `Segue o resumo do seu fechamento semanal na *Inspire-se Nails Studio* (${formatShortDateBR(
        weekStartISO
      )} a ${formatShortDateBR(weekEndISO)}):`,
      `- Atendimentos realizados: ${item.completedCount} (de ${item.totalClientsWeek} agendados)`,
      `- Faturamento bruto: ${formatCurrency(item.completedGross)}`,
      `- *Valor do repasse ao estudio (50%): ${formatCurrency(
        item.studioShareCompleted
      )}*`,
      ``,
      `Lembrete do acerto semanal de domingo. Obrigado!`,
    ].join('\n');

    const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-3xl border border-[#F3D8DC] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 bg-[#FFF6F7] p-1 rounded-2xl border border-[#F3D8DC]">
            <button
              onClick={() => setReportScope('weekly')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                reportScope === 'weekly'
                  ? 'bg-[#231F20] text-[#FADADD]'
                  : 'text-[#6D5959] hover:bg-[#FADADD]/40'
              }`}
            >
              Semanal
            </button>
            <button
              onClick={() => setReportScope('monthly')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                reportScope === 'monthly'
                  ? 'bg-[#231F20] text-[#FADADD]'
                  : 'text-[#6D5959] hover:bg-[#FADADD]/40'
              }`}
            >
              Mensal
            </button>
            <button
              onClick={() => setReportScope('quarterly')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                reportScope === 'quarterly'
                  ? 'bg-[#231F20] text-[#FADADD]'
                  : 'text-[#6D5959] hover:bg-[#FADADD]/40'
              }`}
            >
              Trimestral
            </button>
          </div>

          {reportScope === 'weekly' ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onShiftPerfWeek(-7)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFF6F7] hover:bg-[#FADADD]/50 border border-[#F3D8DC] text-xs font-bold text-[#231F20] flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>
              <button
                onClick={onResetPerfWeek}
                className="px-2.5 py-1.5 rounded-xl bg-[#FADADD] border border-[#F3BFC6] text-xs font-extrabold text-[#231F20]"
              >
                Atual
              </button>
              <button
                onClick={() => onShiftPerfWeek(7)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFF6F7] hover:bg-[#FADADD]/50 border border-[#F3D8DC] text-xs font-bold text-[#231F20] flex items-center gap-1"
              >
                Próxima
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#8A716A]">
                Referência:
              </span>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#F3D8DC] bg-[#FFF6F7] text-xs font-extrabold text-[#231F20]"
              />
            </div>
          )}
        </div>
      </div>

      {reportScope !== 'weekly' ? (
        <div className="space-y-4">
          <div className="bg-[#231F20] text-white p-5 rounded-3xl shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FADADD]">
              Relatório Consolidado • {periodReportData.periodLabel}
            </p>
            <h2 className="text-xl font-extrabold mt-0.5">
              {isProf
                ? `Desempenho ${
                    reportScope === 'monthly' ? 'Mensal' : 'Trimestral'
                  } • ${activeProfile.shortName}`
                : `Relatório ${
                    reportScope === 'monthly' ? 'Mensal' : 'Trimestral'
                  } • Inspire-se`}
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5]">
              <p className="text-[11px] font-bold text-[#8A716A] uppercase">
                Total Atendimentos
              </p>
              <p className="text-xl font-extrabold text-[#231F20] mt-1">
                {periodReportData.totalCount}
              </p>
              <p className="text-[11px] text-[#8A716A] mt-0.5">
                {periodReportData.doneCount} concluídos
              </p>
            </div>

            {!isReception && (
              <>
                <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5]">
                  <p className="text-[11px] font-bold text-emerald-700 uppercase">
                    Faturamento Concluído
                  </p>
                  <p className="text-xl font-extrabold text-emerald-700 mt-1">
                    {formatCurrency(periodReportData.totalGross)}
                  </p>
                  <p className="text-[11px] text-[#8A716A] mt-0.5">
                    Bruto no período
                  </p>
                </div>

                <div className="bg-[#FFF6F7] p-4 rounded-3xl border border-[#F3BFC6]">
                  <p className="text-[11px] font-bold text-[#231F20] uppercase">
                    {isProf ? 'Sua Parte (50%)' : 'Receita Estúdio (50%)'}
                  </p>
                  <p className="text-xl font-extrabold text-[#231F20] mt-1">
                    {formatCurrency(periodReportData.studioNet)}
                  </p>
                  <p className="text-[11px] text-[#8A716A] mt-0.5">
                    Líquido 50/50
                  </p>
                </div>

                <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5]">
                  <p className="text-[11px] font-bold text-[#6D5959] uppercase">
                    Ticket Médio
                  </p>
                  <p className="text-xl font-extrabold text-[#231F20] mt-1">
                    {formatCurrency(
                      periodReportData.doneCount > 0
                        ? periodReportData.totalGross /
                            periodReportData.doneCount
                        : 0
                    )}
                  </p>
                  <p className="text-[11px] text-[#8A716A] mt-0.5">
                    Por atendimento
                  </p>
                </div>
              </>
            )}
          </div>

          {!isProf && (
            <div className="bg-white p-5 rounded-3xl border border-[#E8D8D5] space-y-3">
              <h3 className="font-extrabold text-sm text-[#231F20]">
                Produção por Profissional ({periodReportData.periodLabel})
              </h3>
              <div className="divide-y divide-[#F3EAE8]">
                {periodReportData.byProf.map((row) => (
                  <div
                    key={row.prof.id}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-[#231F20]">
                        {row.prof.shortName}
                      </p>
                      <p className="text-[#8A716A]">
                        {row.doneCount} concluídos de {row.totalCount} agendados
                      </p>
                    </div>
                    {!isReception && (
                      <div className="text-right">
                        <p className="font-extrabold text-[#231F20]">
                          Bruto: {formatCurrency(row.gross)}
                        </p>
                        <p className="text-[11px] font-bold text-[#B56576]">
                          Estúdio (50%): {formatCurrency(row.studioShare)}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white p-5 rounded-3xl border border-[#E8D8D5] space-y-3">
            <h3 className="font-extrabold text-sm text-[#231F20]">
              Serviços Mais Realizados no Período
            </h3>
            {periodReportData.byService.length === 0 ? (
              <p className="text-xs text-[#8A716A] py-3">
                Nenhum atendimento concluído neste período.
              </p>
            ) : (
              <div className="divide-y divide-[#F3EAE8]">
                {periodReportData.byService.map((srv) => (
                  <div
                    key={srv.name}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-[#231F20]">
                      {srv.name} ({srv.count}x)
                    </span>
                    {!isReception && (
                      <span className="font-extrabold text-[#6D5959]">
                        {formatCurrency(srv.total)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="bg-[#231F20] text-white p-5 rounded-3xl shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FADADD]">
              Semana {formatShortDateBR(weekStartISO)} a{' '}
              {formatShortDateBR(weekEndISO)}
            </p>
            <h2 className="text-xl font-extrabold mt-0.5">
              {isProf
                ? `Meu Desempenho • ${activeProfile.shortName}`
                : isReception
                ? 'Volume de Atendimentos • Equipe Inspire-se'
                : 'Desempenho Geral Inspire-se'}
            </h2>
          </div>

          {isMaster && (
            <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-[#FADADD] space-y-3 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FADADD] text-[#231F20] text-[10px] font-extrabold uppercase">
                    {isWeekendClosingDay
                      ? 'Fechamento de Fim de Semana Ativo'
                      : 'Relatório Semanal & Lembrete Domingo'}
                  </span>
                  <h3 className="font-extrabold text-sm sm:text-base text-[#231F20] mt-1">
                    Resumo Semanal para WhatsApp & Cobrança de Domingo
                  </h3>
                  <p className="text-xs text-[#8A716A]">
                    Consolidado com total de atendimentos, faturamento bruto,
                    repasse de cada profissional e valor final do estúdio.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleCopyReport}
                    className="px-3 py-2 rounded-xl bg-[#FAF7F5] hover:bg-[#F3EAE8] border border-[#E8D8D5] text-xs font-extrabold text-[#231F20] flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar Texto
                  </button>
                  <button
                    onClick={handleSendWeeklyReportWhatsApp}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Enviar Relatório Geral no WhatsApp
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#FFF6F7] border border-[#F3D8DC] space-y-2">
                <p className="text-[11px] font-extrabold uppercase text-[#231F20]">
                  Enviar Lembrete Individual de Acerto (Domingo) por
                  Profissional:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {weeklySummary.map((item) => (
                    <button
                      key={item.professional.id}
                      onClick={() => handleSendIndividualReminder(item)}
                      className="p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-[#F3D8DC] hover:border-emerald-300 text-left transition-colors flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-extrabold text-[#231F20]">
                          {item.professional.shortName}
                        </p>
                        <p className="text-[11px] text-[#8A716A]">
                          {item.completedCount} atend. •{' '}
                          <strong className="text-[#231F20]">
                            {formatCurrency(item.studioShareCompleted)}
                          </strong>
                        </p>
                      </div>
                      <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5]">
              <p className="text-[11px] font-bold text-[#8A716A] uppercase">
                Clientes na Semana
              </p>
              <p className="text-xl font-extrabold text-[#231F20] mt-1">
                {filteredAppts.length}
              </p>
              <p className="text-[11px] text-[#8A716A] mt-0.5">
                {statusCounts.completed} concluídos
              </p>
            </div>

            <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5]">
              <p className="text-[11px] font-bold text-[#8A716A] uppercase">
                Últimos 30 Dias
              </p>
              <p className="text-xl font-extrabold text-[#B56576] mt-1">
                {last30Clients}
              </p>
              <p className="text-[11px] text-[#8A716A] mt-0.5">
                Atendimentos realizados
              </p>
            </div>

            {isReception ? (
              <>
                <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5]">
                  <p className="text-[11px] font-bold text-emerald-700 uppercase">
                    Média Diária
                  </p>
                  <p className="text-xl font-extrabold text-emerald-700 mt-1">
                    {avgClientsPerDay}
                  </p>
                  <p className="text-[11px] text-[#8A716A] mt-0.5">
                    Clientes por dia
                  </p>
                </div>
                <div className="bg-[#FFF6F7] p-4 rounded-3xl border border-[#F3BFC6]">
                  <p className="text-[11px] font-bold text-[#231F20] uppercase">
                    Confirmados
                  </p>
                  <p className="text-xl font-extrabold text-[#231F20] mt-1">
                    {statusCounts.confirmed + statusCounts.completed}
                  </p>
                  <p className="text-[11px] text-[#8A716A] mt-0.5">
                    {statusCounts.pending} aguardando
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5]">
                  <p className="text-[11px] font-bold text-[#8A716A] uppercase">
                    Expectativa Semana
                  </p>
                  <p className="text-xl font-extrabold text-[#231F20] mt-1">
                    {formatCurrency(expectedTotal)}
                  </p>
                  <p className="text-[11px] text-[#8A716A] mt-0.5">
                    Bruto agendado
                  </p>
                </div>

                <div className="bg-[#FFF6F7] p-4 rounded-3xl border border-[#F3BFC6]">
                  <p className="text-[11px] font-bold text-[#231F20] uppercase">
                    Bruto Concluído
                  </p>
                  <p className="text-xl font-extrabold text-[#231F20] mt-1">
                    {formatCurrency(completedTotal)}
                  </p>
                  <p className="text-[11px] text-[#8A716A] mt-0.5">
                    Já finalizado
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white p-5 rounded-3xl border border-[#E8D8D5] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-extrabold text-sm text-[#231F20]">
                    {isReception
                      ? 'Volume de Atendimentos por Dia'
                      : 'Expectativa vs. Bruto Concluído na Semana'}
                  </h3>
                  <p className="text-xs text-[#8A716A]">
                    Acompanhamento diário da semana
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold">
                  <span className="flex items-center gap-1 text-[#8A716A]">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#FADADD] inline-block" />{' '}
                    {isReception ? 'Agendados' : 'Previsto'}
                  </span>
                  <span className="flex items-center gap-1 text-[#231F20]">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#231F20] inline-block" />{' '}
                    Concluído
                  </span>
                </div>
              </div>

              <div className="h-48 flex items-end justify-between gap-2 pt-4 px-2 border-b border-[#F3EAE8]">
                {dailyChartData.map((d) => {
                  const valExp = isReception ? d.countTotal : d.expected;
                  const valReal = isReception ? d.countCompleted : d.realized;
                  const expPct = Math.round((valExp / maxBarVal) * 100);
                  const realPct = Math.round((valReal / maxBarVal) * 100);
                  return (
                    <div
                      key={d.label}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full"
                    >
                      <div className="w-full flex-1 flex items-end justify-center gap-1">
                        <div
                          style={{ height: `${Math.max(6, expPct)}%` }}
                          title={`Previsto: ${
                            isReception
                              ? d.countTotal
                              : formatCurrency(d.expected)
                          }`}
                          className="w-3 sm:w-4 bg-[#FADADD] rounded-t-lg transition-all duration-500"
                        />
                        <div
                          style={{ height: `${Math.max(4, realPct)}%` }}
                          title={`Concluído: ${
                            isReception
                              ? d.countCompleted
                              : formatCurrency(d.realized)
                          }`}
                          className="w-3 sm:w-4 bg-[#231F20] rounded-t-lg transition-all duration-500"
                        />
                      </div>
                      <span className="text-[11px] font-extrabold text-[#231F20]">
                        {d.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-[#E8D8D5] flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-extrabold text-sm text-[#231F20]">
                  Status da Agenda
                </h3>
                <p className="text-xs text-[#8A716A]">
                  Proporção dos horários da semana
                </p>
              </div>

              <div className="flex items-center justify-center py-2">
                <div
                  style={{ background: donutGradient }}
                  className="w-36 h-36 rounded-full flex items-center justify-center shadow-inner relative"
                >
                  <div className="w-22 h-22 rounded-full bg-white flex flex-col items-center justify-center shadow-2xs">
                    <span className="text-lg font-extrabold text-[#231F20]">
                      {filteredAppts.length}
                    </span>
                    <span className="text-[10px] font-bold text-[#8A716A]">
                      Horários
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold text-[#231F20]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#231F20]" />{' '}
                    Concluídos
                  </span>
                  <span className="font-extrabold">
                    {statusCounts.completed} ({statusCounts.pctCompleted}%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold text-[#231F20]">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />{' '}
                    Confirmados
                  </span>
                  <span className="font-extrabold">
                    {statusCounts.confirmed} ({statusCounts.pctConfirmed}%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold text-[#231F20]">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />{' '}
                    Aguardando
                  </span>
                  <span className="font-extrabold">
                    {statusCounts.pending} ({statusCounts.pctPending}%)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {!isProf && (
            <div className="bg-white p-5 rounded-3xl border border-[#E8D8D5] space-y-3">
              <div>
                <h3 className="font-extrabold text-sm text-[#231F20]">
                  Atendimentos por Profissional na Semana
                </h3>
                <p className="text-xs text-[#8A716A]">
                  Comparativo de volume de clientes atendidos pela equipe
                </p>
              </div>

              <div className="space-y-3">
                {sortedRanking.map((item, idx) => {
                  const pct = Math.round(
                    (item.totalClientsWeek / maxRankingClients) * 100
                  );
                  return (
                    <div key={item.professional.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-[#231F20]">
                          #{idx + 1} {item.professional.shortName}
                        </span>
                        {isReception ? (
                          <span className="font-bold text-[#6D5959]">
                            <strong>
                              {item.totalClientsWeek} atendimentos
                            </strong>{' '}
                            ({item.completedCount} concluídos)
                          </span>
                        ) : (
                          <span className="font-bold text-[#6D5959]">
                            <strong>{item.totalClientsWeek} clientes</strong> •
                            Bruto:{' '}
                            <strong>
                              {formatCurrency(item.completedGross)}
                            </strong>{' '}
                            / Prev: {formatCurrency(item.expectedGross)}
                          </span>
                        )}
                      </div>
                      <div className="w-full h-2.5 bg-[#FFF6F7] rounded-full overflow-hidden border border-[#F3D8DC]">
                        <div
                          style={{
                            width: `${pct}%`,
                            backgroundColor: item.professional.dotColor,
                          }}
                          className="h-full rounded-full transition-all duration-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ============================================================================
// 4. ABA FINANCEIRO (SEMANA A SEMANA + FILTRO POR SERVIÇO + REPASSE 50/50)
// ============================================================================
function FinanceiroView({
  activeProfile,
  services,
  weeklySummary,
  transactions,
  weekStartISO,
  weekEndISO,
  onShiftFinanceWeek,
  onResetFinanceWeek,
  onConfirmPayout,
  onAddExpense,
  onDeleteTransaction,
}) {
  const isMaster = activeProfile.role === 'master';
  const [selectedServiceFilter, setSelectedServiceFilter] = useState('all');

  const [expCategory, setExpCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');

  const filteredWeeklySummary = useMemo(() => {
    const visibleList = isMaster
      ? weeklySummary
      : weeklySummary.filter(
          (item) => item.professional.id === activeProfile.id
        );

    return visibleList.map((item) => {
      const filteredItems =
        selectedServiceFilter === 'all'
          ? item.completedItems
          : item.completedItems.filter(
              (srv) => srv.serviceName === selectedServiceFilter
            );

      const filteredGross = filteredItems.reduce(
        (s, a) => s + Number(a.price || 0),
        0
      );
      const filteredStudioShare = filteredGross * 0.5;
      const filteredProfShare = filteredGross * 0.5;

      return {
        ...item,
        filteredItems,
        filteredGross,
        filteredStudioShare,
        filteredProfShare,
      };
    });
  }, [weeklySummary, isMaster, activeProfile.id, selectedServiceFilter]);

  const totalWeekStudioReceivable = weeklySummary.reduce(
    (s, i) => s + i.studioShare,
    0
  );
  const totalWeekPaid = weeklySummary.reduce((s, i) => s + i.paidThisWeek, 0);
  const totalWeekPending = weeklySummary.reduce(
    (s, i) => s + i.remainingToPay,
    0
  );

  const totalPayoutsIn = transactions
    .filter((t) => t.type === 'payout_in')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalExpensesOut = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const netStudioBalance = totalPayoutsIn - totalExpensesOut;

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-3xl border border-[#F3D8DC] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-[#B56576]">
              Fechamento Semanal (Seg a Sáb • Acerto Domingo)
            </p>
            <h2 className="text-base font-extrabold text-[#231F20]">
              Semana {formatShortDateBR(weekStartISO)} a{' '}
              {formatShortDateBR(weekEndISO)}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onShiftFinanceWeek(-7)}
              className="px-2.5 py-1.5 rounded-xl bg-[#FFF6F7] hover:bg-[#FADADD]/50 border border-[#F3D8DC] text-xs font-bold text-[#231F20] flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>
            <button
              onClick={onResetFinanceWeek}
              className="px-2.5 py-1.5 rounded-xl bg-[#FADADD] border border-[#F3BFC6] text-xs font-extrabold text-[#231F20]"
            >
              Atual
            </button>
            <button
              onClick={() => onShiftFinanceWeek(7)}
              className="px-2.5 py-1.5 rounded-xl bg-[#FFF6F7] hover:bg-[#FADADD]/50 border border-[#F3D8DC] text-xs font-bold text-[#231F20] flex items-center gap-1"
            >
              Próxima
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F3EAE8]">
          <span className="text-xs font-bold text-[#6D5959] flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-[#B56576]" />
            Filtrar por Serviço:
          </span>
          <select
            value={selectedServiceFilter}
            onChange={(e) => setSelectedServiceFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[#F3D8DC] bg-[#FFF6F7] text-xs font-extrabold text-[#231F20]"
          >
            <option value="all">Todos os Serviços Concluídos</option>
            {services.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name} ({formatCurrency(s.price)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {isMaster && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-3xl border border-[#E8D8D5]">
            <p className="text-[11px] font-bold text-[#8A716A] uppercase">
              Repasse Previsto (Semana)
            </p>
            <p className="text-lg font-extrabold text-[#231F20] mt-1">
              {formatCurrency(totalWeekStudioReceivable)}
            </p>
            <p className="text-[11px] text-[#8A716A] mt-0.5">
              50% dos concluídos
            </p>
          </div>

          <div className="bg-emerald-50/70 p-4 rounded-3xl border border-emerald-200">
            <p className="text-[11px] font-bold text-emerald-800 uppercase">
              Já Pago (Semana)
            </p>
            <p className="text-lg font-extrabold text-emerald-700 mt-1">
              {formatCurrency(totalWeekPaid)}
            </p>
            <p className="text-[11px] text-emerald-700/80 mt-0.5">
              Confirmado no caixa
            </p>
          </div>

          <div className="bg-[#FFF6F7] p-4 rounded-3xl border border-[#F3BFC6]">
            <p className="text-[11px] font-bold text-[#231F20] uppercase">
              Falta Receber
            </p>
            <p className="text-lg font-extrabold text-[#231F20] mt-1">
              {formatCurrency(totalWeekPending)}
            </p>
            <p className="text-[11px] text-[#8A716A] mt-0.5">
              Acerto de domingo
            </p>
          </div>

          <div className="bg-[#231F20] text-white p-4 rounded-3xl">
            <p className="text-[11px] font-bold text-[#FADADD] uppercase">
              Saldo Caixa Líquido
            </p>
            <p className="text-lg font-extrabold mt-1">
              {formatCurrency(netStudioBalance)}
            </p>
            <p className="text-[11px] opacity-80 mt-0.5">Repasses - Despesas</p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filteredWeeklySummary.map((item) => {
          const isPaid = item.studioShare > 0 && item.remainingToPay <= 0;

          return (
            <div
              key={item.professional.id}
              className="bg-white p-4 sm:p-5 rounded-3xl border border-[#E8D8D5] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-extrabold ${item.professional.avatarBg}`}
                  >
                    {item.professional.shortName.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#231F20]">
                      {item.professional.name}
                    </h3>
                    <p className="text-xs text-[#8A716A]">
                      {item.filteredItems.length} atendimento(s) concluído(s)
                      {selectedServiceFilter !== 'all'
                        ? ` • ${selectedServiceFilter}`
                        : ''}
                    </p>
                  </div>
                </div>

                {isMaster &&
                  selectedServiceFilter === 'all' &&
                  item.studioShare > 0 && (
                    <div>
                      {isPaid ? (
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Semana Quitada
                        </span>
                      ) : (
                        <button
                          onClick={() => onConfirmPayout(item)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs"
                        >
                          Dar Baixa ({formatCurrency(item.remainingToPay)})
                        </button>
                      )}
                    </div>
                  )}
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[#FFF6F7] border border-[#F3D8DC] text-center">
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#8A716A]">
                    Bruto Semana
                  </p>
                  <p className="text-sm font-extrabold text-[#231F20] mt-0.5">
                    {formatCurrency(item.filteredGross)}
                  </p>
                </div>
                <div className="border-x border-[#F3D8DC]">
                  <p className="text-[10px] font-bold uppercase text-emerald-700">
                    Profissional (50%)
                  </p>
                  <p className="text-sm font-extrabold text-emerald-700 mt-0.5">
                    {formatCurrency(item.filteredProfShare)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#B56576]">
                    Repasse Estúdio (50%)
                  </p>
                  <p className="text-sm font-extrabold text-[#231F20] mt-0.5">
                    {formatCurrency(item.filteredStudioShare)}
                  </p>
                </div>
              </div>

              {item.filteredItems.length > 0 && (
                <div className="divide-y divide-[#F3EAE8] text-xs">
                  {item.filteredItems.map((srv) => (
                    <div
                      key={srv.id}
                      className="py-2 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-extrabold text-[#231F20]">
                          {srv.clientName}
                        </span>
                        <span className="text-[#8A716A]">
                          {' '}
                          • {srv.serviceName} ({formatShortDateBR(srv.date)})
                        </span>
                      </div>
                      <span className="font-bold text-[#6D5959]">
                        {formatCurrency(srv.price)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isMaster && (
        <div className="bg-white p-5 rounded-3xl border border-[#E8D8D5] space-y-4">
          <div>
            <h3 className="font-extrabold text-base text-[#231F20]">
              Conciliação Financeira & Despesas do Estúdio
            </h3>
            <p className="text-xs text-[#8A716A]">
              Lance pagamentos de energia (CPFL), insumos, aluguel e acompanhe o
              extrato do caixa
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const val = Number(expAmount);
              if (!expDesc.trim() || val <= 0) return;
              await onAddExpense({
                category: expCategory,
                description: `${expCategory}: ${expDesc.trim()}`,
                amount: val,
                date: toISODate(new Date()),
              });
              setExpDesc('');
              setExpAmount('');
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3.5 rounded-2xl bg-[#FFF6F7] border border-[#F3D8DC]"
          >
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#F3D8DC] text-xs bg-white font-bold"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="text"
              required
              placeholder="Descrição (Ex: Conta CPFL, Gel UV...)"
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#F3D8DC] text-xs bg-white"
            />

            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="Valor (R$)"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#F3D8DC] text-xs bg-white font-bold"
            />

            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-[#231F20] hover:bg-[#3A3436] text-[#FADADD] text-xs font-extrabold"
            >
              - Lançar Saída
            </button>
          </form>

          <div className="divide-y divide-[#F3EAE8]">
            {transactions.length === 0 ? (
              <p className="text-center text-xs text-[#8A716A] py-4">
                Nenhuma movimentação registrada no caixa ainda.
              </p>
            ) : (
              [...transactions]
                .sort((a, b) =>
                  (b.createdAt || '').localeCompare(a.createdAt || '')
                )
                .map((tx) => {
                  const isEntry = tx.type === 'payout_in';
                  return (
                    <div
                      key={tx.id}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        {isEntry ? (
                          <ArrowUpCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <ArrowDownCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <div>
                          <p className="font-bold text-[#231F20]">
                            {tx.description}
                          </p>
                          <p className="text-[11px] text-[#8A716A]">
                            {formatDateBR(tx.date)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`font-extrabold ${
                            isEntry ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {isEntry ? '+' : '-'} {formatCurrency(tx.amount)}
                        </span>
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="p-1 rounded-lg text-[#8A716A] hover:text-red-600"
                          title="Remover lançamento"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODAL: NOVO AGENDAMENTO (TRAVA PROFISSIONAL + PÉ & MÃO + RECORRÊNCIA)
// ============================================================================
function NewAppointmentModal({
  onClose,
  services,
  clients,
  defaultDate,
  prefill,
  activeProfile,
  onSave,
}) {
  const isLoggedProf = activeProfile.role === 'professional';
  const defaultProf = isLoggedProf
    ? activeProfile.id
    : prefill?.profId || PROFESSIONALS[0].id;

  const [clientName, setClientName] = useState(prefill?.clientName || '');
  const [clientPhone, setClientPhone] = useState(prefill?.clientPhone || '');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(prefill?.time || '09:00');

  const [prof1Id, setProf1Id] = useState(defaultProf);
  const [service1Id, setService1Id] = useState(services[0]?.id || '');
  const [price1, setPrice1] = useState(services[0]?.price || 0);

  const [hasSecondService, setHasSecondService] = useState(false);
  const [prof2Id, setProf2Id] = useState(
    PROFESSIONALS.find((p) => p.id !== defaultProf)?.id || PROFESSIONALS[1].id
  );
  const [service2Id, setService2Id] = useState(
    services[6]?.id || services[0]?.id || ''
  );
  const [price2, setPrice2] = useState(services[6]?.price || 0);

  const [recurrenceInterval, setRecurrenceInterval] = useState(0);
  const [recurrenceCount, setRecurrenceCount] = useState(4);

  const [sendWhatsAppNow, setSendWhatsAppNow] = useState(true);

  useEffect(() => {
    const s1 = services.find((s) => s.id === service1Id);
    if (s1) setPrice1(s1.price);
  }, [service1Id, services]);

  useEffect(() => {
    const s2 = services.find((s) => s.id === service2Id);
    if (s2) setPrice2(s2.price);
  }, [service2Id, services]);

  const matchingClients = useMemo(() => {
    const q = clientName.toLowerCase().trim();
    if (!q) return [];
    return clients
      .filter((c) => (c.name || '').toLowerCase().includes(q))
      .slice(0, 5);
  }, [clientName, clients]);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-5 py-4 border-b border-[#F3EAE8] flex items-center justify-between z-10">
          <div>
            <h3 className="font-extrabold text-base text-[#231F20]">
              Novo Agendamento
            </h3>
            <p className="text-xs text-[#8A716A]">
              Inspire-se • {activeProfile.shortName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#FFF6F7] text-[#6D5959]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const s1 = services.find((s) => s.id === service1Id);
            const s2 = services.find((s) => s.id === service2Id);
            if (!clientName.trim() || !s1) return;
            onSave({
              clientName: clientName.trim(),
              clientPhone: clientPhone.trim(),
              date,
              time,
              prof1Id,
              service1: s1,
              price1,
              hasSecondService,
              prof2Id,
              service2: s2,
              price2,
              recurrenceInterval,
              recurrenceCount,
              sendWhatsAppNow,
            });
          }}
          className="p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
            <div className="relative">
              <label className="block text-xs font-bold text-[#231F20] mb-1">
                Nome da Cliente *
              </label>
              <input
                type="text"
                required
                placeholder="Digite o nome (Ex: Delis)"
                value={clientName}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setClientName(e.target.value);
                  setShowSuggestions(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8D8D5] text-sm focus:ring-2 focus:ring-[#FADADD] focus:outline-none"
              />
              {showSuggestions && matchingClients.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-[#E8D8D5] z-30 overflow-hidden">
                  {matchingClients.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => {
                        setClientName(c.name);
                        setClientPhone(c.phone || '');
                        setShowSuggestions(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-[#FFF6F7] border-b border-[#F3EAE8] last:border-b-0 flex items-center justify-between text-xs"
                    >
                      <span className="font-bold text-[#231F20]">{c.name}</span>
                      <span className="text-[#8A716A]">{c.phone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#231F20] mb-1">
                WhatsApp *
              </label>
              <input
                type="tel"
                required
                placeholder="17 99999-9999"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8D8D5] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#231F20] mb-1">
                Data
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8D8D5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#231F20] mb-1">
                Horário
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8D8D5] text-sm bg-white"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-extrabold uppercase text-[#6D5959]">
                1º Serviço & Profissional
              </p>
              {isLoggedProf && (
                <span className="text-[10px] font-bold text-[#231F20] bg-[#FADADD] px-2 py-0.5 rounded-full">
                  Vinculado à sua agenda
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {isLoggedProf ? (
                <div className="px-3 py-2 rounded-xl border border-[#E8D8D5] text-xs bg-[#F3EAE8]/60 font-extrabold text-[#231F20] flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-[#8A716A]" />
                  {activeProfile.shortName}
                </div>
              ) : (
                <select
                  value={prof1Id}
                  onChange={(e) => setProf1Id(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#E8D8D5] text-xs bg-white font-bold"
                >
                  {PROFESSIONALS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName}
                    </option>
                  ))}
                </select>
              )}
              <select
                value={service1Id}
                onChange={(e) => setService1Id(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E8D8D5] text-xs bg-white"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({formatCurrency(s.price)})
                  </option>
                ))}
              </select>
            </div>
            <input
              type="number"
              step="0.01"
              value={price1}
              onChange={(e) => setPrice1(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E8D8D5] text-xs bg-white font-bold"
            />
          </div>

          {!hasSecondService ? (
            <button
              type="button"
              onClick={() => setHasSecondService(true)}
              className="w-full py-2.5 rounded-2xl border-2 border-dashed border-[#D88C9A] text-[#231F20] hover:bg-[#FFF6F7] text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <Layers className="w-4 h-4 text-[#B56576]" />+ Combinar Pé e Mão
              Simultâneo com Colega
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#FFF6F7] border border-[#F3BFC6] space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-extrabold uppercase text-[#B56576]">
                  2º Serviço Simultâneo (Mesmo Horário)
                </p>
                <button
                  type="button"
                  onClick={() => setHasSecondService(false)}
                  className="text-[11px] font-bold text-red-600 underline"
                >
                  Remover
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={prof2Id}
                  onChange={(e) => setProf2Id(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#F3BFC6] text-xs bg-white font-bold"
                >
                  {PROFESSIONALS.filter((p) => p.id !== prof1Id).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName}
                    </option>
                  ))}
                </select>
                <select
                  value={service2Id}
                  onChange={(e) => setService2Id(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#F3BFC6] text-xs bg-white"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({formatCurrency(s.price)})
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="number"
                step="0.01"
                value={price2}
                onChange={(e) => setPrice2(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#F3BFC6] text-xs bg-white font-bold"
              />
            </div>
          )}

          <div className="p-3.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] space-y-2.5">
            <span className="text-xs font-extrabold text-[#231F20] flex items-center gap-1.5">
              <Repeat className="w-3.5 h-3.5 text-[#B56576]" />
              Cliente Recorrente (Repetir nas próximas semanas)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={recurrenceInterval}
                onChange={(e) => setRecurrenceInterval(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-[#E8D8D5] text-xs bg-white font-bold text-[#231F20]"
              >
                <option value={0}>Agendamento Único (Sem repetição)</option>
                <option value={7}>Toda Semana (A cada 7 dias)</option>
                <option value={14}>Quinzenal (A cada 14 dias)</option>
                <option value={21}>A cada 3 semanas (21 dias)</option>
                <option value={28}>Mensal (A cada 28 dias)</option>
              </select>

              {recurrenceInterval > 0 && (
                <select
                  value={recurrenceCount}
                  onChange={(e) => setRecurrenceCount(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-[#F3BFC6] text-xs bg-[#FFF6F7] font-extrabold text-[#231F20]"
                >
                  <option value={2}>2 sessões (Hoje + 1)</option>
                  <option value={3}>3 sessões (Hoje + 2)</option>
                  <option value={4}>4 sessões (1 mês)</option>
                  <option value={6}>6 sessões</option>
                  <option value={8}>8 sessões (2 meses)</option>
                </select>
              )}
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
            <input
              type="checkbox"
              checked={sendWhatsAppNow}
              onChange={(e) => setSendWhatsAppNow(e.target.checked)}
              className="w-4 h-4 accent-emerald-600"
            />
            <span className="text-xs font-bold text-emerald-900">
              Abrir WhatsApp para enviar confirmação agora
            </span>
          </label>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#231F20] text-[#FADADD] font-extrabold text-sm shadow-md"
          >
            Confirmar Agendamento
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: NOVO BLOQUEIO DE HORÁRIO / FOLGA
// ============================================================================
function NewBlockModal({ onClose, defaultDate, activeProfile, onSave }) {
  const isLoggedProf = activeProfile.role === 'professional';
  const [profId, setProfId] = useState(
    isLoggedProf ? activeProfile.id : PROFESSIONALS[0].id
  );
  const [date, setDate] = useState(defaultDate);
  const [fullDay, setFullDay] = useState(false);
  const [startTime, setStartTime] = useState('12:00');
  const [endTime, setEndTime] = useState('13:30');
  const [reason, setReason] = useState('Horário Bloqueado');

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#F3EAE8] pb-3">
          <h3 className="font-extrabold text-base text-[#231F20]">
            Bloquear Agenda
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#FFF6F7] text-[#6D5959]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              professionalId: profId,
              date,
              fullDay,
              startTime,
              endTime,
              reason: reason.trim() || 'Bloqueio',
            });
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-bold text-[#231F20] mb-1">
              Profissional
            </label>
            {isLoggedProf ? (
              <div className="px-3 py-2.5 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-extrabold">
                {activeProfile.shortName}
              </div>
            ) : (
              <select
                value={profId}
                onChange={(e) => setProfId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8D8D5] text-xs bg-white font-bold"
              >
                {PROFESSIONALS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortName}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#231F20] mb-1">
              Data
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E8D8D5] text-xs"
            />
          </div>

          <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] cursor-pointer">
            <input
              type="checkbox"
              checked={fullDay}
              onChange={(e) => setFullDay(e.target.checked)}
              className="w-4 h-4 accent-[#231F20]"
            />
            <span className="text-xs font-bold text-[#231F20]">
              Bloquear o dia inteiro
            </span>
          </label>

          {!fullDay && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-[#231F20] mb-1">
                  Início
                </label>
                <select
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8D8D5] text-xs bg-white"
                >
                  {TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#231F20] mb-1">
                  Término
                </label>
                <select
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8D8D5] text-xs bg-white"
                >
                  {TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#231F20] mb-1">
              Motivo
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Almoço, Médico, Folga..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E8D8D5] text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#231F20] text-[#FADADD] font-extrabold text-xs"
          >
            Salvar Bloqueio
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: DETALHES DO AGENDAMENTO (WHATSAPP + CONFIRMAR + CONCLUIR 50/50)
// ============================================================================
function AppointmentDetailModal({ appt, onClose, onUpdateStatus, onDelete }) {
  const prof = PROFESSIONALS.find((p) => p.id === appt.professionalId);
  const waUrl = buildWhatsAppUrl(appt, prof?.shortName || '');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-2 border-b border-[#F3EAE8] pb-3">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FADADD] text-[#231F20]">
              {prof?.shortName} • {formatDateBR(appt.date)} às {appt.time}
            </span>
            <h3 className="text-lg font-extrabold text-[#231F20] mt-1.5">
              {appt.clientName}
            </h3>
            <p className="text-xs text-[#8A716A]">
              {appt.serviceName} • <strong>{formatCurrency(appt.price)}</strong>
            </p>
            {appt.linkedGroupId && (
              <p className="text-[11px] font-bold text-[#B56576] mt-1">
                Atendimento simultâneo Pé + Mão com {appt.linkedWithName}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#FFF6F7] text-[#6D5959]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {appt.clientPhone && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              Enviar Confirmação no WhatsApp
            </a>
          )}

          {appt.status === 'pending' && (
            <button
              onClick={() => onUpdateStatus('confirmed')}
              className="w-full py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <UserCheck className="w-4 h-4" />
              Marcar como Confirmado (Link Cliente)
            </button>
          )}

          {appt.status !== 'completed' && (
            <button
              onClick={() => onUpdateStatus('completed')}
              className="w-full py-3 rounded-2xl bg-[#231F20] hover:bg-[#3A3436] text-[#FADADD] font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#FADADD]" />
              Concluir Atendimento & Lançar 50/50
            </button>
          )}

          <button
            onClick={onDelete}
            className="w-full py-2.5 rounded-2xl text-red-600 hover:bg-red-50 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            Cancelar / Excluir Horário
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: IMPORTAÇÃO EM LOTE DO GENDO / CSV (SOMENTE THIAGO MASTER)
// ============================================================================
function BulkImportModal({ onClose, onImport }) {
  const [rawText, setRawText] = useState('');

  const parsedPreview = useMemo(() => {
    return rawText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(/[;,\t|-]/).map((p) => p.trim());
        const name = parts[0] || '';
        const phone = (parts[1] || '').replace(/\D/g, '');
        return { name, phone };
      })
      .filter((item) => item.name.length >= 2);
  }, [rawText]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRawText(String(reader.result || ''));
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#F3EAE8] pb-3">
          <div>
            <h3 className="font-extrabold text-base text-[#231F20]">
              Importar Clientes do Gendo
            </h3>
            <p className="text-xs text-[#8A716A]">
              Acesso exclusivo Gestor Master
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#FFF6F7] text-[#6D5959]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <label className="block p-3 rounded-2xl bg-[#FFF6F7] border border-dashed border-[#D88C9A] text-center cursor-pointer">
            <span className="text-xs font-extrabold text-[#231F20]">
              Selecionar arquivo .CSV exportado do Gendo
            </span>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <div>
            <label className="block text-xs font-bold text-[#231F20] mb-1">
              Ou cole a lista (Nome ; Telefone por linha):
            </label>
            <textarea
              rows={5}
              placeholder={'Delis Silva; 17991234567\nAna Paula; 17998887766'}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full p-3 rounded-2xl border border-[#E8D8D5] text-xs font-mono"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#8A716A]">
              Identificados:{' '}
              <strong className="text-[#231F20]">{parsedPreview.length}</strong>{' '}
              cadastros
            </span>
            <button
              type="button"
              disabled={parsedPreview.length === 0}
              onClick={() => onImport(parsedPreview)}
              className="px-4 py-2.5 rounded-xl bg-[#231F20] disabled:opacity-40 text-[#FADADD] font-extrabold"
            >
              Importar Agora
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
