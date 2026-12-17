import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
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
  Bell,
  Camera,
  Sparkles,
  LogOut,
  PlusCircle,
  RotateCcw
} from 'lucide-react';

// Configuração oficial do Firebase - Inspire-se Nails Studio
const firebaseConfig = {
  apiKey: "AIzaSyBGXZZU6CUIISP3PQ440B7PuGy6KcohVsQ",
  authDomain: "inspirese-estudio.firebaseapp.com",
  projectId: "inspirese-estudio",
  storageBucket: "inspirese-estudio.firebasestorage.app",
  messagingSenderId: "342613772153",
  appId: "1:342613772153:web:8fdc6f007662adf4cbd1a8",
  measurementId: "G-XZ2K7SY471"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const appId = 'inspirese-estudio';
const APP_VERSION = 'v3.3.1';

// Taxas oficiais da maquininha C6 (Yasmine)
const C6_RATES = {
  credit: 0.0329, // 3,29% Crédito
  debit: 0.019,   // 1,9% Débito
  pix: 0          // 0% Pix / Dinheiro
};

// Equipe padrão do estúdio
const DEFAULT_STAFF = [
  { id: 'thiago', name: 'Thiago', role: 'master', email: 'thiago@inspirese.com.br', password: '123', color: '#231F20', initials: 'TH', photoUrl: '' },
  { id: 'larissa', name: 'Larissa', role: 'reception', email: 'larissa@inspirese.com.br', password: '123', color: '#B56576', initials: 'LA', photoUrl: '' },
  { id: 'daiane', name: 'Daiane', role: 'professional', email: 'daiane@inspirese.com.br', password: '123', color: '#E5989B', initials: 'DA', photoUrl: '' },
  { id: 'danielle', name: 'Danielle', role: 'professional', email: 'danielle@inspirese.com.br', password: '123', color: '#B56576', initials: 'DN', photoUrl: '' },
  { id: 'gabriela', name: 'Gabriela', role: 'professional', email: 'gabriela@inspirese.com.br', password: '123', color: '#6D6875', initials: 'GA', photoUrl: '' },
  { id: 'yasmine', name: 'Yasmine', role: 'professional', commissionType: 'c6', email: 'yasmine@inspirese.com.br', password: '123', color: '#D4A373', initials: 'YA', photoUrl: '' }
];

// Catálogo inicial oficial de serviços do estúdio (Esmalteria) com preço diferenciado da Yasmine
const DEFAULT_SERVICES = [
  { id: 'alongamento', name: 'Alongamento', category: 'Esmalteria', duration: 180, price: 265, yasminePrice: 350 },
  { id: 'alongamento_individual', name: 'Alongamento Individual', category: 'Esmalteria', duration: 15, price: 15 },
  { id: 'base_rubber', name: 'Base Rubber', category: 'Esmalteria', duration: 120, price: 135, yasminePrice: 190 },
  { id: 'lente_contato', name: 'Lente de Contato', category: 'Esmalteria', duration: 150, price: 190 },
  { id: 'manutencao', name: 'Manutenção', category: 'Esmalteria', duration: 150, price: 165, yasminePrice: 230 },
  { id: 'mao_esmaltacao_gel', name: 'Mão Esmaltação em Gel', category: 'Esmalteria', duration: 90, price: 115, yasminePrice: 170 },
  { id: 'pe_esmaltacao_gel', name: 'Pé Esmaltação em Gel', category: 'Esmalteria', duration: 60, price: 95 },
  { id: 'pe_normal', name: 'Pé Normal', category: 'Esmalteria', duration: 60, price: 50 },
  { id: 'spa', name: 'Spa', category: 'Esmalteria', duration: 60, price: 110 },
  { id: 'spa_pes_gel', name: 'Spa dos Pés com Esmaltação em Gel', category: 'Esmalteria', duration: 90, price: 165 },
  { id: 'spa_pes_normal', name: 'Spa dos Pés com Esmaltação Normal', category: 'Esmalteria', duration: 90, price: 130 }
];

// Horários da grade (05:00 às 22:00)
const START_HOUR = 5;
const END_HOUR = 22;
const SLOT_HEIGHT = 40; // px por bloco de 30 minutos
const TIME_SLOTS = [];
for (let h = START_HOUR; h <= END_HOUR; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  if (h < END_HOUR) {
    TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
  }
}

// Funções auxiliares de data e hora
function toISODate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateBR(iso) {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function getServicePriceForProf(service, profId) {
  if (!service) return 0;
  if (profId === 'yasmine' && Number(service.yasminePrice) > 0) {
    return Number(service.yasminePrice);
  }
  return Number(service.price || 0);
}

function getC6NetAmount(gross, method) {
  const rate = C6_RATES[method] || 0;
  return Number(gross || 0) * (1 - rate);
}

function timeToMinutes(t) {
  if (!t) return 0;
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToTime(total) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function cleanPhone(phone) {
  return String(phone || '').replace(/\D/g, '');
}

// Compressão automática de imagens (ideal para fotos do celular caberem no Firestore)
function compressImage(file, maxSize = 240, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Componente de Logomarca
function InspireLogo({ logoUrl, size = 'md' }) {
  const sizeClass = size === 'lg' ? 'h-16 w-auto' : 'h-9 w-auto';
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="Inspire-se Nails Studio"
        className={`${sizeClass} object-contain rounded-xl`}
      />
    );
  }
  return (
    <div className="flex items-center gap-2 select-none">
      <div className={`${size === 'lg' ? 'w-12 h-12 text-xl' : 'w-9 h-9 text-base'} rounded-2xl bg-[#231F20] text-[#FADADD] flex items-center justify-center font-serif italic font-bold shadow-sm`}>
        I
      </div>
      <div className="leading-none">
        <div className={`${size === 'lg' ? 'text-2xl' : 'text-base'} font-serif font-bold text-[#231F20] tracking-tight`}>
          inspire-se
        </div>
        <div className="text-[9px] font-bold tracking-[0.22em] text-[#B56576] uppercase mt-0.5">
          Nails Studio
        </div>
      </div>
    </div>
  );
}

// Avatar da profissional (exibe foto se existir ou iniciais coloridas)
function StaffAvatar({ person, size = 'md' }) {
  const dims = size === 'lg' ? 'w-14 h-14 text-lg' : size === 'sm' ? 'w-7 h-7 text-[10px]' : 'w-9 h-9 text-xs';
  if (person?.photoUrl) {
    return (
      <img
        src={person.photoUrl}
        alt={person.name}
        className={`${dims} rounded-full object-cover border-2 border-white shadow-sm shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${dims} rounded-full text-white font-extrabold flex items-center justify-center border-2 border-white shadow-sm shrink-0`}
      style={{ backgroundColor: person?.color || '#231F20' }}
    >
      {person?.initials || (person?.name ? person.name.slice(0, 2).toUpperCase() : 'IN')}
    </div>
  );
}

// ==================== TELA DE LOGIN ====================
function LoginScreen({ staffList, onLogin, logoUrl }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const found = staffList.find(
      (s) => s.email.toLowerCase() === email.trim().toLowerCase() && String(s.password) === String(password)
    );
    if (!found) {
      setError('E-mail ou senha incorretos.');
      return;
    }
    onLogin(found);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F5] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#E8D8D5] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <InspireLogo logoUrl={logoUrl} size="lg" />
          <p className="text-xs font-medium text-[#6D5959]">
            Sistema de Gestão & Agenda Integrada
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#6D5959] mb-1">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@inspirese.com.br"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] text-sm font-medium text-[#231F20] focus:outline-none focus:ring-2 focus:ring-[#B56576]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6D5959] mb-1">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] text-sm font-medium text-[#231F20] focus:outline-none focus:ring-2 focus:ring-[#B56576]"
            />
          </div>

          {error && (
            <div className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#231F20] text-[#FADADD] font-extrabold text-sm hover:opacity-95 transition-opacity shadow-md"
          >
            Entrar no Sistema
          </button>
        </form>

        <div className="text-center text-[10px] font-bold text-[#6D5959]/70">
          Inspire-se Nails Studio • Versão {APP_VERSION}
        </div>

        {/* Acesso rápido para testes */}
        <div className="pt-4 border-t border-[#E8D8D5] space-y-2">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#6D5959] text-center">
            Acesso Rápido (Testes)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {staffList.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => onLogin(member)}
                className="flex items-center gap-1.5 p-2 rounded-xl bg-[#FAF7F5] hover:bg-[#FADADD]/40 border border-[#E8D8D5] transition-colors text-left"
              >
                <StaffAvatar person={member} size="sm" />
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-[#231F20] truncate">{member.name}</div>
                  <div className="text-[9px] font-semibold text-[#6D5959] truncate">
                    {member.role === 'master' ? 'Master' : member.role === 'reception' ? 'Recepção' : 'Prof.'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== APP PRINCIPAL ====================
export default function App() {
  const [staffList, setStaffList] = useState(DEFAULT_STAFF);
  const [servicesList, setServicesList] = useState(DEFAULT_SERVICES);
  const [clients, setClients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [studioSettings, setStudioSettings] = useState({ logoUrl: '' });
  const [dbError, setDbError] = useState('');

  const [activeProfile, setActiveProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('inspirese_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('agenda');
  const [selectedDate, setSelectedDate] = useState(toISODate(new Date()));
  const [selectedProfFilter, setSelectedProfFilter] = useState('all');

  // Modais
  const [isNewApptOpen, setIsNewApptOpen] = useState(false);
  const [isNewBlockOpen, setIsNewBlockOpen] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [isStaffAccessOpen, setIsStaffAccessOpen] = useState(false);
  const [isServicesModalOpen, setIsServicesModalOpen] = useState(false);
  const [isUserProfileOpen, setIsUserProfileOpen] = useState(false);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [reminderLookaheadDays, setReminderLookaheadDays] = useState(0); // 0 = Hoje, 1 = Amanhã, 3 = 3 dias, 5 = 5 dias
  const [toastMsg, setToastMsg] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  // Sincronização em tempo real com o Firestore (direto, sem depender de login anônimo)
  useEffect(() => {
    const unsubStaff = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'staff'),
      (snap) => {
        if (!snap.empty) {
          const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          const merged = DEFAULT_STAFF.map((def) => {
            const found = remote.find((r) => r.id === def.id);
            return found ? { ...def, ...found } : def;
          });
          setStaffList(merged);
          setActiveProfile((curr) => {
            if (!curr) return null;
            const updated = merged.find((m) => m.id === curr.id);
            return updated || curr;
          });
        }
      },
      (err) => {
        console.error('Erro staff:', err);
        setDbError(`Erro ao ler equipe: ${err.message}`);
      }
    );

    const unsubClients = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'clients'),
      (snap) => {
        setClients(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        console.error('Erro clients:', err);
        setDbError(`Erro ao ler clientes: ${err.message}`);
      }
    );

    const unsubAppts = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'appointments'),
      (snap) => {
        setAppointments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        console.error('Erro appointments:', err);
        setDbError(`Erro ao ler agendamentos: ${err.message}`);
      }
    );

    const unsubBlocks = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'blocks'),
      (snap) => {
        setBlocks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        console.error('Erro blocks:', err);
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'studio'),
      (snap) => {
        if (snap.exists()) {
          setStudioSettings(snap.data());
        }
      },
      (err) => {
        console.error('Erro settings:', err);
      }
    );

    const unsubServices = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'services'),
      (snap) => {
        if (!snap.empty) {
          const remote = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
          setServicesList(remote);
        } else {
          setServicesList(DEFAULT_SERVICES);
        }
      },
      (err) => {
        console.error('Erro services:', err);
      }
    );

    return () => {
      unsubStaff();
      unsubClients();
      unsubAppts();
      unsubBlocks();
      unsubSettings();
      unsubServices();
    };
  }, []);

  const handleLogin = (profile) => {
    setActiveProfile(profile);
    localStorage.setItem('inspirese_profile', JSON.stringify(profile));
    if (profile.role === 'professional') {
      setSelectedProfFilter(profile.id);
    } else {
      setSelectedProfFilter('all');
    }
  };

  const handleLogout = () => {
    setActiveProfile(null);
    localStorage.removeItem('inspirese_profile');
  };

  const professionals = useMemo(
    () => staffList.filter((s) => s.role === 'professional'),
    [staffList]
  );

  // Filtro de agendamentos do dia exato selecionado na Central de Lembretes
  const upcomingReminders = useMemo(() => {
    if (!activeProfile) return [];
    const today = new Date();
    const todayClean = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0);

    // Offset exato: 0 = Hoje, 1 = Amanhã, 3 = 3 dias, 5 = 5 dias
    const targetDate = new Date(todayClean);
    targetDate.setDate(todayClean.getDate() + reminderLookaheadDays);
    const targetISO = toISODate(targetDate);

    const isProf = activeProfile.role === 'professional';
    return appointments
      .filter((a) => {
        if (a.status === 'cancelled' || a.status === 'completed') return false;
        if (a.date !== targetISO) return false;
        if (isProf && a.professionalId !== activeProfile.id) return false;
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [appointments, activeProfile, reminderLookaheadDays]);

  const pendingRemindersCount = useMemo(
    () => upcomingReminders.filter((a) => !a.reminderSent).length,
    [upcomingReminders]
  );

  if (!activeProfile) {
    return (
      <LoginScreen
        staffList={staffList}
        onLogin={handleLogin}
        logoUrl={studioSettings.logoUrl}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F5] text-[#231F20] flex flex-col">
      {/* Cabeçalho Principal */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E8D8D5] px-3 sm:px-5 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <InspireLogo logoUrl={studioSettings.logoUrl} />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#FAF7F5] border border-[#E8D8D5] text-[10px] font-extrabold text-[#B56576]">
              {APP_VERSION}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Botão Sino de Lembretes */}
            <button
              type="button"
              onClick={() => setIsRemindersOpen(true)}
              className="relative p-2 rounded-2xl bg-[#FAF7F5] hover:bg-[#FADADD]/40 border border-[#E8D8D5] transition-colors"
              title="Central de Lembretes"
            >
              <Bell className="w-4 h-4 text-[#231F20]" />
              {pendingRemindersCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm">
                  {pendingRemindersCount}
                </span>
              )}
            </button>

            {/* Botão Logins Equipe & Produtos/Serviços (Master) */}
            {activeProfile.role === 'master' && (
              <>
                <button
                  type="button"
                  onClick={() => setIsServicesModalOpen(true)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FAF7F5] hover:bg-[#FADADD]/40 border border-[#E8D8D5] text-xs font-bold text-[#6D5959]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#B56576]" />
                  Produtos & Serviços
                </button>
                <button
                  type="button"
                  onClick={() => setIsStaffAccessOpen(true)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FAF7F5] hover:bg-[#FADADD]/40 border border-[#E8D8D5] text-xs font-bold text-[#6D5959]"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Logins Equipe
                </button>
              </>
            )}

            {/* Card do Usuário (abre Meu Perfil) */}
            <button
              type="button"
              onClick={() => setIsUserProfileOpen(true)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-2xl bg-[#FAF7F5] hover:bg-[#FADADD]/40 border border-[#E8D8D5] transition-colors"
            >
              <StaffAvatar person={activeProfile} size="sm" />
              <div className="text-left hidden sm:block">
                <div className="text-xs font-extrabold text-[#231F20] leading-tight">
                  {activeProfile.name}
                </div>
                <div className="text-[10px] font-semibold text-[#B56576] leading-tight">
                  Meu Perfil
                </div>
              </div>
            </button>

            {/* Sair */}
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-2xl bg-[#FAF7F5] hover:bg-rose-50 border border-[#E8D8D5] text-[#6D5959] hover:text-rose-600 transition-colors"
              title="Sair"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Aviso de erro de banco de dados (se houver) */}
      {dbError && (
        <div className="max-w-7xl w-full mx-auto px-4 pt-3">
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl px-4 py-2.5 text-xs font-bold flex items-center justify-between">
            <span>{dbError}</span>
            <button onClick={() => setDbError('')} className="ml-2 underline">Fechar</button>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-2 sm:px-4 py-3 pb-24">
        {activeTab === 'agenda' && (
          <AgendaGendoView
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            professionals={professionals}
            selectedProfFilter={selectedProfFilter}
            onChangeProfFilter={setSelectedProfFilter}
            appointments={appointments}
            blocks={blocks}
            activeProfile={activeProfile}
            onSelectAppt={(appt) => setSelectedAppt(appt)}
            onOpenNewAppt={() => setIsNewApptOpen(true)}
            onOpenNewBlock={() => setIsNewBlockOpen(true)}
          />
        )}

        {activeTab === 'clientes' && (
          <ClientesView
            clients={clients}
            onAddClient={async (data) => {
              try {
                await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'clients'), data);
                notify('Cliente cadastrada com sucesso!');
              } catch (err) {
                setDbError(`Erro ao salvar cliente: ${err.message}`);
              }
            }}
            onDeleteClient={async (id) => {
              try {
                await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'clients', id));
                notify('Cliente removida.');
              } catch (err) {
                setDbError(`Erro ao remover cliente: ${err.message}`);
              }
            }}
          />
        )}

        {activeTab === 'desempenho' && (
          <DesempenhoView
            appointments={appointments}
            professionals={professionals}
            activeProfile={activeProfile}
          />
        )}

        {activeTab === 'financeiro' && (
          <FinanceiroView
            appointments={appointments}
            professionals={professionals}
            activeProfile={activeProfile}
          />
        )}
      </main>

      {/* Barra de Navegação Inferior (Mobile & Desktop) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-[#E8D8D5] px-2 py-1.5">
        <div className="max-w-lg mx-auto flex items-center justify-around">
          <button
            onClick={() => setActiveTab('agenda')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold ${
              activeTab === 'agenda' ? 'text-[#B56576]' : 'text-[#6D5959]'
            }`}
          >
            <Calendar className="w-5 h-5" />
            Agenda
          </button>

          <button
            onClick={() => setActiveTab('clientes')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold ${
              activeTab === 'clientes' ? 'text-[#B56576]' : 'text-[#6D5959]'
            }`}
          >
            <Users className="w-5 h-5" />
            Clientes
          </button>

          <button
            onClick={() => setIsNewApptOpen(true)}
            className="w-12 h-12 -mt-6 rounded-full bg-[#231F20] text-[#FADADD] shadow-lg flex items-center justify-center border-4 border-[#FAF7F5] hover:scale-105 transition-transform"
            title="Novo Agendamento"
          >
            <Plus className="w-6 h-6" />
          </button>

          <button
            onClick={() => setActiveTab('desempenho')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold ${
              activeTab === 'desempenho' ? 'text-[#B56576]' : 'text-[#6D5959]'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            Desempenho
          </button>

          {activeProfile.role !== 'reception' && (
            <button
              onClick={() => setActiveTab('financeiro')}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold ${
                activeTab === 'financeiro' ? 'text-[#B56576]' : 'text-[#6D5959]'
              }`}
            >
              <Wallet className="w-5 h-5" />
              Financeiro
            </button>
          )}
        </div>
      </nav>

      {/* Modais */}
      {isNewApptOpen && (
        <NewAppointmentModal
          selectedDate={selectedDate}
          professionals={professionals}
          servicesList={servicesList}
          clients={clients}
          activeProfile={activeProfile}
          onClose={() => setIsNewApptOpen(false)}
          onSave={async (dataOrList) => {
            try {
              const items = Array.isArray(dataOrList) ? dataOrList : [dataOrList];
              for (const item of items) {
                await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'appointments'), item);
              }
              setIsNewApptOpen(false);
              notify(
                items.length > 1
                  ? 'Atendimento duplo salvo para as duas profissionais!'
                  : 'Agendamento salvo com sucesso!'
              );
            } catch (err) {
              setDbError(`Erro ao salvar agendamento: ${err.message}`);
            }
          }}
        />
      )}

      {isNewBlockOpen && (
        <NewBlockModal
          selectedDate={selectedDate}
          professionals={professionals}
          activeProfile={activeProfile}
          onClose={() => setIsNewBlockOpen(false)}
          onSave={async (data) => {
            try {
              await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'blocks'), data);
              setIsNewBlockOpen(false);
              notify('Horário bloqueado!');
            } catch (err) {
              setDbError(`Erro ao bloquear horário: ${err.message}`);
            }
          }}
        />
      )}

      {selectedAppt && (
        <AppointmentDetailModal
          appt={selectedAppt}
          professionals={professionals}
          activeProfile={activeProfile}
          onClose={() => setSelectedAppt(null)}
          onReschedule={async ({ date, startTime, endTime, professionalId, professionalName }) => {
            if (selectedAppt.isMock) {
              setAppointments((prev) =>
                prev.map((a) =>
                  a.id === selectedAppt.id
                    ? { ...a, date, startTime, endTime, professionalId, professionalName }
                    : a
                )
              );
              setSelectedAppt((prev) =>
                prev ? { ...prev, date, startTime, endTime, professionalId, professionalName } : null
              );
              notify('Data e horário atualizados (modo teste)!');
              return;
            }
            try {
              await updateDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'appointments', selectedAppt.id),
                { date, startTime, endTime, professionalId, professionalName }
              );
              setSelectedAppt((prev) =>
                prev ? { ...prev, date, startTime, endTime, professionalId, professionalName } : null
              );
              notify('Data e horário atualizados com sucesso!');
            } catch (err) {
              setDbError(`Erro ao remarcar atendimento: ${err.message}`);
            }
          }}
          onUpdateStatus={async (newStatus, paymentMethod) => {
            if (selectedAppt.isMock) {
              setAppointments((prev) =>
                prev.map((a) =>
                  a.id === selectedAppt.id
                    ? { ...a, status: newStatus, ...(paymentMethod ? { paymentMethod } : {}) }
                    : a
                )
              );
              setSelectedAppt(null);
              notify(
                newStatus === 'completed'
                  ? 'Atendimento concluído (modo teste)!'
                  : newStatus === 'confirmed'
                  ? 'Agendamento confirmado (modo teste)!'
                  : 'Voltou para Pendente (modo teste)!'
              );
              return;
            }
            try {
              const payload = { status: newStatus };
              if (paymentMethod) payload.paymentMethod = paymentMethod;
              await updateDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'appointments', selectedAppt.id),
                payload
              );
              setSelectedAppt(null);
              notify(
                newStatus === 'completed'
                  ? 'Atendimento concluído e contabilizado!'
                  : newStatus === 'confirmed'
                  ? 'Agendamento confirmado!'
                  : 'Confirmação removida! Horário voltou para Pendente.'
              );
            } catch (err) {
              setDbError(`Erro ao atualizar status: ${err.message}`);
            }
          }}
          onUpdateExtra={async ({ extraPrice, extraDescription, totalPrice }) => {
            if (selectedAppt.isMock) {
              setAppointments((prev) =>
                prev.map((a) =>
                  a.id === selectedAppt.id
                    ? { ...a, extraPrice, extraDescription, totalPrice }
                    : a
                )
              );
              setSelectedAppt((prev) =>
                prev ? { ...prev, extraPrice, extraDescription, totalPrice } : null
              );
              notify('Valor adicional salvo (modo teste)!');
              return;
            }
            try {
              await updateDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'appointments', selectedAppt.id),
                { extraPrice, extraDescription, totalPrice }
              );
              setSelectedAppt((prev) =>
                prev ? { ...prev, extraPrice, extraDescription, totalPrice } : null
              );
              notify('Valor adicional salvo no atendimento!');
            } catch (err) {
              setDbError(`Erro ao salvar acréscimo: ${err.message}`);
            }
          }}
          onDelete={async () => {
            if (selectedAppt.isMock) {
              setAppointments((prev) => prev.filter((a) => a.id !== selectedAppt.id));
              setSelectedAppt(null);
              notify('Agendamento de teste excluído.');
              return;
            }
            try {
              await deleteDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'appointments', selectedAppt.id)
              );
              setSelectedAppt(null);
              notify('Agendamento excluído.');
            } catch (err) {
              setDbError(`Erro ao excluir agendamento: ${err.message}`);
            }
          }}
        />
      )}

      {isRemindersOpen && (
        <RemindersCenterModal
          reminders={upcomingReminders}
          lookaheadDays={reminderLookaheadDays}
          onChangeLookaheadDays={setReminderLookaheadDays}
          onClose={() => setIsRemindersOpen(false)}
          onMarkSent={async (apptId) => {
            const target = appointments.find((a) => a.id === apptId);
            setAppointments((prev) =>
              prev.map((a) => (a.id === apptId ? { ...a, reminderSent: true } : a))
            );
            if (target?.isMock) {
              notify('Lembrete marcado como enviado (modo teste)!');
              return;
            }
            try {
              await updateDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'appointments', apptId),
                { reminderSent: true }
              );
              notify('Lembrete marcado como enviado!');
            } catch (err) {
              setDbError(`Erro ao marcar lembrete: ${err.message}`);
            }
          }}
          onToggleConfirm={async (apptId, newStatus) => {
            const target = appointments.find((a) => a.id === apptId);
            setAppointments((prev) =>
              prev.map((a) => (a.id === apptId ? { ...a, status: newStatus } : a))
            );
            if (target?.isMock) {
              notify(
                newStatus === 'confirmed'
                  ? 'Cliente confirmada (modo teste)!'
                  : 'Voltou para Pendente (modo teste)!'
              );
              return;
            }
            try {
              await updateDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'appointments', apptId),
                { status: newStatus }
              );
              notify(
                newStatus === 'confirmed'
                  ? 'Cliente marcada como confirmada!'
                  : 'Confirmação removida (Pendente).'
              );
            } catch (err) {
              setDbError(`Erro ao atualizar confirmação: ${err.message}`);
            }
          }}
        />
      )}

      {isUserProfileOpen && (
        <UserProfileModal
          profile={activeProfile}
          logoUrl={studioSettings.logoUrl}
          isMaster={activeProfile.role === 'master'}
          onClose={() => setIsUserProfileOpen(false)}
          onSaveProfile={async (updates) => {
            try {
              await setDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'staff', activeProfile.id),
                { ...activeProfile, ...updates },
                { merge: true }
              );
              const updated = { ...activeProfile, ...updates };
              setActiveProfile(updated);
              localStorage.setItem('inspirese_profile', JSON.stringify(updated));
              setIsUserProfileOpen(false);
              notify('Perfil atualizado com sucesso!');
            } catch (err) {
              setDbError(`Erro ao atualizar perfil: ${err.message}`);
            }
          }}
          onSaveLogo={async (newLogoUrl) => {
            try {
              await setDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'studio'),
                { logoUrl: newLogoUrl },
                { merge: true }
              );
              notify('Logo do estúdio atualizada!');
            } catch (err) {
              setDbError(`Erro ao salvar logo: ${err.message}`);
            }
          }}
        />
      )}

      {isStaffAccessOpen && (
        <StaffAccessModal
          staffList={staffList}
          onClose={() => setIsStaffAccessOpen(false)}
          onSaveMember={async (member) => {
            try {
              await setDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'staff', member.id),
                member,
                { merge: true }
              );
              notify(`Acesso de ${member.name} atualizado!`);
            } catch (err) {
              setDbError(`Erro ao salvar acesso: ${err.message}`);
            }
          }}
        />
      )}

      {isServicesModalOpen && (
        <ServicesManagerModal
          servicesList={servicesList}
          onClose={() => setIsServicesModalOpen(false)}
          onSaveService={async (service) => {
            try {
              const id = service.id || `srv_${Date.now()}`;
              await setDoc(
                doc(db, 'artifacts', appId, 'public', 'data', 'services', id),
                { ...service, id },
                { merge: true }
              );
              notify(`Serviço "${service.name}" salvo!`);
            } catch (err) {
              setDbError(`Erro ao salvar serviço: ${err.message}`);
            }
          }}
          onDeleteService={async (id) => {
            try {
              await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'services', id));
              notify('Serviço removido.');
            } catch (err) {
              setDbError(`Erro ao remover serviço: ${err.message}`);
            }
          }}
        />
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#231F20] text-[#FADADD] px-4 py-2.5 rounded-2xl text-xs font-extrabold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toastMsg}
        </div>
      )}
    </div>
  );
}

// ==================== AGENDA (GENDO STYLE FLUIDO) ====================
function AgendaGendoView({
  selectedDate,
  onChangeDate,
  professionals,
  selectedProfFilter,
  onChangeProfFilter,
  appointments,
  blocks,
  activeProfile,
  onSelectAppt,
  onOpenNewAppt,
  onOpenNewBlock
}) {
  const touchStartX = useRef(null);

  const shiftDate = (days) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d + days, 12, 0, 0);
    onChangeDate(toISODate(dt));
  };

  // Dias da semana atual para o seletor rápido
  const weekDays = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const base = new Date(y, m - 1, d, 12, 0, 0);
    const dayOfWeek = base.getDay(); // 0=Dom
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const list = [];
    const labels = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    for (let i = 0; i < 6; i++) {
      const dt = new Date(base);
      dt.setDate(base.getDate() + mondayOffset + i);
      list.push({
        label: labels[i],
        day: dt.getDate(),
        iso: toISODate(dt)
      });
    }
    return list;
  }, [selectedDate]);

  const visibleProfessionals = useMemo(() => {
    if (selectedProfFilter === 'all') return professionals;
    return professionals.filter((p) => p.id === selectedProfFilter);
  }, [professionals, selectedProfFilter]);

  const dayAppts = useMemo(
    () => appointments.filter((a) => a.date === selectedDate && a.status !== 'cancelled'),
    [appointments, selectedDate]
  );

  const dayBlocks = useMemo(
    () => blocks.filter((b) => b.date === selectedDate),
    [blocks, selectedDate]
  );

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 60) {
      shiftDate(diff > 0 ? -1 : 1);
    }
    touchStartX.current = null;
  };

  return (
    <div className="space-y-3">
      {/* Barra de Navegação de Data */}
      <div
        className="bg-white rounded-3xl border border-[#E8D8D5] p-3 shadow-sm space-y-2.5"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenNewBlock}
              className="px-2.5 py-1.5 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-[11px] font-bold text-[#6D5959] flex items-center gap-1"
            >
              <Ban className="w-3.5 h-3.5" />
              Bloquear
            </button>
            <button
              onClick={onOpenNewAppt}
              className="px-3 py-1.5 rounded-xl bg-[#231F20] text-[#FADADD] text-[11px] font-extrabold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Novo
            </button>
          </div>
        </div>

        {/* Dias da semana */}
        <div className="grid grid-cols-6 gap-1.5">
          {weekDays.map((w) => {
            const active = w.iso === selectedDate;
            return (
              <button
                key={w.iso}
                onClick={() => onChangeDate(w.iso)}
                className={`py-2 rounded-2xl text-center transition-all ${
                  active
                    ? 'bg-[#231F20] text-[#FADADD] shadow-sm'
                    : 'bg-[#FAF7F5] text-[#6D5959] hover:bg-[#FADADD]/30'
                }`}
              >
                <div className="text-[9px] font-bold">{w.label}</div>
                <div className="text-sm font-extrabold">{w.day}</div>
              </button>
            );
          })}
        </div>

        {/* Filtro de Profissionais */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            onClick={() => onChangeProfFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border ${
              selectedProfFilter === 'all'
                ? 'bg-[#231F20] text-[#FADADD] border-[#231F20]'
                : 'bg-[#FAF7F5] text-[#6D5959] border-[#E8D8D5]'
            }`}
          >
            Todas ({professionals.length})
          </button>
          {professionals.map((p) => (
            <button
              key={p.id}
              onClick={() => onChangeProfFilter(p.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold whitespace-nowrap border ${
                selectedProfFilter === p.id
                  ? 'bg-[#231F20] text-[#FADADD] border-[#231F20]'
                  : 'bg-[#FAF7F5] text-[#6D5959] border-[#E8D8D5]'
              }`}
            >
              <StaffAvatar person={p} size="sm" />
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grade de Horários com Coluna Esquerda e Cabeçalho Fixos */}
      <div className="bg-white rounded-3xl border border-[#E8D8D5] shadow-sm overflow-hidden">
        <div className="overflow-auto max-h-[68vh] relative">
          <div className="flex min-w-max">
            {/* Coluna fixa de horários */}
            <div className="sticky left-0 z-20 bg-white border-r border-[#E8D8D5] w-14 shrink-0">
              <div className="sticky top-0 z-30 h-14 bg-[#FAF7F5] border-b border-[#E8D8D5] flex items-center justify-center text-[10px] font-extrabold text-[#6D5959]">
                Hora
              </div>
              {TIME_SLOTS.map((slot) => (
                <div
                  key={slot}
                  style={{ height: `${SLOT_HEIGHT}px` }}
                  className="border-b border-[#E8D8D5]/60 px-1 flex items-start justify-center pt-0.5 text-[10px] font-bold text-[#6D5959]"
                >
                  {slot}
                </div>
              ))}
            </div>

            {/* Colunas das Profissionais */}
            <div className="flex flex-1">
              {visibleProfessionals.map((prof) => {
                const profAppts = dayAppts.filter((a) => a.professionalId === prof.id);
                const profBlocks = dayBlocks.filter((b) => b.professionalId === prof.id);

                return (
                  <div
                    key={prof.id}
                    className="min-w-[160px] flex-1 border-r border-[#E8D8D5] last:border-r-0 relative"
                  >
                    {/* Cabeçalho fixo da profissional */}
                    <div className="sticky top-0 z-10 h-14 bg-[#FAF7F5] border-b border-[#E8D8D5] px-2 flex items-center justify-center gap-2">
                      <StaffAvatar person={prof} size="sm" />
                      <span className="text-xs font-extrabold text-[#231F20] truncate">
                        {prof.name}
                      </span>
                    </div>

                    {/* Área dos slots */}
                    <div className="relative" style={{ height: `${TIME_SLOTS.length * SLOT_HEIGHT}px` }}>
                      {TIME_SLOTS.map((slot) => (
                        <div
                          key={slot}
                          style={{ height: `${SLOT_HEIGHT}px` }}
                          className="border-b border-[#E8D8D5]/40"
                        />
                      ))}

                      {/* Bloqueios */}
                      {profBlocks.map((blk) => {
                        const startMin = timeToMinutes(blk.startTime) - START_HOUR * 60;
                        const endMin = timeToMinutes(blk.endTime) - START_HOUR * 60;
                        const top = (startMin / 30) * SLOT_HEIGHT;
                        const height = Math.max(((endMin - startMin) / 30) * SLOT_HEIGHT, 24);
                        return (
                          <div
                            key={blk.id}
                            style={{ top: `${top}px`, height: `${height}px` }}
                            className="absolute left-1 right-1 rounded-xl bg-slate-200/90 border border-slate-300 text-slate-700 p-1.5 text-[10px] font-bold overflow-hidden"
                          >
                            <div className="flex items-center gap-1">
                              <Ban className="w-3 h-3" />
                              Bloqueado
                            </div>
                            <div className="text-[9px] truncate">{blk.reason}</div>
                          </div>
                        );
                      })}

                      {/* Agendamentos */}
                      {profAppts.map((appt) => {
                        const startMin = timeToMinutes(appt.startTime) - START_HOUR * 60;
                        const dur = Number(appt.duration || 60);
                        const top = (startMin / 30) * SLOT_HEIGHT;
                        const height = Math.max((dur / 30) * SLOT_HEIGHT - 2, 34);

                        const colorClass =
                          appt.status === 'completed'
                            ? 'bg-sky-100 border-sky-300 text-sky-900'
                            : appt.status === 'confirmed'
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                            : 'bg-amber-100 border-amber-300 text-amber-900';

                        return (
                          <button
                            key={appt.id}
                            type="button"
                            onClick={() => onSelectAppt(appt)}
                            style={{ top: `${top}px`, height: `${height}px` }}
                            className={`absolute left-1 right-1 rounded-xl border p-1.5 text-left shadow-sm overflow-hidden transition-transform active:scale-95 ${colorClass}`}
                          >
                            <div className="text-[9px] font-extrabold leading-tight flex items-center justify-between gap-1">
                              <span>{appt.startTime} - {appt.endTime}</span>
                              {appt.reminderSent && <span title="Lembrete enviado">📩</span>}
                            </div>
                            <div className="text-[11px] font-extrabold truncate leading-tight">
                              {appt.clientName}
                            </div>
                            <div className="text-[9px] font-semibold truncate opacity-85">
                              {appt.serviceName}
                              {Number(appt.extraPrice || 0) > 0 && ` (+${formatCurrency(appt.extraPrice)})`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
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

// ==================== CLIENTES ====================
function ClientesView({ clients, onAddClient, onDeleteClient }) {
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients
      .filter((c) => !q || c.name?.toLowerCase().includes(q) || c.phone?.includes(q))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [clients, search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddClient({ name: name.trim(), phone: phone.trim(), createdAt: new Date().toISOString() });
    setName('');
    setPhone('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-[#E8D8D5] p-4 shadow-sm">
        <h2 className="text-sm font-extrabold text-[#231F20] mb-3 flex items-center gap-1.5">
          <UserPlus className="w-4 h-4 text-[#B56576]" />
          Cadastrar Nova Cliente
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            required
            placeholder="Nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] text-sm"
          />
          <input
            type="tel"
            placeholder="WhatsApp (ex: 17999999999)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="px-3 py-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] text-sm"
          />
          <button
            type="submit"
            className="py-2.5 rounded-2xl bg-[#231F20] text-[#FADADD] font-extrabold text-sm"
          >
            Salvar Cliente
          </button>
        </form>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8D8D5] p-4 shadow-sm space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6D5959] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] text-sm"
          />
        </div>

        <div className="divide-y divide-[#E8D8D5]">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-xs font-bold text-[#6D5959]">
              Nenhuma cliente encontrada.
            </div>
          ) : (
            filtered.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold text-[#231F20]">{c.name}</div>
                  <div className="text-xs text-[#6D5959]">{c.phone || 'Sem telefone'}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  {c.phone && (
                    <a
                      href={`https://wa.me/55${cleanPhone(c.phone)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    onClick={() => onDeleteClient(c.id)}
                    className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== DESEMPENHO ====================
function DesempenhoView({ appointments, professionals, activeProfile }) {
  const isProf = activeProfile.role === 'professional';
  const isReception = activeProfile.role === 'reception';
  const [periodMode, setPeriodMode] = useState('weekly'); // 'weekly' | 'monthly' | 'quarterly'
  const [periodOffset, setPeriodOffset] = useState(0);

  const now = new Date();
  const todayClean = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);

  const getWeekBounds = (offsetWeeks = 0) => {
    const base = new Date(todayClean);
    base.setDate(base.getDate() + offsetWeeks * 7);
    const day = base.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(base);
    mon.setDate(base.getDate() + diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return { start: toISODate(mon), end: toISODate(sun) };
  };

  const getMonthBounds = (offsetMonths = 0) => {
    const start = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1);
    const end = new Date(now.getFullYear(), now.getMonth() + offsetMonths + 1, 0);
    return { start: toISODate(start), end: toISODate(end), dateObj: start };
  };

  const getQuarterBounds = (offsetQuarters = 0) => {
    const currentQ = Math.floor(now.getMonth() / 3);
    const startMonth = (currentQ + offsetQuarters) * 3;
    const start = new Date(now.getFullYear(), startMonth, 1);
    const end = new Date(now.getFullYear(), startMonth + 3, 0);
    return { start: toISODate(start), end: toISODate(end), dateObj: start };
  };

  const activeBounds = useMemo(() => {
    if (periodMode === 'weekly') return getWeekBounds(periodOffset);
    if (periodMode === 'quarterly') return getQuarterBounds(periodOffset);
    return getMonthBounds(periodOffset);
  }, [periodMode, periodOffset]);

  const prevBounds = useMemo(() => {
    if (periodMode === 'weekly') return getWeekBounds(periodOffset - 1);
    if (periodMode === 'quarterly') return getQuarterBounds(periodOffset - 1);
    return getMonthBounds(periodOffset - 1);
  }, [periodMode, periodOffset]);

  const periodLabel = useMemo(() => {
    if (periodMode === 'weekly') {
      const prefix = periodOffset === 0 ? 'Semana Atual • ' : periodOffset === -1 ? 'Semana Passada • ' : '';
      return `${prefix}${formatDateBR(activeBounds.start)} a ${formatDateBR(activeBounds.end)}`;
    }
    if (periodMode === 'quarterly') {
      const qNum = Math.floor(activeBounds.dateObj.getMonth() / 3) + 1;
      const yr = activeBounds.dateObj.getFullYear();
      const prefix = periodOffset === 0 ? 'Trimestre Atual • ' : '';
      return `${prefix}${qNum}º Trimestre de ${yr}`;
    }
    const label = activeBounds.dateObj.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return periodOffset === 0 ? `Mês Atual • ${label}` : label;
  }, [periodMode, periodOffset, activeBounds]);

  // Todos os agendamentos do período (para status e expectativa)
  const periodAllAppts = useMemo(() => {
    return appointments.filter((a) => {
      if (a.status === 'cancelled') return false;
      if (a.date < activeBounds.start || a.date > activeBounds.end) return false;
      if (isProf && a.professionalId !== activeProfile.id) return false;
      return true;
    });
  }, [appointments, activeBounds, isProf, activeProfile.id]);

  const statusCounts = useMemo(() => {
    return {
      completed: periodAllAppts.filter((a) => a.status === 'completed').length,
      confirmed: periodAllAppts.filter((a) => a.status === 'confirmed').length,
      pending: periodAllAppts.filter((a) => a.status === 'pending' || !a.status).length,
      total: periodAllAppts.length
    };
  }, [periodAllAppts]);

  const completionPct = statusCounts.total > 0
    ? Math.round((statusCounts.completed / statusCounts.total) * 100)
    : 0;

  const periodCompletedAppts = useMemo(
    () => periodAllAppts.filter((a) => a.status === 'completed'),
    [periodAllAppts]
  );

  const prevCompletedAppts = useMemo(() => {
    return appointments.filter((a) => {
      if (a.status !== 'completed') return false;
      if (a.date < prevBounds.start || a.date > prevBounds.end) return false;
      if (isProf && a.professionalId !== activeProfile.id) return false;
      return true;
    });
  }, [appointments, prevBounds, isProf, activeProfile.id]);

  const sumVal = (list) =>
    list.reduce((acc, a) => acc + Number(a.totalPrice ?? a.price ?? 0), 0);

  const currentTotal = sumVal(periodCompletedAppts);
  const prevTotal = sumVal(prevCompletedAppts);
  const maxCompare = Math.max(currentTotal, prevTotal, 1);

  // Atendimentos por Profissional no período (Master / Recepção)
  const profStats = useMemo(() => {
    return professionals
      .map((p) => {
        const all = periodAllAppts.filter((a) => a.professionalId === p.id);
        const done = all.filter((a) => a.status === 'completed');
        const totalVal = sumVal(done);
        return {
          prof: p,
          planned: all.length,
          completed: done.length,
          totalVal
        };
      })
      .sort((a, b) => b.completed - a.completed || b.planned - a.planned);
  }, [professionals, periodAllAppts]);

  // Distribuição por serviço (Período Atual vs. Anterior)
  const serviceStats = useMemo(() => {
    const map = {};
    periodCompletedAppts.forEach((a) => {
      const name = a.serviceName || 'Outro';
      if (!map[name]) map[name] = { name, count: 0, prevCount: 0, total: 0 };
      map[name].count += 1;
      map[name].total += Number(a.totalPrice ?? a.price ?? 0);
    });
    prevCompletedAppts.forEach((a) => {
      const name = a.serviceName || 'Outro';
      if (!map[name]) map[name] = { name, count: 0, prevCount: 0, total: 0 };
      map[name].prevCount += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count || b.prevCount - a.prevCount);
  }, [periodCompletedAppts, prevCompletedAppts]);

  const currentServiceStats = useMemo(
    () => serviceStats.filter((s) => s.count > 0),
    [serviceStats]
  );

  const totalServicesCount = currentServiceStats.reduce((acc, s) => acc + s.count, 0) || 1;
  const donutColors = ['#231F20', '#B56576', '#E5989B', '#D4A373', '#6D6875', '#8E9AAF'];
  let cumulativePct = 0;
  const donutSegments = currentServiceStats.slice(0, 6).map((s, idx) => {
    const pct = (s.count / totalServicesCount) * 100;
    const seg = { ...s, pct, offset: cumulativePct, color: donutColors[idx % donutColors.length] };
    cumulativePct += pct;
    return seg;
  });

  const buildWhatsappSummary = () => {
    let msg = isProf
      ? `✨ *Meu Desempenho — ${activeProfile.name}*\n`
      : `📊 *Resumo de Desempenho — Inspire-se Nails Studio*\n`;
    msg += `Período: ${periodLabel}\n\n`;
    msg += `• Previstos: *${statusCounts.total}* | Concluídos: *${statusCounts.completed}* (${completionPct}%)\n`;
    msg += `• Confirmados: *${statusCounts.confirmed}* | Aguardando: *${statusCounts.pending}*\n`;
    if (!isReception) msg += `• Faturamento Concluído: *${formatCurrency(currentTotal)}*\n`;
    return encodeURIComponent(msg);
  };

  return (
    <div className="space-y-4">
      {/* Seletor Semanal | Mensal | Trimestral + Navegador */}
      <div className="bg-white rounded-3xl border border-[#E8D8D5] p-3 shadow-sm space-y-2.5">
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'weekly', label: 'Semanal' },
            { id: 'monthly', label: 'Mensal' },
            { id: 'quarterly', label: 'Trimestral' }
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setPeriodMode(m.id);
                setPeriodOffset(0);
              }}
              className={`py-2 rounded-2xl text-xs font-extrabold border transition-all ${
                periodMode === m.id
                  ? 'bg-[#231F20] text-[#FADADD] border-[#231F20]'
                  : 'bg-[#FAF7F5] text-[#6D5959] border-[#E8D8D5]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setPeriodOffset((o) => o - 1)}
            className="p-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5]"
            title="Período anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <div className="text-xs font-extrabold text-[#231F20] capitalize">
              {periodLabel}
            </div>
            <div className="text-[10px] font-semibold text-[#B56576]">
              Comparando com período anterior
            </div>
          </div>
          <button
            onClick={() => setPeriodOffset((o) => o + 1)}
            className="p-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5]"
            title="Próximo período"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cabeçalho Personalizado */}
      <div className="bg-white rounded-3xl border border-[#E8D8D5] p-4 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <StaffAvatar person={activeProfile} size="lg" />
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-[#231F20] truncate">
              {isProf ? `Olá, ${activeProfile.name}! ✨` : 'Desempenho da Equipe'}
            </h2>
            <p className="text-xs font-semibold text-[#6D5959]">
              <span className="text-[#B56576] font-extrabold">{statusCounts.completed}</span> de{' '}
              <span className="font-extrabold text-[#231F20]">{statusCounts.total}</span> atendimentos concluídos
              {!isReception && <> • {formatCurrency(currentTotal)}</>}
            </p>
          </div>
        </div>
        <a
          href={`https://wa.me/?text=${buildWhatsappSummary()}`}
          target="_blank"
          rel="noreferrer"
          className="px-3 py-2 rounded-2xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>

      {/* Expectativa de Atendimento (Previstos vs. Concluídos) */}
      <div className="bg-[#231F20] text-white rounded-3xl p-4 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#FADADD]/90">
              Expectativa de Atendimentos
            </div>
            <div className="text-xl font-extrabold mt-0.5">
              {statusCounts.completed} <span className="text-sm font-semibold text-white/70">/ {statusCounts.total} previstos</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-emerald-400">{completionPct}%</div>
            <div className="text-[10px] font-bold text-white/70">concluídos</div>
          </div>
        </div>
        <div className="h-3 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-emerald-400 rounded-full transition-all"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Status da Agenda (Concluídos / Confirmados / Aguardando) */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-sky-50 rounded-2xl border border-sky-200 p-3 text-center">
          <div className="text-[10px] font-extrabold text-sky-700 uppercase">Concluídos</div>
          <div className="text-2xl font-extrabold text-sky-900 mt-0.5">{statusCounts.completed}</div>
        </div>
        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-3 text-center">
          <div className="text-[10px] font-extrabold text-emerald-700 uppercase">Confirmados</div>
          <div className="text-2xl font-extrabold text-emerald-900 mt-0.5">{statusCounts.confirmed}</div>
        </div>
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-3 text-center">
          <div className="text-[10px] font-extrabold text-amber-700 uppercase">Aguardando</div>
          <div className="text-2xl font-extrabold text-amber-900 mt-0.5">{statusCounts.pending}</div>
        </div>
      </div>

      {/* Comparativo: Período Atual vs. Anterior */}
      <div className="bg-white rounded-3xl border border-[#E8D8D5] p-4 space-y-3">
        <div className="text-xs font-extrabold text-[#231F20]">
          {periodMode === 'weekly'
            ? 'Semana Selecionada vs. Semana Anterior'
            : periodMode === 'quarterly'
            ? 'Trimestre Selecionado vs. Anterior'
            : 'Mês Selecionado vs. Mês Anterior'}
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span>Período Atual</span>
              <span>
                {periodCompletedAppts.length} atend.
                {!isReception && ` • ${formatCurrency(currentTotal)}`}
              </span>
            </div>
            <div className="h-3 rounded-full bg-[#FAF7F5] overflow-hidden">
              <div
                className="h-full bg-[#B56576] rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    (isReception
                      ? periodCompletedAppts.length / Math.max(periodCompletedAppts.length, prevCompletedAppts.length, 1)
                      : currentTotal / maxCompare) * 100
                  )}%`
                }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] font-bold mb-1 text-[#6D5959]">
              <span>Período Anterior</span>
              <span>
                {prevCompletedAppts.length} atend.
                {!isReception && ` • ${formatCurrency(prevTotal)}`}
              </span>
            </div>
            <div className="h-3 rounded-full bg-[#FAF7F5] overflow-hidden">
              <div
                className="h-full bg-slate-300 rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    (isReception
                      ? prevCompletedAppts.length / Math.max(periodCompletedAppts.length, prevCompletedAppts.length, 1)
                      : prevTotal / maxCompare) * 100
                  )}%`
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Atendimentos por Profissional (Visão Master e Recepção) */}
      {!isProf && (
        <div className="bg-white rounded-3xl border border-[#E8D8D5] p-4 shadow-sm space-y-3">
          <div className="text-xs font-extrabold text-[#231F20]">
            Atendimentos por Profissional ({periodMode === 'weekly' ? 'Semana' : periodMode === 'quarterly' ? 'Trimestre' : 'Mês'})
          </div>
          <div className="space-y-2">
            {profStats.map((s) => (
              <div
                key={s.prof.id}
                className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <StaffAvatar person={s.prof} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#231F20] truncate">{s.prof.name}</div>
                    <div className="text-[10px] font-semibold text-[#6D5959]">
                      {s.completed} concluído(s) de {s.planned} previsto(s)
                    </div>
                  </div>
                </div>
                {!isReception && (
                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold text-emerald-700">{formatCurrency(s.totalVal)}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gráfico de Pizza (Donut) por tipo de serviço */}
      <div className="bg-white rounded-3xl border border-[#E8D8D5] p-4 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold text-[#231F20]">
            Distribuição por Tipo de Serviço ({periodMode === 'weekly' ? 'Semana' : periodMode === 'quarterly' ? 'Trimestre' : 'Mês'})
          </div>
          <span className="text-[10px] font-bold text-[#B56576]">
            {periodCompletedAppts.length} concluído(s)
          </span>
        </div>
        {currentServiceStats.length === 0 ? (
          <div className="text-center py-6 text-xs font-bold text-[#6D5959]">
            Nenhum atendimento concluído neste período ainda.
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-36 h-36 -rotate-90">
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.name}
                    cx="18"
                    cy="18"
                    r="14"
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth="6"
                    strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
                    strokeDashoffset={-seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-xl font-extrabold text-[#231F20] leading-none">
                  {periodCompletedAppts.length}
                </span>
                <span className="text-[9px] font-bold text-[#6D5959] mt-0.5">
                  atend.
                </span>
              </div>
            </div>
            <div className="flex-1 w-full space-y-2">
              {donutSegments.map((seg) => {
                const diff = seg.count - seg.prevCount;
                return (
                  <div key={seg.name} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                      <div className="min-w-0">
                        <div className="font-bold text-[#231F20] truncate">{seg.name}</div>
                        <div className="text-[10px] font-semibold text-[#6D5959]">
                          {Math.round(seg.pct)}% do total • Anterior: {seg.prevCount}x
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-extrabold text-[#231F20]">
                        {seg.count}x
                        {diff !== 0 && (
                          <span className={`ml-1 text-[10px] font-extrabold ${diff > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                            {diff > 0 ? `+${diff}` : diff}
                          </span>
                        )}
                      </div>
                      {!isReception && (
                        <div className="text-[10px] font-bold text-emerald-700">
                          {formatCurrency(seg.total)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== FINANCEIRO (CICLO SEMANAL + C6 YASMINE) ====================
function FinanceiroView({ appointments, professionals, activeProfile }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const isMaster = activeProfile.role === 'master';
  const isYasmine = activeProfile.id === 'yasmine';
  const isStandardProf = activeProfile.role === 'professional' && !isYasmine;

  const getWeekBounds = (offset = 0) => {
    const now = new Date();
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
    base.setDate(base.getDate() + offset * 7);
    const day = base.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(base);
    mon.setDate(base.getDate() + diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return { start: toISODate(mon), end: toISODate(sun) };
  };

  const currentWeek = useMemo(() => getWeekBounds(weekOffset), [weekOffset]);
  const prevWeek = useMemo(() => getWeekBounds(weekOffset - 1), [weekOffset]);

  const weekCompleted = useMemo(
    () =>
      appointments.filter(
        (a) => a.status === 'completed' && a.date >= currentWeek.start && a.date <= currentWeek.end
      ),
    [appointments, currentWeek]
  );

  const prevWeekCompleted = useMemo(
    () =>
      appointments.filter(
        (a) => a.status === 'completed' && a.date >= prevWeek.start && a.date <= prevWeek.end
      ),
    [appointments, prevWeek]
  );

  // Equipe 50/50 (exclui Yasmine)
  const standardProfs = useMemo(
    () => professionals.filter((p) => p.id !== 'yasmine'),
    [professionals]
  );

  const profSummaries = useMemo(() => {
    return standardProfs.map((p) => {
      const list = weekCompleted.filter((a) => a.professionalId === p.id);
      const prevList = prevWeekCompleted.filter((a) => a.professionalId === p.id);
      const gross = list.reduce((acc, a) => acc + Number(a.totalPrice ?? a.price ?? 0), 0);
      const prevGross = prevList.reduce((acc, a) => acc + Number(a.totalPrice ?? a.price ?? 0), 0);
      return {
        prof: p,
        count: list.length,
        gross,
        half: gross * 0.5,
        prevGross,
        prevHalf: prevGross * 0.5
      };
    });
  }, [standardProfs, weekCompleted, prevWeekCompleted]);

  // Evolução das últimas 4 semanas (gráfico de barras)
  const last4Weeks = useMemo(() => {
    const items = [];
    for (let i = 3; i >= 0; i--) {
      const bounds = getWeekBounds(weekOffset - i);
      const list = appointments.filter((a) => {
        if (a.status !== 'completed') return false;
        if (a.date < bounds.start || a.date > bounds.end) return false;
        if (isStandardProf) return a.professionalId === activeProfile.id;
        if (isYasmine) return a.professionalId === 'yasmine';
        return true;
      });
      const gross = list.reduce((acc, a) => acc + Number(a.totalPrice ?? a.price ?? 0), 0);
      const value = isStandardProf ? gross * 0.5 : gross;
      const startParts = bounds.start.split('-');
      items.push({
        label: i === 0 ? 'Atual' : `${startParts[2]}/${startParts[1]}`,
        value,
        gross,
        count: list.length,
        isCurrent: i === 0
      });
    }
    return items;
  }, [appointments, weekOffset, isStandardProf, isYasmine, activeProfile.id]);

  const max4Weeks = Math.max(...last4Weeks.map((w) => w.value), 1);

  // Cálculos C6 da Yasmine
  const yasmineAppts = useMemo(
    () => weekCompleted.filter((a) => a.professionalId === 'yasmine'),
    [weekCompleted]
  );

  const yasmineC6 = useMemo(() => {
    const buckets = {
      credit: { count: 0, gross: 0, net: 0, fee: 0 },
      debit: { count: 0, gross: 0, net: 0, fee: 0 },
      pix: { count: 0, gross: 0, net: 0, fee: 0 }
    };
    yasmineAppts.forEach((a) => {
      const method = a.paymentMethod || 'pix';
      const gross = Number(a.totalPrice ?? a.price ?? 0);
      const net = getC6NetAmount(gross, method);
      const fee = gross - net;
      const key = buckets[method] ? method : 'pix';
      buckets[key].count += 1;
      buckets[key].gross += gross;
      buckets[key].net += net;
      buckets[key].fee += fee;
    });
    const totalGross = buckets.credit.gross + buckets.debit.gross + buckets.pix.gross;
    const totalNet = buckets.credit.net + buckets.debit.net + buckets.pix.net;
    const totalFee = totalGross - totalNet;
    return { buckets, totalGross, totalNet, totalFee };
  }, [yasmineAppts]);

  const mySummary = isStandardProf
    ? profSummaries.find((s) => s.prof.id === activeProfile.id) || {
        count: 0,
        gross: 0,
        half: 0,
        prevGross: 0,
        prevHalf: 0
      }
    : null;

  const teamGross = profSummaries.reduce((acc, s) => acc + s.gross, 0);
  const teamStudioShare = profSummaries.reduce((acc, s) => acc + s.half, 0);

  const buildWhatsappClosing = () => {
    let msg = `💰 *Fechamento Semanal — Inspire-se Nails Studio*\nPeríodo: ${formatDateBR(currentWeek.start)} a ${formatDateBR(currentWeek.end)}\n\n`;
    profSummaries.forEach((s) => {
      msg += `• *${s.prof.name}*: ${s.count} atend. | Bruto ${formatCurrency(s.gross)} | Repasse 50%: *${formatCurrency(s.half)}*\n`;
    });
    msg += `\nTotal Repasses Equipe: *${formatCurrency(teamStudioShare)}*`;
    if (yasmineAppts.length > 0) {
      msg += `\n\n💳 *Yasmine (Banco C6)*:\n• Bruto: ${formatCurrency(yasmineC6.totalGross)}\n• Taxas C6: -${formatCurrency(yasmineC6.totalFee)}\n• Líquido: *${formatCurrency(yasmineC6.totalNet)}*`;
    }
    return encodeURIComponent(msg);
  };

  const buildIndividualWhatsapp = (s) => {
    const msg =
      `✨ *Fechamento Semanal — ${s.prof.name}*\n` +
      `Período: ${formatDateBR(currentWeek.start)} a ${formatDateBR(currentWeek.end)}\n\n` +
      `• Atendimentos concluídos: *${s.count}*\n` +
      `• Total Bruto: ${formatCurrency(s.gross)}\n` +
      `• Repasse ao Estúdio (50%): *${formatCurrency(s.half)}*\n` +
      `• Fica com você (50%): *${formatCurrency(s.half)}*`;
    return encodeURIComponent(msg);
  };

  return (
    <div className="space-y-4">
      {/* Navegador de Semana */}
      <div className="bg-white rounded-3xl border border-[#E8D8D5] p-3.5 shadow-sm flex items-center justify-between gap-2">
        <button
          onClick={() => setWeekOffset((w) => w - 1)}
          className="p-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <div className="text-xs font-extrabold text-[#231F20]">
            {weekOffset === 0 ? 'Semana Atual' : weekOffset === -1 ? 'Semana Passada' : weekOffset === 1 ? 'Próxima Semana' : 'Semana Selecionada'}
          </div>
          <div className="text-[11px] font-semibold text-[#B56576]">
            {formatDateBR(currentWeek.start)} a {formatDateBR(currentWeek.end)}
          </div>
        </div>
        <button
          onClick={() => setWeekOffset((w) => w + 1)}
          className="p-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Visão da Profissional Padrão (Daiane, Danielle, Gabriela) */}
      {isStandardProf && mySummary && (
        <div className="bg-[#231F20] text-white rounded-3xl border border-[#231F20] p-5 shadow-lg space-y-4">
          <div className="text-center">
            <div className="text-xs font-bold text-[#FADADD]/90 uppercase tracking-wider">
              Líquido que fica com você (50%)
            </div>
            <div className="text-3xl font-extrabold text-emerald-400 mt-1">
              {formatCurrency(mySummary.half)}
            </div>
            <div className="text-xs font-semibold text-white/75 mt-1">
              {mySummary.count} atendimento(s) • Total Bruto: {formatCurrency(mySummary.gross)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15 text-center">
              <div className="text-[10px] font-bold text-rose-300">Repasse ao Estúdio (50%)</div>
              <div className="text-base font-extrabold text-rose-400 mt-0.5">
                -{formatCurrency(mySummary.half)}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15 text-center">
              <div className="text-[10px] font-bold text-emerald-300">Fica com Você (50%)</div>
              <div className="text-base font-extrabold text-emerald-400 mt-0.5">
                {formatCurrency(mySummary.half)}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-bold text-white/75 pt-2 border-t border-white/15">
            <span>Semana passada (seu líquido):</span>
            <span className="text-[#FADADD]">{formatCurrency(mySummary.prevHalf)}</span>
          </div>
          <a
            href={`https://wa.me/?text=${buildIndividualWhatsapp({ prof: activeProfile, ...mySummary })}`}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            Enviar Meu Fechamento no WhatsApp
          </a>
        </div>
      )}

      {/* Visão Master: Equipe 50/50 */}
      {isMaster && (
        <div className="space-y-4">
          {/* Card Principal em Destaque — Faturamento Atual da Semana */}
          <div className="bg-[#231F20] text-white rounded-3xl border border-[#231F20] p-5 shadow-lg text-center space-y-3">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FADADD]/90">
                Faturamento Atual da Semana
              </div>
              <div className="text-3xl font-extrabold text-emerald-400 mt-1">
                {formatCurrency(teamGross + yasmineC6.totalGross)}
              </div>
              <div className="text-[11px] font-semibold text-white/75 mt-0.5">
                {weekCompleted.length} atendimento(s) concluído(s) no estúdio
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/15">
              <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15">
                <div className="text-[10px] font-bold text-[#FADADD]/85">Repasses Equipe (50%)</div>
                <div className="text-base font-extrabold text-emerald-400">
                  {formatCurrency(teamStudioShare)}
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-white/10 border border-[#D4A373]/50">
                <div className="text-[10px] font-bold text-[#FADADD]/85">Yasmine C6 (Líq.)</div>
                <div className="text-base font-extrabold text-emerald-400">
                  {formatCurrency(yasmineC6.totalNet)}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E8D8D5] p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#231F20]">Fechamento Equipe (50/50)</h3>
              <p className="text-[11px] font-semibold text-[#6D5959]">
                Bruto: {formatCurrency(teamGross)} • Repasse ao Estúdio:{' '}
                <span className="text-emerald-700 font-extrabold">{formatCurrency(teamStudioShare)}</span>
              </p>
            </div>
            <a
              href={`https://wa.me/?text=${buildWhatsappClosing()}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-extrabold flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
              Fechamento
            </a>
          </div>
          <div className="space-y-2">
            {profSummaries.map((s) => (
              <div key={s.prof.id} className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <StaffAvatar person={s.prof} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#231F20] truncate">{s.prof.name}</div>
                    <div className="text-[10px] font-semibold text-[#6D5959]">
                      {s.count} atend. • Bruto: <span className="text-emerald-700">{formatCurrency(s.gross)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <div className="text-[9px] font-bold text-rose-600 uppercase">Repasse (50%)</div>
                    <div className="text-sm font-extrabold text-rose-600">-{formatCurrency(s.half)}</div>
                  </div>
                  <a
                    href={`https://wa.me/?text=${buildIndividualWhatsapp(s)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200"
                    title={`Enviar fechamento de ${s.prof.name}`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}

      {/* Bloco Yasmine — Banco C6 (Master & Yasmine) */}
      {(isMaster || isYasmine) && (
        <div className="bg-white rounded-3xl border border-[#D4A373]/60 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#231F20]">Faturamento Yasmine — Banco C6</h3>
              <p className="text-[11px] font-semibold text-[#6D5959]">
                {yasmineAppts.length} atendimento(s) na semana
              </p>
            </div>
            <div className="text-right">
              <div className="text-[9px] font-bold text-emerald-700 uppercase">Líquido Semana</div>
              <div className="text-lg font-extrabold text-emerald-700">{formatCurrency(yasmineC6.totalNet)}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] text-center">
              <div className="text-[10px] font-bold text-[#6D5959]">Total Bruto</div>
              <div className="text-xs sm:text-sm font-extrabold text-[#231F20] mt-0.5">{formatCurrency(yasmineC6.totalGross)}</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-center">
              <div className="text-[10px] font-bold text-rose-700">Taxas C6</div>
              <div className="text-xs sm:text-sm font-extrabold text-rose-600 mt-0.5">-{formatCurrency(yasmineC6.totalFee)}</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
              <div className="text-[10px] font-bold text-emerald-700">Líquido Final</div>
              <div className="text-xs sm:text-sm font-extrabold text-emerald-700 mt-0.5">{formatCurrency(yasmineC6.totalNet)}</div>
            </div>
          </div>

          {/* Tabela estética de recebimentos por forma de pagamento */}
          <div className="overflow-x-auto rounded-2xl border border-[#E8D8D5]">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="bg-[#FAF7F5] text-[#6D5959] border-b border-[#E8D8D5]">
                  <th className="py-2 px-2.5 font-extrabold">Forma</th>
                  <th className="py-2 px-2 text-center font-extrabold">Qtd.</th>
                  <th className="py-2 px-2 text-right font-extrabold">Bruto</th>
                  <th className="py-2 px-2 text-right font-extrabold">Taxa C6</th>
                  <th className="py-2 px-2.5 text-right font-extrabold">Líquido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D8D5]/70">
                <tr>
                  <td className="py-2 px-2.5 font-bold text-[#231F20]">Crédito (3,29%)</td>
                  <td className="py-2 px-2 text-center font-semibold text-[#6D5959]">{yasmineC6.buckets.credit.count}x</td>
                  <td className="py-2 px-2 text-right font-semibold text-[#231F20]">{formatCurrency(yasmineC6.buckets.credit.gross)}</td>
                  <td className="py-2 px-2 text-right font-bold text-rose-600">-{formatCurrency(yasmineC6.buckets.credit.fee)}</td>
                  <td className="py-2 px-2.5 text-right font-extrabold text-emerald-700">{formatCurrency(yasmineC6.buckets.credit.net)}</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5 font-bold text-[#231F20]">Débito (1,9%)</td>
                  <td className="py-2 px-2 text-center font-semibold text-[#6D5959]">{yasmineC6.buckets.debit.count}x</td>
                  <td className="py-2 px-2 text-right font-semibold text-[#231F20]">{formatCurrency(yasmineC6.buckets.debit.gross)}</td>
                  <td className="py-2 px-2 text-right font-bold text-rose-600">-{formatCurrency(yasmineC6.buckets.debit.fee)}</td>
                  <td className="py-2 px-2.5 text-right font-extrabold text-emerald-700">{formatCurrency(yasmineC6.buckets.debit.net)}</td>
                </tr>
                <tr>
                  <td className="py-2 px-2.5 font-bold text-[#231F20]">Pix / Din. (0%)</td>
                  <td className="py-2 px-2 text-center font-semibold text-[#6D5959]">{yasmineC6.buckets.pix.count}x</td>
                  <td className="py-2 px-2 text-right font-semibold text-[#231F20]">{formatCurrency(yasmineC6.buckets.pix.gross)}</td>
                  <td className="py-2 px-2 text-right font-semibold text-[#6D5959]">R$ 0,00</td>
                  <td className="py-2 px-2.5 text-right font-extrabold text-emerald-700">{formatCurrency(yasmineC6.buckets.pix.net)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bloco Yasmine — Banco C6 (Master & Yasmine) */}
      {(isMaster || isYasmine) && (
        <div className="bg-white rounded-3xl border border-[#D4A373]/60 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#231F20]">Faturamento Yasmine — Banco C6</h3>
              <p className="text-[11px] font-semibold text-[#6D5959]">
                {yasmineAppts.length} atendimento(s) na semana
              </p>
            </div>
            <div className="text-right">
              <div className="text-[9px] font-bold text-emerald-700 uppercase">Líquido Semana</div>
              <div className="text-base font-extrabold text-emerald-700">{formatCurrency(yasmineC6.totalNet)}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5]">
              <div className="text-[10px] font-extrabold text-[#231F20]">Crédito (3,29%)</div>
              <div className="text-[10px] text-[#6D5959]">{yasmineC6.buckets.credit.count}x • Bruto {formatCurrency(yasmineC6.buckets.credit.gross)}</div>
              <div className="text-[10px] font-bold text-rose-600">Taxa: -{formatCurrency(yasmineC6.buckets.credit.fee)}</div>
              <div className="text-xs font-extrabold text-emerald-700 mt-0.5">{formatCurrency(yasmineC6.buckets.credit.net)}</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5]">
              <div className="text-[10px] font-extrabold text-[#231F20]">Débito (1,9%)</div>
              <div className="text-[10px] text-[#6D5959]">{yasmineC6.buckets.debit.count}x • Bruto {formatCurrency(yasmineC6.buckets.debit.gross)}</div>
              <div className="text-[10px] font-bold text-rose-600">Taxa: -{formatCurrency(yasmineC6.buckets.debit.fee)}</div>
              <div className="text-xs font-extrabold text-emerald-700 mt-0.5">{formatCurrency(yasmineC6.buckets.debit.net)}</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5]">
              <div className="text-[10px] font-extrabold text-[#231F20]">Pix / Din. (0%)</div>
              <div className="text-[10px] text-[#6D5959]">{yasmineC6.buckets.pix.count}x • Bruto {formatCurrency(yasmineC6.buckets.pix.gross)}</div>
              <div className="text-[10px] font-bold text-[#6D5959]">Taxa: R$ 0,00</div>
              <div className="text-xs font-extrabold text-emerald-700 mt-0.5">{formatCurrency(yasmineC6.buckets.pix.net)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Gráfico de Evolução das Últimas 4 Semanas */}
      <div className="bg-white rounded-3xl border border-[#E8D8D5] p-4 shadow-sm space-y-3">
        <div className="text-xs font-extrabold text-[#231F20]">
          {isStandardProf
            ? 'Evolução do Seu Líquido (Últimas 4 Semanas)'
            : 'Evolução Semanal (Últimas 4 Semanas)'}
        </div>
        <div className="grid grid-cols-4 gap-2 items-end h-28 pt-2">
          {last4Weeks.map((w, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
              <div className="text-[9px] font-extrabold text-[#6D5959] truncate max-w-full">
                {formatCurrency(w.value).replace(',00', '')}
              </div>
              <div className="w-full max-w-[44px] bg-[#FAF7F5] rounded-xl h-full flex items-end overflow-hidden border border-[#E8D8D5]/70">
                <div
                  className={`w-full rounded-t-xl transition-all ${w.isCurrent ? 'bg-[#B56576]' : 'bg-[#231F20]/70'}`}
                  style={{ height: `${Math.max(8, (w.value / max4Weeks) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] font-bold text-[#231F20]">{w.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== MODAL: MEU PERFIL ====================
function UserProfileModal({ profile, logoUrl, isMaster, onClose, onSaveProfile, onSaveLogo }) {
  const [name, setName] = useState(profile.name || '');
  const [password, setPassword] = useState(profile.password || '');
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl || '');

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#231F20]">Meu Perfil</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF7F5]"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex flex-col items-center gap-2">
          <StaffAvatar person={{ ...profile, photoUrl }} size="lg" />
          <label className="px-3 py-1.5 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-extrabold cursor-pointer flex items-center gap-1">
            <Camera className="w-3.5 h-3.5" />
            Trocar Foto
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const compressed = await compressImage(file);
                setPhotoUrl(compressed);
              }}
            />
          </label>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome"
          className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
        />
        <input
          type="text"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha de acesso"
          className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
        />

        {isMaster && (
          <label className="block text-center px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-extrabold cursor-pointer">
            {logoUrl ? 'Atualizar Logo do Estúdio' : 'Enviar Logo do Estúdio'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const compressed = await compressImage(file, 320, 0.8);
                onSaveLogo(compressed);
              }}
            />
          </label>
        )}

        <button
          onClick={() => onSaveProfile({ name, password, photoUrl })}
          className="w-full py-2.5 rounded-2xl bg-[#231F20] text-[#FADADD] text-xs font-extrabold"
        >
          Salvar Perfil
        </button>
      </div>
    </div>
  );
}

// ==================== MODAL: LOGINS EQUIPE (MASTER) ====================
function StaffAccessModal({ staffList, onClose, onSaveMember }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl max-h-[85vh] overflow-y-auto p-5 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#231F20]">Logins da Equipe</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF7F5]"><X className="w-4 h-4" /></button>
        </div>
        {staffList.map((m) => (
          <div key={m.id} className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-[#231F20]">{m.name}</div>
              <div className="text-[10px] text-[#6D5959]">{m.email} • Senha: {m.password}</div>
            </div>
            <button
              onClick={() => {
                const newPwd = window.prompt(`Nova senha para ${m.name}:`, m.password);
                if (newPwd) onSaveMember({ ...m, password: newPwd });
              }}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-[10px] font-extrabold"
            >
              Alterar Senha
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== MODAL: PRODUTOS & SERVIÇOS (MASTER) ====================
function ServicesManagerModal({ servicesList, onClose, onSaveService, onDeleteService }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [yasminePrice, setYasminePrice] = useState('');
  const [duration, setDuration] = useState('60');

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 pb-3 border-b border-[#E8D8D5] flex items-center justify-between shrink-0">
          <h3 className="text-base font-extrabold text-[#231F20]">Produtos & Serviços</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF7F5]"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {servicesList.map((s) => (
            <div key={s.id} className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#231F20] truncate">{s.name}</div>
                <div className="text-[10px] font-semibold text-[#6D5959]">
                  {s.duration} min • Padrão: {formatCurrency(s.price)}
                  {s.yasminePrice ? ` • Yasmine: ${formatCurrency(s.yasminePrice)}` : ''}
                </div>
              </div>
              <button
                onClick={() => onDeleteService(s.id)}
                className="p-1.5 rounded-xl bg-rose-50 text-rose-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              onSaveService({
                name: name.trim(),
                category: 'Esmalteria',
                price: Number(price || 0),
                yasminePrice: yasminePrice ? Number(yasminePrice) : 0,
                duration: Number(duration || 60)
              });
              setName('');
              setPrice('');
              setYasminePrice('');
              setDuration('60');
            }}
            className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] space-y-2"
          >
            <div className="text-xs font-extrabold text-[#231F20]">+ Adicionar Serviço</div>
            <input
              type="text"
              required
              placeholder="Nome do serviço"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                step="0.01"
                required
                placeholder="Valor R$"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Yasmine R$"
                value={yasminePrice}
                onChange={(e) => setYasminePrice(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
              />
              <input
                type="number"
                placeholder="Min"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#231F20] text-[#FADADD] text-xs font-extrabold"
            >
              Salvar Serviço
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ==================== MODAL: NOVO AGENDAMENTO ====================
function NewAppointmentModal({
  selectedDate,
  professionals,
  servicesList,
  clients,
  activeProfile,
  onClose,
  onSave
}) {
  const isStandardProf =
    activeProfile.role === 'professional' && activeProfile.id !== 'yasmine';
  const defaultProfId =
    activeProfile.role === 'professional'
      ? activeProfile.id
      : professionals[0]?.id || 'daiane';

  const [date, setDate] = useState(selectedDate);
  const [startTime, setStartTime] = useState('09:00');
  const [profId, setProfId] = useState(defaultProfId);
  const [serviceId, setServiceId] = useState(servicesList[0]?.id || '');
  const [price, setPrice] = useState(() =>
    getServicePriceForProf(servicesList[0], defaultProfId)
  );
  const [extraPrice, setExtraPrice] = useState('');
  const [extraDescription, setExtraDescription] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');

  // Atendimento Duplo / Simultâneo
  const [isDouble, setIsDouble] = useState(false);
  const [prof2Id, setProf2Id] = useState(
    () => professionals.find((p) => p.id !== defaultProfId)?.id || professionals[0]?.id || ''
  );
  const [service2Id, setService2Id] = useState(
    servicesList[1]?.id || servicesList[0]?.id || ''
  );
  const [price2, setPrice2] = useState(() =>
    getServicePriceForProf(
      servicesList[1] || servicesList[0],
      professionals.find((p) => p.id !== defaultProfId)?.id || ''
    )
  );

  const selectedService = servicesList.find((s) => s.id === serviceId) || servicesList[0];
  const selectedService2 = servicesList.find((s) => s.id === service2Id) || servicesList[0];

  useEffect(() => {
    setPrice(getServicePriceForProf(selectedService, profId));
  }, [serviceId, profId]);

  useEffect(() => {
    setPrice2(getServicePriceForProf(selectedService2, prof2Id));
  }, [service2Id, prof2Id]);

  const handleSelectClient = (val) => {
    setClientName(val);
    const match = clients.find(
      (c) => (c.name || '').toLowerCase() === val.trim().toLowerCase()
    );
    if (match && match.phone) setClientPhone(match.phone);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clientName.trim() || !selectedService) return;

    const profObj = professionals.find((p) => p.id === profId);
    const dur = Number(selectedService.duration || 60);
    const endTime = minutesToTime(timeToMinutes(startTime) + dur);

    const appt1 = {
      date,
      startTime,
      endTime,
      duration: dur,
      professionalId: profId,
      professionalName: profObj?.name || '',
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      price: Number(price || 0),
      extraPrice: Number(extraPrice || 0),
      extraDescription: extraDescription.trim(),
      totalPrice: Number(price || 0) + Number(extraPrice || 0),
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      notes: notes.trim(),
      status: 'pending',
      reminderSent: false,
      createdAt: new Date().toISOString()
    };

    if (!isDouble) {
      onSave(appt1);
      return;
    }

    const prof2Obj = professionals.find((p) => p.id === prof2Id);
    const dur2 = Number(selectedService2?.duration || 60);
    const endTime2 = minutesToTime(timeToMinutes(startTime) + dur2);

    const appt2 = {
      date,
      startTime,
      endTime: endTime2,
      duration: dur2,
      professionalId: prof2Id,
      professionalName: prof2Obj?.name || '',
      serviceId: selectedService2?.id || '',
      serviceName: selectedService2?.name || '',
      price: Number(price2 || 0),
      extraPrice: 0,
      extraDescription: '',
      totalPrice: Number(price2 || 0),
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      notes: notes.trim(),
      status: 'pending',
      reminderSent: true, // Evita enviar dois lembretes iguais para a mesma cliente
      isDoublePair: true,
      createdAt: new Date().toISOString()
    };

    onSave([appt1, appt2]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 pb-3 border-b border-[#E8D8D5] flex items-center justify-between shrink-0">
          <h3 className="text-base font-extrabold text-[#231F20]">Novo Agendamento</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF7F5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto flex-1 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">Data</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">Horário</label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">
              Cliente
            </label>
            <input
              type="text"
              list="clients-datalist"
              required
              placeholder="Nome da cliente"
              value={clientName}
              onChange={(e) => handleSelectClient(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
            />
            <datalist id="clients-datalist">
              {clients.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">
              WhatsApp (opcional)
            </label>
            <input
              type="tel"
              placeholder="Ex: 17999999999"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">
              Profissional Principal {isStandardProf && '(bloqueado no seu perfil)'}
            </label>
            <select
              value={profId}
              disabled={isStandardProf}
              onChange={(e) => setProfId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold disabled:opacity-70"
            >
              {professionals.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">Serviço</label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
              >
                {servicesList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.duration}min • {formatCurrency(getServicePriceForProf(s, profId))})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">Valor R$</label>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
              />
            </div>
          </div>

          {/* Valor Adicional / Acréscimo (opcional) */}
          <div className="p-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-[#6D5959] uppercase">
                Acréscimo / Adicional (opcional)
              </span>
              <span className="text-[11px] font-extrabold text-emerald-700">
                Total: {formatCurrency(Number(price || 0) + Number(extraPrice || 0))}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="R$ 0,00"
                value={extraPrice}
                onChange={(e) => setExtraPrice(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Descrição (ex: Arte, Francesinha)"
                value={extraDescription}
                onChange={(e) => setExtraDescription(e.target.value)}
                className="col-span-2 px-2.5 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
              />
            </div>
          </div>

          {/* Toggle Atendimento Duplo */}
          <label className="flex items-center gap-2 p-2.5 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] cursor-pointer">
            <input
              type="checkbox"
              checked={isDouble}
              onChange={(e) => setIsDouble(e.target.checked)}
              className="rounded accent-[#B56576]"
            />
            <Layers className="w-4 h-4 text-[#B56576]" />
            <span className="text-xs font-extrabold text-[#231F20]">
              Atendimento Duplo (Simultâneo)
            </span>
          </label>

          {isDouble && (
            <div className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#B56576]/40 space-y-2">
              <div>
                <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">
                  2ª Profissional
                </label>
                <select
                  value={prof2Id}
                  onChange={(e) => setProf2Id(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
                >
                  {professionals.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">2º Serviço</label>
                  <select
                    value={service2Id}
                    onChange={(e) => setService2Id(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
                  >
                    {servicesList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.duration}min • {formatCurrency(getServicePriceForProf(s, prof2Id))})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">Valor R$</label>
                  <input
                    type="number"
                    step="0.01"
                    value={price2}
                    onChange={(e) => setPrice2(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-extrabold text-[#6D5959] mb-1">Observações</label>
            <input
              type="text"
              placeholder="Algum detalhe adicional?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#231F20] text-[#FADADD] text-xs font-extrabold shadow-md"
          >
            {isDouble ? 'Salvar Atendimento Duplo' : 'Salvar Agendamento'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==================== MODAL: BLOQUEAR HORÁRIO ====================
function NewBlockModal({ selectedDate, professionals, activeProfile, onClose, onSave }) {
  const isStandardProf =
    activeProfile.role === 'professional' && activeProfile.id !== 'yasmine';
  const [date, setDate] = useState(selectedDate);
  const [profId, setProfId] = useState(
    activeProfile.role === 'professional'
      ? activeProfile.id
      : professionals[0]?.id || 'daiane'
  );
  const [startTime, setStartTime] = useState('12:00');
  const [endTime, setEndTime] = useState('13:00');
  const [reason, setReason] = useState('Almoço');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      date,
      professionalId: profId,
      startTime,
      endTime,
      reason: reason.trim() || 'Horário bloqueado',
      createdAt: new Date().toISOString()
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#231F20] flex items-center gap-1.5">
            <Ban className="w-4 h-4 text-rose-600" />
            Bloquear Horário
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF7F5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
          />
          <select
            value={profId}
            disabled={isStandardProf}
            onChange={(e) => setProfId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold disabled:opacity-70"
          >
            {professionals.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-[#6D5959] mb-1">Início</label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[#6D5959] mb-1">Fim</label>
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>
          <input
            type="text"
            placeholder="Motivo (ex: Almoço, Médico)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E8D8D5] text-xs font-bold"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-2xl bg-[#231F20] text-[#FADADD] text-xs font-extrabold"
          >
            Confirmar Bloqueio
          </button>
        </form>
      </div>
    </div>
  );
}

// ==================== MODAL: DETALHES DO AGENDAMENTO ====================
function AppointmentDetailModal({
  appt,
  professionals,
  activeProfile,
  onClose,
  onReschedule,
  onUpdateStatus,
  onUpdateExtra,
  onDelete
}) {
  const canEdit =
    activeProfile.role === 'master' ||
    activeProfile.role === 'reception' ||
    activeProfile.id === 'yasmine' ||
    activeProfile.id === appt.professionalId;

  const isYasmineAppt = appt.professionalId === 'yasmine';

  const [resDate, setResDate] = useState(appt.date);
  const [resTime, setResTime] = useState(appt.startTime);
  const [resProfId, setResProfId] = useState(appt.professionalId);

  const [extraPrice, setExtraPrice] = useState(String(appt.extraPrice || ''));
  const [extraDesc, setExtraDesc] = useState(appt.extraDescription || '');
  const [paymentMethod, setPaymentMethod] = useState(appt.paymentMethod || 'pix');

  const basePrice = Number(appt.price || 0);
  const totalWithExtra = basePrice + Number(extraPrice || 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 pb-3 border-b border-[#E8D8D5] flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-extrabold text-[#231F20]">{appt.clientName}</h3>
            <p className="text-xs font-semibold text-[#6D5959]">
              {appt.serviceName} • {appt.professionalName}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF7F5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {!canEdit && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800">
              Modo somente visualização — este atendimento pertence a outra profissional.
            </div>
          )}

          <div className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] flex items-center justify-between text-xs">
            <div>
              <div className="font-bold text-[#6D5959]">Data e Horário</div>
              <div className="font-extrabold text-[#231F20]">
                {formatDateBR(appt.date)} • {appt.startTime} às {appt.endTime}
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-[#6D5959]">Valor Total</div>
              <div className="text-sm font-extrabold text-emerald-700">
                {formatCurrency(appt.totalPrice ?? appt.price)}
              </div>
            </div>
          </div>

          {canEdit && (
            <>
              {/* Alterar Data / Horário */}
              <div className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] space-y-2">
                <div className="text-[11px] font-extrabold text-[#231F20] flex items-center gap-1">
                  <Repeat className="w-3.5 h-3.5 text-[#B56576]" />
                  Alterar Data / Horário
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="date"
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                    className="px-2 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-[11px] font-bold"
                  />
                  <select
                    value={resTime}
                    onChange={(e) => setResTime(e.target.value)}
                    className="px-2 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-[11px] font-bold"
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={resProfId}
                    onChange={(e) => setResProfId(e.target.value)}
                    className="px-2 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-[11px] font-bold"
                  >
                    {professionals.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const dur = Number(appt.duration || 60);
                    const endTime = minutesToTime(timeToMinutes(resTime) + dur);
                    const profObj = professionals.find((p) => p.id === resProfId);
                    onReschedule({
                      date: resDate,
                      startTime: resTime,
                      endTime,
                      professionalId: resProfId,
                      professionalName: profObj?.name || appt.professionalName
                    });
                  }}
                  className="w-full py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-[11px] font-extrabold text-[#231F20]"
                >
                  Salvar Nova Data / Horário
                </button>
              </div>

              {/* Valor Adicional / Acréscimo */}
              <div className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] space-y-2">
                <div className="text-[11px] font-extrabold text-[#231F20] flex items-center gap-1">
                  <PlusCircle className="w-3.5 h-3.5 text-[#B56576]" />
                  Valor Adicional / Acréscimo
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="R$ 0,00"
                    value={extraPrice}
                    onChange={(e) => setExtraPrice(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Descrição (ex: Arte)"
                    value={extraDesc}
                    onChange={(e) => setExtraDesc(e.target.value)}
                    className="col-span-2 px-2.5 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-xs font-bold"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateExtra({
                      extraPrice: Number(extraPrice || 0),
                      extraDescription: extraDesc.trim(),
                      totalPrice: totalWithExtra
                    })
                  }
                  className="w-full py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-[11px] font-extrabold text-[#231F20]"
                >
                  Salvar Acréscimo (Novo total: {formatCurrency(totalWithExtra)})
                </button>
              </div>

              {/* Forma de pagamento C6 (quando for atendimento da Yasmine) */}
              {isYasmineAppt && (
                <div className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#D4A373]/60 space-y-2">
                  <div className="text-[11px] font-extrabold text-[#231F20]">
                    Forma de Pagamento (Maquininha C6)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'pix', label: 'Pix/Din. (0%)' },
                      { id: 'debit', label: 'Débito (1,9%)' },
                      { id: 'credit', label: 'Crédito (3,29%)' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`py-2 px-1 rounded-xl text-[10px] font-extrabold border ${
                          paymentMethod === opt.id
                            ? 'bg-[#231F20] text-[#FADADD] border-[#231F20]'
                            : 'bg-white text-[#6D5959] border-[#E8D8D5]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Ações de Status */}
              <div className="grid grid-cols-2 gap-2">
                {appt.status !== 'confirmed' ? (
                  <button
                    onClick={() => onUpdateStatus('confirmed')}
                    className="py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center gap-1"
                  >
                    <UserCheck className="w-4 h-4" />
                    Confirmar
                  </button>
                ) : (
                  <button
                    onClick={() => onUpdateStatus('pending')}
                    className="py-2.5 rounded-2xl bg-amber-100 text-amber-800 border border-amber-300 text-xs font-extrabold flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Voltar p/ Pendente
                  </button>
                )}

                <button
                  onClick={() =>
                    onUpdateStatus('completed', isYasmineAppt ? paymentMethod : undefined)
                  }
                  className="py-2.5 rounded-2xl bg-sky-600 text-white text-xs font-extrabold flex items-center justify-center gap-1"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Concluir
                </button>
              </div>

              <button
                onClick={onDelete}
                className="w-full py-2 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-extrabold flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Excluir Agendamento
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== MODAL: CENTRAL DE LEMBRETES ====================
function RemindersCenterModal({
  reminders,
  lookaheadDays,
  onChangeLookaheadDays,
  onClose,
  onMarkSent,
  onToggleConfirm
}) {
  const filters = [
    { days: 0, label: 'Hoje' },
    { days: 1, label: 'Amanhã' },
    { days: 3, label: '3 dias' },
    { days: 5, label: '5 dias' }
  ];

  const buildReminderMsg = (a) => {
    const text =
      `Olá, *${a.clientName}*! 💖\n` +
      `Passando para confirmar seu horário no *Inspire-se Nails Studio*:\n\n` +
      `📅 Data: *${formatDateBR(a.date)}*\n` +
      `⏰ Horário: *${a.startTime}*\n` +
      `💅 Serviço: *${a.serviceName}*\n` +
      `👩‍🎨 Profissional: *${a.professionalName}*\n\n` +
      `Podemos confirmar sua presença?`;
    return encodeURIComponent(text);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 pb-3 border-b border-[#E8D8D5] shrink-0 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#231F20] flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-[#B56576]" />
              Central de Lembretes
            </h3>
            <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF7F5]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {filters.map((f) => (
              <button
                key={f.days}
                onClick={() => onChangeLookaheadDays(f.days)}
                className={`py-1.5 rounded-xl text-xs font-extrabold border ${
                  lookaheadDays === f.days
                    ? 'bg-[#231F20] text-[#FADADD] border-[#231F20]'
                    : 'bg-[#FAF7F5] text-[#6D5959] border-[#E8D8D5]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-2.5">
          {reminders.length === 0 ? (
            <div className="text-center py-10 text-xs font-bold text-[#6D5959]">
              Nenhum agendamento pendente para este dia.
            </div>
          ) : (
            reminders.map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-2xl bg-[#FAF7F5] border border-[#E8D8D5] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-[#231F20]">
                      {a.startTime} • {a.clientName}
                    </div>
                    <div className="text-[11px] font-semibold text-[#6D5959]">
                      {a.serviceName} • {a.professionalName}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                      a.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {a.status === 'confirmed' ? 'Confirmado' : 'Pendente'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {a.clientPhone && (
                    <a
                      href={`https://wa.me/55${cleanPhone(a.clientPhone)}?text=${buildReminderMsg(a)}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => onMarkSent(a.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[10px] font-extrabold flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3" />
                      WhatsApp
                    </a>
                  )}
                  {!a.reminderSent ? (
                    <button
                      onClick={() => onMarkSent(a.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E8D8D5] text-[10px] font-extrabold text-[#231F20]"
                    >
                      Marcar Enviado
                    </button>
                  ) : (
                    <span className="px-2.5 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-[10px] font-extrabold text-sky-700">
                      📩 Enviado
                    </span>
                  )}

                  {a.status !== 'confirmed' ? (
                    <button
                      onClick={() => onToggleConfirm(a.id, 'confirmed')}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[10px] font-extrabold text-emerald-700"
                    >
                      Confirmado
                    </button>
                  ) : (
                    <button
                      onClick={() => onToggleConfirm(a.id, 'pending')}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-[10px] font-extrabold text-amber-700"
                    >
                      Voltar p/ Pendente
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}