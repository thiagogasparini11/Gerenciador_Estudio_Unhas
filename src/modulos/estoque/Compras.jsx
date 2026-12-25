import React, { useState } from 'react';
import { CircleAlert, MessageSquarePlus, X } from 'lucide-react';
import { useDados } from '../../base/Dados.jsx';
import { dataCurta, diaSemana, hojeISO, isoDe, somarDias } from '../../base/datas.js';
import { pode } from '../../base/permissoes.js';
import { DIAS_ENTRE_COMPRAS, qtdTexto, resumoCompra } from '../../regras/estoque.js';
import { msgCompra } from '../../regras/mensagens.js';
import { Caixa, Campo, Janela, Zap } from '../../componentes/index.jsx';
import { movimento } from './acoes.js';

export default function Compras() {
  const d = useDados();
  const { usuario, gravar } = d;
  const c = resumoCompra(d.colecao);
  const [texto, setTexto] = useState('');
  const [registrar, setRegistrar] = useState(false);
  const compra = pode.registrarCompra(usuario);

  const pedir = async (e) => {
    e.preventDefault();
    if (!texto.trim()) return;
    const ok = await gravar((b) => b.criar('stockRequests', [{ text: texto.trim(), userId: usuario.id, userName: usuario.name, at: new Date().toISOString(), status: 'aberto' }]), 'Entrou na lista de compras');
    if (ok) setTexto('');
  };
  return (
    <>
      <div className="proxima">
        <small>Próxima compra</small>
        <b>{c.data ? `${diaSemana(c.data)}, ${dataCurta(c.data)}` : 'Sem data marcada'}</b>
        {compra && <Campo nome={c.data ? 'Mudar a data' : 'Escolher a data'}><input type="date" value={c.data} onChange={(e) => e.target.value && gravar((b) => b.salvar('settings', 'estoque', { proximaCompra: e.target.value }), 'Data da compra salva')} /></Campo>}
      </div>

      <Caixa titulo="Pedidos da equipe" detalhe="O que falta e não está no estoque" Icone={MessageSquarePlus} qtd={c.pedidos.length}>
        <form className="linha" onSubmit={pedir}>
          <input className="busca cresce" aria-label="O que está faltando" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: esmalte roxo" />
          <button className="bt forte" disabled={!texto.trim()}>Pedir</button>
        </form>
        <div className="lista">
          {c.pedidos.map((p) => (
            <div className="linha" key={p.id}><span className="cresce"><b>{p.text}</b><br /><small>{p.userName}, {dataCurta(isoDe(new Date(p.at)))}</small></span>
              {(compra || p.userId === usuario.id) && <button className="icone" aria-label={`Tirar ${p.text} da lista`} onClick={async () => {
                if (await gravar((b) => b.atualizar('stockRequests', [p.id], { status: 'cancelado' })))
                  d.avisar('Pedido tirado da lista', false, () => gravar((b) => b.atualizar('stockRequests', [p.id], { status: 'aberto' }), 'Pedido de volta'));
              }}><X size={20} /></button>}
            </div>
          ))}
        </div>
      </Caixa>

      <Caixa titulo="Estoque acabando" Icone={CircleAlert} tom="pending" qtd={c.itens.length}>
        {!c.itens.length && <p className="leve">Nada acabando. O que chegar na quantidade de aviso entra aqui sozinho.</p>}
        <div className="lista">
          {c.itens.map((i) => (
            <div className="linha" key={i.id}><span className="cresce"><b>{i.name}</b><br /><small>{i.quantity > 0 ? `Só tem ${qtdTexto(i.quantity, i.unit)}` : 'Acabou'}</small></span><span className="comprar">Comprar <b className="num">{i.comprar}</b></span></div>
          ))}
        </div>
      </Caixa>

      {c.total > 0 && (
        <div className="acoes">
          <Zap className="bt zap" texto={msgCompra(c, qtdTexto)}>Enviar lista</Zap>
          {compra && <button className="bt forte" onClick={() => setRegistrar(true)}>Registrar compra</button>}
        </div>
      )}
      {registrar && <Registrar c={c} aoFechar={() => setRegistrar(false)} />}
    </>
  );
}

// Marca o que foi comprado. O que ficar desmarcado continua na lista da próxima.
function Registrar({ c, aoFechar }) {
  const { gravar, usuario } = useDados();
  const [lista] = useState(c); // não muda de lugar se alguém mexer enquanto confere
  const [marcado, setMarcado] = useState(() => Object.fromEntries([...c.itens, ...c.pedidos].map((x) => [x.id, true])));
  const [qtd, setQtd] = useState(() => Object.fromEntries(c.itens.map((i) => [i.id, i.comprar])));
  const [ocupado, setOcupado] = useState(false);
  const proxima = somarDias(hojeISO(), DIAS_ENTRE_COMPRAS);
  const marcar = (id) => (e) => setMarcado({ ...marcado, [id]: e.target.checked });
  const itens = lista.itens.filter((i) => marcado[i.id]);
  const pedidos = lista.pedidos.filter((p) => marcado[p.id]);

  const enviar = async (e) => {
    e.preventDefault();
    setOcupado(true);
    const ok = await gravar((b) => b.lote([
      ...itens.flatMap((i) => [
        { fazer: 'somar', nome: 'stockItems', id: i.id, campo: 'quantity', valor: Number(qtd[i.id]) },
        { fazer: 'salvar', nome: 'stockMoves', dados: movimento(i, 'compra', Number(qtd[i.id]), usuario) }
      ]),
      ...pedidos.map((p) => ({ fazer: 'salvar', nome: 'stockRequests', id: p.id, dados: { status: 'comprado', boughtAt: new Date().toISOString() } })),
      { fazer: 'salvar', nome: 'settings', id: 'estoque', dados: { proximaCompra: proxima } }
    ]), `Compra registrada. A próxima é em ${dataCurta(proxima)}`);
    setOcupado(false);
    if (ok) aoFechar();
  };
  return (
    <Janela titulo="O que foi comprado?" aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar}>
        <p className="leve">O que você desmarcar continua na lista para a próxima compra.</p>
        <div className="lista">
          {lista.itens.map((i) => (
            <div className="linha" key={i.id}><label className="check cresce"><input type="checkbox" checked={marcado[i.id]} onChange={marcar(i.id)} />{i.name}</label>
              <input className="compra-qtd" type="number" inputMode="numeric" min="1" step="1" required={marcado[i.id]} disabled={!marcado[i.id]} aria-label={`Quantidade de ${i.name}`} value={qtd[i.id]} onChange={(e) => setQtd({ ...qtd, [i.id]: e.target.value })} /></div>
          ))}
          {lista.pedidos.map((p) => <label className="check" key={p.id}><input type="checkbox" checked={marcado[p.id]} onChange={marcar(p.id)} />{p.text}</label>)}
        </div>
        <button className="bt forte largo" disabled={ocupado || !(itens.length + pedidos.length)}>Salvar e somar ao estoque</button>
      </form>
    </Janela>
  );
}
