// Dia e minuto atuais, atualizados sozinhos enquanto o sistema está aberto
import { useEffect, useState } from 'react';
import { hojeISO } from './datas.js';

const ler = () => ({ hoje: hojeISO(), min: new Date().getHours() * 60 + new Date().getMinutes() });
export function useAgora() {
  const [agora, setAgora] = useState(ler);
  useEffect(() => {
    const atualizar = () => setAgora((a) => { const n = ler(); return n.min === a.min && n.hoje === a.hoje ? a : n; });
    const t = setInterval(atualizar, 15000);
    document.addEventListener('visibilitychange', atualizar); // voltou para o aplicativo
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', atualizar); };
  }, []);
  return agora;
}
