# 35 — Lições medidas ao aplicar as rodadas 5 e 6 num produto real (Next.js App Router + RSC + Vercel)

> Relato de 2026-10-24 de uma sessão que aplicou os docs 25–28 num produto real
> (Next.js App Router + shadcn/Base UI, Vercel; identidade do produto omitida, MANIFESTO §3). Registrado aqui como **regra geral**; o produto é só a fonte
> das medidas. O que está marcado [MEDIDO] foi medido pela sessão no build e em produção; não foi reproduzido
> aqui. Vale como **regra de checklist** para qualquer projeto Next + RSC.

## 1. Infraestrutura antes de código
- **Região da função** [MEDIDO]: o cabeçalho `x-vercel-id: gru1::iad1::…` mostrou borda em São Paulo e função em
  Washington, com API (Fly, gru) e banco (sa-east-1) em São Paulo — cada consulta atravessava o continente.
  Correção: `vercel.json` com `"regions": ["gru1"]`.
  **Regra:** conferir o `x-vercel-id` (borda::função) antes de otimizar qualquer código ([tópico 17](../../03_conhecimento/topicos/17-performance-carga-codesplitting.md), [26](../../03_conhecimento/topicos/26-medicao-lighthouse-webvitals-orcamento.md)).

## 2. Cascata sessão → dados
- 52 páginas faziam `await sessao()` e só depois buscavam os dados da tela. `Promise.all` resolveu 49; ficaram em série
  só as que redirecionam pela sessão [MEDIDO].
  **Regra:** em Server Components, buscas independentes em paralelo; série só quando o resultado decide redirect.

## 3. Medir sempre o "depois" — a primeira otimização piorou
- 154 → **164 KB** na primeira medida [MEDIDO]. Causa: um componente de cliente presente em toda página
  (`app/error.tsx`) importava o objeto de classes que puxava `buttonVariants` e, com ele, o primitivo do Base UI. Com
  menos componentes de cliente, o Turbopack separou o Base UI em 2 chunks com código repetido.
- **Diagnóstico:** o `page_client-reference-manifest.js` do build mostra qual módulo de cliente puxa qual chunk.

## 4. O que levou a 134 KB (−13%; piso = react-dom ~70 KB + runtime do Next ~49 KB) [MEDIDO]
1. Componentes só de marcação **sem** `"use client"` (`table`, `label`, `field`).
2. `input`, `separator`, `badge` e `breadcrumb` **nativos**: o `useRender` do Base UI arrasta código de cliente e ninguém
   usava a prop `render`.
3. `buttonVariants` (cva) num arquivo próprio, sem importar o `Button` do Base UI.
4. Mensagem flash renderizada no servidor; no cliente, só um apagador de cookie sem imports (antes, `Alert` + `cva` +
   `tailwind-merge` iam para toda página).
5. **Aviso geral:** no lucide-react 1.x o `Icon.mjs` é `"use client"` — todo ícone dentro de Server Component vira
   referência de cliente e hidrata. Para RSC, prefira SVG inline/sprite para ícones estáticos
   (ver doc 32 §4: sprite ganhou da fonte de ícones).

## 5. Layout e tabela
- Barra lateral só a partir de `lg`: em 768 px ela deixava 504 px para o conteúdo; agora a largura toda vai ao conteúdo
  ([tópico 05](../../03_conhecimento/topicos/05-responsividade-breakpoints-container-queries.md); conceito [15](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md)).
- Tabela larga: 1.ª coluna `position: sticky` com fundo opaco e `group-hover` para acompanhar o hover da linha, sem JS
  ([tópico 35](../../03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md); conceito [06](../../03_conhecimento/design/conceitos/06-alinhamento.md)).

## 6. Nome acessível único — o que o axe não pega
A sessão escreveu um script de QA de estrutura de páginas (`estrutura-paginas.mjs`, no produto real), que acusa:
- `form` sem `method`/`action`; `main`/`h1` ausente ou repetido; âncora sem alvo;
- **mesmo nome** em 04_recursos/links/botões com destinos diferentes;
- texto direcional ("ao lado").

Primeira rodada [MEDIDO]: "Confirmar: Fechar" ×11, "CSV"/"JSON" ×4, "Baixar modelo" ×4. Correção: prop `objeto`
(texto `sr-only`) nos botões de confirmação ("Confirmar: fechar o pedido 123"). **Exceção útil:** link no
`th scope="row"` — homônimo ali é dado, não erro de marcação. Para calcular o nome, considerar o `aria-label` dos filhos
(`svg role="img"`), senão o logo dá falso positivo.
Conceito [14 — hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md); padrão já visto nos sites da rodada 6 ("Select plan" 3×
no Figma, "COMEÇAR" 4× no Slack — tópico 36 passo 13).

## 7. Limites do front (precisam do back-end) — regra geral
- Métrica de conversão por link exige que a API devolva conversões, não só cliques.
- Speculation Rules / prefetch polui logs de auditoria de acesso: o back-end precisa ignorar `Sec-Purpose: prefetch`
  antes de ligar o recurso.
- Fluxos como "senha só depois de confirmar o e-mail", visões salvas e ações em lote dependem de API.

## 8. Regras para o checklist (acrescentadas ao tópico 29)
1. `x-vercel-id`: borda e função na mesma região dos dados.
2. Buscas de Server Component em paralelo, salvo redirect.
3. Toda otimização de bundle medida antes **e depois** (manifesto de referências de cliente).
4. Componente de marcação sem `"use client"`; ícone estático sem biblioteca de cliente.
5. Nome acessível único por destino (script de estrutura, além do axe).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Alinhamento](../../03_conhecimento/design/conceitos/06-alinhamento.md) — Design gráfico
- [Ênfase e ponto focal](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md) — Design gráfico
- [Grid e sistemas de organização](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [Grade responsiva e adaptação](../../03_conhecimento/design/conceitos/22-grade-responsiva.md) — Layout e composição de página
- [Dados densos: tabelas, gráficos e painéis](../../03_conhecimento/design/conceitos/23-dados-densos.md) — Layout e composição de página
- [Velocidade de carga e orçamento de peso (LCP)](../../03_conhecimento/design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Fronteira cliente/servidor e modo de renderização](../../03_conhecimento/design/conceitos/37-fronteira-cliente-servidor.md) — Qualidade e performance de front-end
- [Acessibilidade: semântica, estrutura e nomes](../../03_conhecimento/design/conceitos/39-semantica-e-nomes.md) — Qualidade e performance de front-end
<!-- indice:fim -->
