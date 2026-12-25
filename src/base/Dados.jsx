// Guarda os dados em tempo real e entrega para qualquer módulo com useDados().
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { banco, conta, DEMO } from '@banco';
import { leitura } from './permissoes.js';
import { montarEquipe } from '../regras/equipe.js';
import { comNumeroDaFicha } from '../regras/clientes.js';
import { montarServicos } from '../regras/servicos.js';

const Ctx = createContext(null);
export const useDados = () => useContext(Ctx);

const COLECOES = ['staff', 'clients', 'appointments', 'blocks', 'services', 'settings', 'stockItems', 'stockMoves', 'stockRequests', 'payments', 'acessos', 'history'];
const lerLocal = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const gravarLocal = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* sem armazenamento */ } };

export function DadosProvider({ children }) {
  const [bruto, setBruto] = useState({});
  const [aviso, setAviso] = useState(null);
  const [sessao, setSessao] = useState(undefined); // undefined: ainda verificando
  const usuarioId = sessao?.id || null;
  const [mensagem, setMensagem] = useState(null); // prévia do WhatsApp na demonstração
  const relogio = useRef();

  const avisar = useCallback((texto, erro = false, desfazer = null) => {
    clearTimeout(relogio.current);
    setAviso({ texto, erro, desfazer });
    relogio.current = setTimeout(() => setAviso(null), erro || desfazer ? 6000 : 2600);
  }, []);

  useEffect(() => conta.ouvir((nova) => setSessao((antes) => (nova === null && antes?.erro ? antes : nova))), []);

  // Só lê o banco depois do login, e só o que aquela pessoa pode ver
  useEffect(() => {
    if (!usuarioId) return setBruto({});
    const parar = COLECOES.map((nome) => {
      const filtro = leitura(nome, usuarioId);
      return filtro && banco.ouvir(
        nome,
        (lista) => setBruto((b) => ({ ...b, [nome]: lista })),
        (e) => { console.error(nome, e); avisar(`Não foi possível ler os dados (${nome}): ${e.message}`, true); },
        filtro
      );
    }).filter(Boolean);
    return () => parar.forEach((f) => f());
  }, [avisar, usuarioId]);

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
    const logo = bruto.settings?.find((s) => s.id === 'studio')?.logoUrl || '';
    if (bruto.settings) gravarLocal('inspirese_logo', logo); // para a tela de login
    return {
      DEMO,
      colecao: (nome) => bruto[nome] || [], // para módulos novos
      equipe,
      profissionais: equipe.filter((p) => p.role === 'professional'),
      servicos: montarServicos(bruto.services),
      clientes: bruto.clients || [],
      atendimentos: comNumeroDaFicha((bruto.appointments || []).filter((a) => a.status !== 'cancelled'), bruto.clients || []),
      bloqueios: bruto.blocks || [],
      logo: bruto.settings ? logo : lerLocal('inspirese_logo') || '',
      carregando: !bruto.appointments,
      usuario: equipe.find((p) => p.id === usuarioId) || null,
      conta,
      verificando: sessao === undefined,
      erroConta: sessao?.erro || '',
      provisoria: !!sessao?.provisoria,
      senhaTrocada: () => setSessao((s) => ({ ...s, provisoria: false })),
      gravar, avisar, aviso, fecharAviso: () => setAviso(null), mensagem, setMensagem
    };
  }, [bruto, sessao, usuarioId, aviso, mensagem, gravar, avisar]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
