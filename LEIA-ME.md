# Inspire-se Nails Studio

`npm run dev` usa o banco real. `npm run demo` usa dados fictícios.

## Onde mexer
| Quero mudar | Pasta |
|---|---|
| Preço, taxa e fechamento da Yasmine | `src/regras/yasmine.js` |
| Os 50% da equipe | `src/regras/repasse50.js` |
| Prazo da compra e lista inicial do estoque | `src/regras/estoque.js` |
| Pagamento semanal da equipe | `src/regras/pagamentos.js` |
| Textos do WhatsApp | `src/regras/mensagens.js` |
| Quem vê o quê | `src/base/permissoes.js` |
| Cores e botões | `src/base/estilo.css` |
| Uma tela | a pasta dela em `src/modulos/` |

## Módulo novo (ex.: fidelidade)
1. Crie `src/modulos/fidelidade/Fidelidade.jsx`.
2. Acrescente uma linha em `src/modulos/index.js`. O ícone aparece na barra sozinho.
3. Se guardar dados novos, acrescente o nome da coleção em `COLECOES`, em `src/base/Dados.jsx`, e leia com `colecao('nome')`.

## Login e segurança
- Acessos: Minha conta > Equipe e acessos.
- Regras do banco: `firestore.rules`, coladas no Firebase em Firestore > Regras. Coleção nova precisa de regra nova.
- O ícone do celular fica em `public/`.
