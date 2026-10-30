# `components/sons/` — som da plataforma

| Arquivo | Para quê |
|---|---|
| `SonsDaPlataforma.tsx` | efeitos (`lib/sons.ts`) ligados à plataforma inteira: clique, troca de tela, diálogo, aviso, pedidos das telas. Montado no layout raiz. Dentro do desenho da galáxia (`data-sem-som`) o clique genérico fica quieto: a galáxia tem os efeitos dela |
| `Trilha.tsx` | `TrilhaDaPlataforma` (no layout do painel): a cena pela rota (tema da galáxia em `/`, as trilhas da plataforma no resto) e a liberação do áudio no primeiro gesto; `ControleDaTrilha` (no cabeçalho): faixa tocando, liga e desliga, próxima e volume |
| `trilha.module.css` | a pílula do controle no cabeçalho |

## Conexões
`lib/trilha.ts` (tocador com transição entre faixas), `lib/sons.ts` (efeitos sintetizados, inclusive os da galáxia: zoom, aproximar, atracar, nave partindo, carga entregue), `lib/ambiente-da-galaxia.ts` (zumbido das estações, oficina dos workers e ronco das rotas pela proximidade), faixas em `public/painel/som/`.
