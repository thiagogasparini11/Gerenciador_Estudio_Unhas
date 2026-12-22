// No sininho da gerência: pagamentos informados esperando conferência
import React from 'react';
import { useDados } from '../../base/Dados.jsx';
import { dataCurta } from '../../base/datas.js';
import { reais } from '../../base/dinheiro.js';
import { aConferir, conferir, esperando } from '../../regras/pagamentos.js';
import { Avatar } from '../../componentes/index.jsx';

export default function Conferir() {
  const { equipe, colecao, usuario, gravar } = useDados();
  const lista = aConferir(equipe, colecao('payments'));
  if (!lista.length) return null;
  return (
    <section className="bloco"><h3>Pagamentos para conferir</h3>
      <div className="lista">
        {lista.map(({ reg, prof }) => (
          <div className="linha" key={reg.id}><Avatar p={prof} t={40} />
            <span className="cresce"><b>{prof.name} pagou {reais(esperando(reg))}</b><br /><small>Semana de {dataCurta(reg.inicio)} a {dataCurta(reg.fim)}</small></span>
            <button className="bt curto forte" onClick={() => gravar((b) => b.salvar('payments', reg.id, conferir(usuario)), 'Pagamento conferido')}>Recebi</button></div>
        ))}
      </div>
    </section>
  );
}
