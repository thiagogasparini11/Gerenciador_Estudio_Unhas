// Guarda os dados em tempo real e entrega para qualquer módulo com useDados().
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { banco, DEMO } from '@banco';
import { montarEquipe } from '../regras/equipe.js';
import { montarServicos } from '../regras/servicos.js';

const Ctx = createContext(null);
export const useDados = () => useContext(Ctx);

const COLECOES = ['staff', 'clients', 'appointments', 'blocks', 'services', 'settings'];
const lerLocal = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const gravarLocal = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* sem armazenamento */ } };

export function DadosProvider({ children }) {
  const [bruto, setBruto] = useState({});
  const [aviso, setAviso] = useState(null);
  const [usuarioId, setUsuarioId] = useState(() => lerLocal('inspirese_usuario'));
  const [mensagem, setMensagem] = useState(null); // prévia do WhatsApp na demonstração
  const relogio = useRef();

  const avisar = useCallback((texto, erro = false) => {
    clearTimeout(relogio.current);
    setAviso({ texto, erro });
    relogio.current = setTimeout(() => setAviso(null), erro ? 6000 : 2600);
  }, []);

  useEffect(() => {
    const parar = COLECOES.map((nome) =>
      banco.ouvir(
        nome,
        (lista) => setBruto((b) => ({ ...b, [nome]: lista })),
        (e) => { console.error(nome, e); avisar(`Não foi possível ler os dados (${nome}): ${e.message}`, true); }
      )
    );
    return () => parar.forEach((f) => f());
  }, [avisar]);

  // Faz a gravação e avisa. Devolve o resultado, ou false se falhou.
  const gravar = useCallback(async (acao, textoOk) => {
    try {
      const r = await acao(banco);
      if (textoOk) avisar(textoOk);
      return r ?? true;
    } catch (e) {
      console.error(e);
      avisar(`Não foi salvo: ${e.message}`, true);
      return false;
    }
  }, [avisar]);

  const valor = useMemo(() => {
    const equipe = montarEquipe(bruto.staff);
    return {
      DEMO,
      equipe,
      profissionais: equipe.filter((p) => p.role === 'professional'),
      servicos: montarServicos(bruto.services),
      clientes: bruto.clients || [],
      atendimentos: (bruto.appointments || []).filter((a) => a.status !== 'cancelled'),
      bloqueios: bruto.blocks || [],
      logo: bruto.settings?.find((s) => s.id === 'studio')?.logoUrl || '',
      carregando: !bruto.appointments,
      usuario: equipe.find((p) => p.id === usuarioId) || null,
      entrar: (id) => { gravarLocal('inspirese_usuario', id); setUsuarioId(id); },
      sair: () => { gravarLocal('inspirese_usuario', null); setUsuarioId(null); },
      gravar, avisar, aviso, mensagem, setMensagem
    };
  }, [bruto, usuarioId, aviso, mensagem, gravar, avisar]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
