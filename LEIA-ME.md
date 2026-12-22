# Inspire-se Nails Studio

`npm run dev` usa o banco real. `npm run demo` usa dados fictícios.

## Onde mexer
| Quero mudar | Pasta |
|---|---|
| Preço, taxa e fechamento da Yasmine | `src/regras/yasmine.js` |
| Os 50% da equipe | `src/regras/repasse50.js` |
| Textos do WhatsApp | `src/regras/mensagens.js` |
| Quem vê o quê | `src/base/permissoes.js` |
| Cores e botões | `src/base/estilo.css` |
| Uma tela | a pasta dela em `src/modulos/` |

## Módulo novo (ex.: estoque)
1. Crie `src/modulos/estoque/Estoque.jsx`.
2. Acrescente uma linha em `src/modulos/index.js`. O ícone aparece na barra sozinho.
3. Se guardar dados novos, acrescente o nome da coleção em `COLECOES`, em `src/base/Dados.jsx`.

## Antes de colocar em uso
- Trocar o login de teste pelo Firebase Authentication e pôr `ACESSO_RAPIDO = false` em `src/base/config.js`.
- Tirar as senhas de `src/regras/equipe.js` e do banco.
- Fechar as regras do Firestore.
