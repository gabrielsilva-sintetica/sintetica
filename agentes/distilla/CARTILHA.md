# CARTILHA do Distilla — o essencial à mão (fica na BASE, em cache)

> **Antes de tudo:** o [índice mestre](INDICE_MESTRE.md) e o [método principal](01_metodo/METODO_PRINCIPAL.md).

> Para o Distilla não gastar busca com o básico. Cada linha aponta a fonte completa (caminho relativo a
> `agentes/distilla/`, ou do repositório do painel quando começa por `apps/`, `packages/`, `docs/`, `scripts/`).
> Atualizada a cada versão do painel (regra em `DISTILLA.md` §12). O índice de todos os arquivos vem logo depois, gerado.

## 1. Caminhos que você mais usa
### Painel A2A (`gabrielsilva-sintetica/sintetica`, padrão das ferramentas de repositório)
| O quê | Onde |
|---|---|
| Telas (uma pasta por seção) | `apps/painel/features/<secao>/` (agentes, chat, clientes, comando, computacao, custos, execucoes, inicio, projetos, tarefas, vms, workers…) e `apps/painel/app/(painel)/<rota>/page.tsx` |
| Chat do Vega (máscara nas execuções, cartão do Distilla) | `apps/painel/features/chat/components/` (`ExecucoesDoVega.tsx`, `SubagenteCard.tsx`, `execucoes.module.css`, `ChatMessageItem.tsx`) e `features/chat/lib/eventos.ts` |
| Componentes base (use antes de criar) | `packages/ui/src/components/primitives/` — Button, Input, Card, Badge, StatusDot, Tabs, Dialog, Sheet, Tooltip, **Seletor** (nunca `select` nativo), Toast, Skeleton, EmptyState, DataTable, PageHeader, FilterBar, ErrorState, StatTile, LiveBadge |
| Casca e navegação | `packages/ui/src/components/shell/` (AppShell, SectionTabs, CommandPalette, LiveFeed, ConfirmCard, KanbanColumn); menu em `packages/ui/src/lib/nav.ts` |
| Fundos e movimento em canvas | `packages/ui/src/components/canvas/` (SynthesisCanvas, LatticeCanvas, DotField, AgentOrbit, SplitText, Marquee, Counter, Emblem); tempos em `packages/ui/src/lib/motion.ts` |
| Marca do Vega e o seu emblema | `packages/vega/src/` (VegaMarca, VegaMascara, VegaNucleo, estilos) e `packages/vega/src/distilla/DistillaMarca.tsx`; formas exatas em `docs/marca/` |
| Peças desenhadas (catálogo, logo gravada) | `apps/painel/components/pecas/` (`catalogo.ts`, `PecaVisual.tsx`, `IconeDaPeca.tsx`, `LogoGravada.tsx`); arquivos em `apps/painel/public/painel/<frente>/`; descritores com o prompt em `assets-src/<frente>/` |
| Som | `apps/painel/components/sons/`, `apps/painel/lib/sons.ts`, `lib/trilha.ts`, `lib/ambiente-da-galaxia.ts`; arquivos em `public/painel/som/` |
| Scripts de peças | `scripts/pecas/` (`npm run distilla:kit -- listar`): `baixar_link_compartilhado`, `fonte_quadrada`, `alfa`, `maior_objeto`, `marca_do_projeto`, `musica_lyria`, `trilha`, `brandbook` |
| Regras de identidade e de geração | `painel/contratos/09_identidade_visual_e_front.md`, `11_geracao_de_midia_e_frontend.md`, `docs/integracoes/pecas-visuais.md` |
| Testes | `apps/painel/tests/unit/*.test.ts(x)` (vitest, sem rede) e `tests/e2e/` (Playwright) |

### Outros projetos onde este conhecimento já foi aplicado (estudo de caso; leia pelo `repo` da ferramenta se o token alcançar)
| Projeto | Repositório | Comece por |
|---|---|---|
| Portal de Parceiros K2CON | `gabrielsilva-sintetica/k2con` | `docs/arquitetura/DESIGN_SYSTEM.md`, `docs/arquitetura/BRIEF_DE_DESIGN.md`, `packages/ui/`, `apps/parceiros/` |
| Site da Sintetica | `sinteticabr/site` | `SINTETICA_SOLUTIONS-DS.md`, `_execucao/ARQUITETURA_FRONTEND_ANALISE.md`, `app/`, `components/`, `styles/` |

## 2. Acessos prontos no banco do painel (`consultar_colecao`)
| Coleção | O que tem | Consulta típica |
|---|---|---|
| `memorias-distilla` | 76 documentos de execução (site da Sintetica e K2CON), texto inteiro | `tags: ["k2con-parceiros"]` ou `key: "k2con-parceiros:arquivo/feat-ux-parceiros-4--MELHORIAS.md"` |
| `distilla-execucoes` | suas execuções anteriores (rodadas completas, custo, falha) | `contains: {"projeto": "<slug>"}`, `order: "desc"`, `limit: 5` |
| `distilla-atribuicoes` | projetos em que você entra sozinho (chave = projeto, `notas` com marca e telas) | `key: "<slug>"` |
| `componentes` | catálogo de peças geradas e escolhidas (contrato 11 §3) | `tags: ["<frente>"]` |
| `conhecimento-frontend` | o mapa de design (famílias e conceitos) | `key: "conceito:<slug>"` |
Antes de um polimento num projeto, leia a última execução dele em `distilla-execucoes`: você parte de onde parou.

## 3. Design (malha completa em `03_conhecimento/design/mapa.md`; 45 conceitos em `03_conhecimento/design/conceitos/NN-*.md`)
- **Hierarquia primeiro:** um ponto de entrada por tela, um primário por região; tamanho, peso, cor e espaço dizem a ordem. Conceito 14.
- **Grid e ritmo:** base 4/8 px, espaçamentos de uma escala só; alinhamento por bordas, não por centro de olho (conceitos 06, 15).
- **Contraste (conceito 07):** texto AA (4,5:1; 3:1 para 18 px+), foco visível com 3:1 contra o fundo; nunca só cor para dizer estado.
- **Cor (conceito 02):** tokens em três camadas (primitivo → semântico → componente; `04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md`); a marca nos grafismos, não só no botão.
- **Tipografia (conceito 05):** escala fluida com `clamp()`, no máximo 2 famílias, títulos com `text-wrap: balance`, parágrafos `pretty`, medida de 45–75 caracteres (tópico 03).
- **Ênfase e Gestalt (conceitos 08, 11, 12):** proximidade agrupa, repetição dá sistema, contraste chama; o que é diferente tem de ser muito diferente.
- **Movimento (conceitos 09, 18, 35):** tem função (orientar, confirmar, dar continuidade); 150–300 ms na interface, curvas suaves; só `transform` e `opacity` (tópicos 07, 13, 14).
- **Primeira dobra, seções e densidade (conceitos 19–23):** herói diz o que é e para quem em 5 s; sequência de seções com uma ideia cada; densidade conforme a tarefa (painel denso, site arejado).
- **Assinatura visual (conceito 44):** um elemento próprio da marca que se repete (no painel: o corte lilás, o monograma, as peças da galáxia).

## 4. Copywriting e microcopy (`03_conhecimento/copy/06-microcopy-e-interface/`, `03_conhecimento/copy/03-titulos-e-ganchos/`, `03_conhecimento/copy/05-oferta-e-objecoes/`; voz e tom: conceito 45)
- Botão = **verbo + resultado** ("Salvar cliente", não "OK"); nome acessível único quando a ação se repete ("Confirmar: fechar o pedido 123").
- Erro diz **o que houve e como resolver**, sem culpar ("CPF com 10 dígitos; faltou um"), perto do campo e num resumo no topo.
- Depois de enviar, diga **o que acontece agora** e onde ver. Estado vazio explica o porquê e dá o próximo passo.
- Palavras proibidas na interface: "inválido", "ilegal", "erro fatal" (catraca da K2CON). Português claro, frases curtas, sem jargão.

## 5. UX (tópicos 23, 24, 35; doc 18; conceitos 24–33)
- Formulário: rótulo sempre visível, `autocomplete` e `inputmode` certos, obrigatórios avisados, etapas "1 de 5"; envio único com "Enviando…" só depois de 300 ms.
- Celular por **tarefa**, não desktop espremido: alvos de 24 px ou mais (44 no toque principal), barra de ação no polegar, tabela vira cartão com 3–4 campos e "Mais dados".
- Estados desenhados (conceitos 29, 30, 31): carregando (esqueleto), vazio (por motivo), erro (com tentar de novo), sucesso, sem permissão.
- Anti-padrões: preloader fixo, cursor customizado que atrapalha, zoom bloqueado, rolagem sequestrada, modal para tudo (tópico 24).

## 6. Programação de front (React, Next, CSS)
- **Next (App Router):** Server Component por padrão; `"use client"` só no que tem estado ou evento; buscas independentes com `Promise.all`; `next/font` e `next/image` com `width`/`height`; peça pesada com `dynamic()` e sob demanda (tópicos 01, 17).
- **Medir antes e depois** o peso de JS (a 1ª otimização da K2CON piorou: 154 → 164 KB); ícone estático sem biblioteca de cliente.
- **CSS Modules** (padrão do painel): todo seletor precisa de uma classe local (o build recusa `:root` ou `body` soltos); tokens por custom properties; `@container` quando a peça muda de lugar; `clamp()`; `:has()`; propriedades lógicas.
- **Movimento em CSS:** `@media (prefers-reduced-motion: reduce)` em toda animação (tópico 15); `@view-transition` para troca de página; `content-visibility: auto` abaixo da dobra; vídeo de fundo só depois do `load`.
- **Acessibilidade:** axe com 0 violações em 375 px e desktop; `aria-expanded` em quem abre algo, `<details>` quando servir; `aria-live="polite"` para progresso; `sr-only` para o que a tela mostra só por ícone (tópico 16).
- **Testes do painel:** `npx vitest run` (unitários com Testing Library, sem `jest-dom`: use `getAttribute` e `toBeTruthy`), `npx tsc --noEmit`, `npx next build` antes de publicar CSS.

## 7. Como os workers criam peças, mídia e animação (você planeja e despacha; quem opera é a frota)
| Worker | Como roda | O que você manda no despacho |
|---|---|---|
| **GPT** (ChatGPT Imagem) | navegador; um chat por peça; folha da marca desenhada em canvas e anexada; volta pelo **link compartilhado** + `baixar_link_compartilhado.py` (1254 px) | o prompt no mini prompt-lens (8 blocos), proporção, fundo, quantas variações em paralelo |
| **Grok Imagine** | navegador; fonte publicada no domínio do painel (CSP); primeiro = último quadro para loop (720p; 1080p só sem imagem); uma aba por peça; vídeo trazido por `fetch` na página | qual peça, o prompt do loop (câmera fixa, só a luz se mexe), duração 6 s, proporção |
| **Antigravity** (Nano Banana, Omni) | o Gabriel cola o prompt no chat dele; trabalha numa branch própria | o prompt no formato do `DISTILLA.md` §7 (quem faz o quê, Base, Tarefas, Peças, Onde não mexer, Feito quando) |
| **Gemini** (navegador) | 4K (Nano Banana Pro) para ampliar sem reinventar; Lyria para trilhas (gratuito) | a peça original e "só ampliar"; a trilha com clima, BPM e duração |
| **Claude Code / Cursor** | sessões de código no repositório | as mudanças com caminho e o teste que comprova |
Ordem: marca → GPT → (Grok e Antigravity em paralelo) → scripts → catálogo → tela → publicar e conferir. Detalhe e falhas: `docs/integracoes/pecas-visuais.md`.

## 8. Antes de entregar uma rodada
Captura em 375, 768 e 1440 sem rolagem lateral · axe 0 · estados desenhados · movimento reduzido respeitado · nada genérico ou mal enquadrado · componente aplicado e utilizável · nenhuma trava de segurança · fonte citada em cada achado.
