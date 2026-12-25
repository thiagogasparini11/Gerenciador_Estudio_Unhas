// Mostra quais dias estão cheios e quais estão livres na semana
import React from 'react';
import { useDados } from '../../base/Dados.jsx';
import { Caixa } from '../../componentes/index.jsx';
import { diasDaSemana, diaSemana } from '../../base/datas.js';

const horas = (min) => (min ? `${(min / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}h` : '');
export default function Ocupacao({ inicio }) {
  const { profissionais, atendimentos } = useDados();
  const dias = diasDaSemana(inicio);
  const min = (p, d) => atendimentos.filter((a) => a.professionalId === p && a.date === d).reduce((s, a) => s + Number(a.duration || 60), 0);
  return (
    <Caixa titulo="Horas marcadas na semana" detalhe="Mais escuro é mais cheio. Em branco, livre.">
      <table className="ocupacao">
        <thead><tr><th />{dias.map((d) => <th key={d}>{diaSemana(d, 'short')}<br />{Number(d.slice(8))}</th>)}</tr></thead>
        <tbody>
          {profissionais.map((p) => (
            <tr key={p.id}><th>{p.name}</th>
              {dias.map((d) => {
                const m = min(p.id, d);
                return <td key={d} className={`num n${m === 0 ? 0 : m < 240 ? 1 : m < 420 ? 2 : 3}`} aria-label={m ? horas(m) : 'livre'}>{horas(m)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Caixa>
  );
}
