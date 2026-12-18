---
id: fronteira-cliente-servidor
titulo: "Fronteira cliente/servidor e modo de renderização"
familia: qualidade
grupo: arquitetura
pergunta: "o que precisa mesmo rodar no navegador, e o que pode chegar pronto do servidor?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "web.dev, Rendering on the Web (2019-02-06, atualizado 2026-01-05), web.dev/articles/rendering-on-the-web — 2026-10-28"
  - "Next.js Docs, Server and Client Components (lastUpdated 2026-10-05), nextjs.org/docs/app/getting-started/server-and-client-components — 2026-10-28"
  - "Astro Docs, Islands architecture (sem data), docs.astro.build/en/concepts/islands — 2026-10-28"
  - "GOV.UK Service Manual, Building a resilient frontend using progressive enhancement (atualizado 2024-09-27) — 2026-10-28"
  - "tópico 01 (stack e modo de renderização) e tópico 27 (bibliotecas × CSS puro) — 2026-10-01"
  - "doc 11 §0, §4, §9 (pesos: react+react-dom 68,9 KB, preact 4,6 KB, ilhas do Astro ≈ 1,7 KB) — 2026-10-01"
  - "doc 35 §1–§4 (região, cascata, 'use client' e ícones; 164 → 134 KB) — 2026-10-24"
  - "doc 07 §3.1 e §5, doc 12 §3 (prerender por rota, 111 chunks, ilha a 2.200 px) — 2026-10-01"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, JS transferido e h1 no HTML entregue em 14 páginas — 2026-10-28"
medidas:
  - "JS da rota inicial ≤ orçamento do tipo (landing estática ≤ 30 KB; app React ≤ 170 KB) | Network, size-limit, manifesto de referências de cliente | tópico 26"
  - "h1 e texto principal presentes no HTML entregue (curl ou view-source) = sim | curl, medir-qualidade-layout.py | tópico 01"
  - "componentes de cliente ÷ componentes da rota: só os interativos | build do Next (client-reference-manifest) | doc 35 §3"
topicos: [01, 27, 17]
docs: [11, 35, 07, 12, 1]
repos: [astro, preact, solid, qwik, htmx, alpine, taxonomy]
vm: []
ferramentas: [medir-qualidade-layout.py]
toolkits: []
starter_kit: [nextjs, vanilla]
links: [desempenho.md]
mcp: [next-devtools-mcp]
conceitos: [velocidade-de-carga, resposta-a-interacao, melhoria-progressiva, encontrabilidade, seguranca-e-terceiros]
tensoes: [animacao-e-transicao]
---

# 37 — Fronteira cliente/servidor e modo de renderização

## Em uma frase
Tudo o que não reage à pessoa (texto, imagem, tabela, layout) chega pronto em HTML do servidor ou do build; só o que
tem estado, evento ou API de navegador vira código de cliente — e cada fronteira desenhada errado custa KB em toda
página.

## Quando importa e quando não usar
- Importa ao escolher a pilha (estático, servidor, SPA, ilhas), ao criar um componente de interface e sempre que o JS
  da rota cresce sem a página ganhar função.
- Sinais: HTML entregue vazio; `"use client"` no topo do layout; ícone ou tabela estática hidratando; o mesmo dado
  buscado no servidor e de novo no cliente.
- Painel atrás de login, todo interativo, pode ser SPA (tópico 01) — mas a casca e o primeiro dado ainda ganham com o
  servidor.

## O que a evidência diz
- [LIDO 2026-10-28: web.dev, Rendering on the Web] Estático: 1º byte e 1º conteúdo rápidos, INP bom se o JS é pouco;
  servidor: 1º conteúdo rápido, 1º byte pode subir; cliente: piora no celular conforme o pacote cresce; hidratação: a
  página parece pronta antes de responder. Recomenda medir o gargalo, preferir estático ou servidor com pouco JS e
  misturar por página.
- [LIDO 2026-10-28: Next.js, Server and Client Components] Layouts e páginas são de servidor por padrão. `"use client"`
  marca uma **fronteira**: tudo o que o arquivo importa e renderiza vai para o pacote do cliente; componente de servidor
  passado como `children` não vai. Recomendação: `"use client"` só no arquivo do controle interativo; provedores de
  contexto o mais fundo possível; `server-only` para código que nunca pode ir ao cliente.
- [LIDO 2026-10-28: Astro, Islands] Zero JS por padrão; cada ilha hidrata isolada (`client:load`, `client:idle`,
  `client:visible`); ilhas de servidor (`server:defer`) carregam em paralelo com a casca.
- [LIDO 2026-10-28: GOV.UK Service Manual] Framework de cliente só para a parte que HTML e CSS não resolvem, com evidência;
  cada parte como componente separado, para a falha ficar contida; não construir SPA.
- [MEDIDO 2026-10-01: doc 11 §0, §4] react + react-dom 68,9 KB gz; preact 4,6; solid 4,3; alpine 19,9; htmx 16,8;
  runtime de ilhas do Astro ≈ 1,7 KB + 214 B por `client:visible`.
- [MEDIDO 2026-10-24: doc 35 §3–§4] Num app Next real: componentes só de marcação sem `"use client"`, `buttonVariants`
  num arquivo próprio, aviso renderizado no servidor e ícones estáticos fora de biblioteca de cliente levaram a rota de
  154 a 134 KB; o piso é ≈ 119 KB (react-dom + runtime do Next). O `client-reference-manifest` do build mostra quem
  puxa cada chunk.
- [MEDIDO 2026-10-24: doc 35 §1] Função na região errada (Washington, com dados em São Paulo) custava mais que qualquer
  otimização de código: conferir `x-vercel-id` antes.

## Regras de decisão
| Situação | Modo | Limiar e fonte |
|---|---|---|
| Landing ou site de marca, conteúdo que muda pouco | estático (SSG) com ilhas | JS ≤ 30 KB na estática (tópico 26, doc 11 §C); web.dev recomenda estático com pouco JS |
| Conteúdo por pessoa ou por requisição, precisa de SEO | servidor (SSR/RSC) com streaming | `"use client"` só nos controles (Next.js docs); rota de app ≤ 170 KB (tópico 26) |
| Painel todo interativo atrás de login | SPA ou RSC + ilhas grandes | casca e 1º dado no HTML; JS ≤ 170 KB na 1ª rota (tópico 26) |
| 1–3 widgets numa página estática | ilha `visible`/`idle` | runtime ≈ 1,7 KB (doc 11 §4) contra ≈ 69 KB de React inteiro |

- **Componente sem estado, evento ou API de navegador = servidor**; ícone estático = SVG inline ou sprite, não
  biblioteca de cliente (doc 35 §4).
- **Antes de otimizar pacote: região da função = região dos dados** e buscas independentes em paralelo (doc 35 §1–§2).
- **Toda mudança de fronteira medida antes e depois** pelo manifesto de referências de cliente (doc 35 §3: 154 → 164 KB
  na 1ª tentativa).

## Como vira interface
```tsx
// app/page.tsx — servidor: busca e marcação
import Filtro from './filtro'            // 'use client' só aqui
export default async function Page() {
  const itens = await getItens()          // perto do dado; segredo nunca vai ao cliente ('server-only')
  return (<main><h1>Pedidos</h1><Filtro /><Tabela itens={itens} /></main>)  // Tabela: servidor
}
```
- HTML puro: ilha por `data-island` + `IntersectionObserver` + `import()` (tópico 01 §2, ≈ 0,3 KB).

## Tokens e componentes
- No sistema, cada componente declara seu lado: "servidor" (marcação, tabela, cartão), "cliente" (menu, abas com
  estado, gráfico interativo), "ilha" (carregado por visibilidade).
- Peças: [tópico 01](../../topicos/01-stack-e-renderizacao.md) (tabela de modos), [tópico 27](../../topicos/27-libs-vs-css-puro.md);
  `04_recursos/starter_kit/nextjs` (RSC por padrão) e `04_recursos/starter_kit/vanilla` (ilha em HTML puro); `04_recursos/ferramentas/medir-qualidade-layout.py`
  (JS por página em lote; `h1` no HTML entregue); MCP `next-devtools-mcp` (rotas e erros do app Next); referências
  **não clonadas nesta máquina**: [astro](https://github.com/withastro/astro) (ilhas), [preact](https://github.com/preactjs/preact),
  [solid](https://github.com/solidjs/solid), [qwik](https://github.com/QwikDev/qwik) (retomada sem hidratação),
  [htmx](https://github.com/bigskysoftware/htmx) e [alpine](https://github.com/alpinejs/alpine) (comportamento sem SPA).

## Piso técnico
- Conteúdo principal no HTML entregue ([38](38-melhoria-progressiva.md)); links reais `<a href>` ([43](43-encontrabilidade.md)).
- Segredo e chave só no servidor (`server-only`; variáveis sem prefixo público).
- Ilhas não montam efeito de movimento com `prefers-reduced-motion: reduce` (tópico 01).
- CSP estrita com nonce funciona com RSC e com ilhas ([42](42-seguranca-e-terceiros.md)).

## Evidência de mercado
- [MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] Todas as 7 marcas comparáveis do lote entregam o `h1` no HTML
  (Apple, Stripe, Linear, Vercel, GOV.UK, GitHub, Shopify). O JS transferido na página inicial (375 px, mediana de 5)
  vai de 55 KB (GOV.UK, HTML do servidor + JS mínimo) a 1,95 MB (GitHub); Shopify 305 KB, Vercel 578 KB, Linear
  1,13 MB, Stripe 1,27 MB. A Airbnb entregou à VM uma página de 30 KB com 33 caracteres de texto sem JS — casca de
  cliente (ou variante servida a robô; não comparável).
- [LIDO 2026-10-28: Next.js docs] Vercel/Next recomenda a fronteira no menor arquivo possível (ex.: só a busca do
  cabeçalho é de cliente).
- [LIDO 2026-10-28: GOV.UK Service Manual] Governo do Reino Unido proíbe SPA nos serviços e exige que o serviço inteiro
  funcione só com HTML.
- [MEDIDO 2026-10-24: doc 29 §0.3] The Met e A24 em Next App Router; Rijksmuseum em SSR enxuto (115 KB de HTML,
  626 nós); Hermès em Angular 21 com 48 imagens.

## Como medir
1. `curl -s <url> | grep -c "<h1"` e o texto principal: estão no HTML? (limiar: sim).
2. Network (sem cache, celular): KB de JS da rota contra o orçamento (tópico 26); `size-limit` no CI.
3. Next: `page_client-reference-manifest.js` do build — que módulo de cliente puxa que chunk (doc 35 §3).
4. Desligue o JS no DevTools: o que sumiu era de cliente sem necessidade?

## Treino
1. Pegue uma página Next com `"use client"` no layout; desça a fronteira para os controles e entregue KB antes × depois.
2. Reescreva uma seção com 1 carrossel como ilha `visible` em HTML puro; meça o JS da rota.
3. Para 3 produtos (landing, loja, painel), escolha o modo pela tabela e escreva o limiar que vai medir.

## Tensões e erros comuns
- **Animação × fronteira** ([18](18-animacao-e-transicao.md)): biblioteca de movimento no layout arrasta tudo para o
  cliente; anime em CSS ou numa ilha.
- Provedor de contexto envolvendo o `<html>`; biblioteca de UI cujo primitivo é de cliente usada para marcação (doc 35).
- "Lazy de componente" que baixa sozinho sem rolar (doc 06 §1).

## Onde aplicar
- **Landing:** estático + ilhas; 0–30 KB de JS.
- **Loja:** página de produto no servidor; carrinho e variantes em ilha; checkout por `<form>`.
- **SaaS/painel:** RSC com controles de cliente pequenos; tabela no servidor com paginação.
- **App web:** casca no servidor, rotas com pré-busca; estado de cliente só onde há edição.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [01](../../topicos/01-stack-e-renderizacao.md) · [27](../../topicos/27-libs-vs-css-puro.md) · [17](../../topicos/17-performance-carga-codesplitting.md)
- **Docs:** [11](../../../02_estudos/04_repositorios/11_repos_frontend_leve_performance.md) · [35](../../../02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md) · [07](../../../02_estudos/03_sites-e-marcas/07_webstar_codigo_profundo.md) · [12](../../../02_estudos/03_sites-e-marcas/12_webstar_chunks_lazy_resolvidos.md) · [01](../../../02_estudos/01_sintese-e-comparativos/01_sintetica_arquitetura.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [astro](https://github.com/withastro/astro) · [preact](https://github.com/preactjs/preact) · [solid](https://github.com/solidjs/solid) · [qwik](https://github.com/QwikDev/qwik) · [htmx](https://github.com/bigskysoftware/htmx) · [alpine](https://github.com/alpinejs/alpine) · [taxonomy](https://github.com/shadcn-ui/taxonomy)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs) · [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [desempenho.md](../../../04_recursos/links/desempenho.md)
- **MCPs:** [next-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Encontrabilidade: SEO técnico e superfície para agentes](43-encontrabilidade.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md)
- **Em tensão com:** [Animação e transição](18-animacao-e-transicao.md)
- **Quem aponta para cá:** [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Encontrabilidade: SEO técnico e superfície para agentes](43-encontrabilidade.md)
<!-- ligacoes:fim -->
