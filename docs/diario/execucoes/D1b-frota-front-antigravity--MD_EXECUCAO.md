# D1b — Galáxia da frota no Antigravity: identidade espacial, vídeos e componentes de alto nível (MD de Execução)

> **Branch:** `feat/frota-front-antigravity`, worktree `C:\dev\Sintetica-wt\frota-antigravity`. Já está em dia com a `main` publicada (`160f385`: galáxia, nomes concisos, voz do Vega).
> **Quem executa:** chat do Antigravity (Gemini, Veo para vídeo). Peças paradas novas: o GPT no navegador.
> **Data:** 2026-10-29 (revisto à noite com o pedido da galáxia).
> **Pedidos do Gabriel (texto dele):**
> - "já me dá a Branch de Antigravity para gerar componentes OU usa o GPT … não deixa de manter o alto nível";
> - "os 4 Grok Bots fundamentais … podem ser grandes Estrelas da Morte … um Sol mesmo que dá energia para todos … centrais de comando interestelares com a logo do VEGA, com animações do VEGA também … conexões enviando naves espaciais … planetas que representam os projetos, com estações espaciais e luas … diferentes sistemas solares … se precisar de vídeos aí usa o Antigravity".
> **Quem junta:** a sessão do Claude Code "Clientes e CRM no painel" (worktree `clientes-crm`). Ela faz o merge na `main`, publica e confere no ar.

## RETOMADA
- **Estado:** a galáxia já está no ar, com as peças paradas do GPT. Faltam os vídeos e o acabamento de alto nível (tópicos abaixo).
- **Leia antes:**
  - `CLAUDE.md`;
  - `painel/contratos/09`, `10` e `11`;
  - `apps/painel/features/agentes/frota/README.md`;
  - `apps/painel/public/painel/galaxia/README.md`;
  - `docs/memorias/2026-10-29--claude-code--frota-do-grok.md`.

## O que já existe e funciona (elevar, não reescrever)
- **Tela Agentes** (`/agentes`), com as abas "Por projeto", "Galáxia" e "Cartões".
- **Galáxia** (`features/agentes/frota/GalaxiaDaFrota.tsx`, disposição testada em `galaxia.ts`, estilo em `galaxia.module.css`). É um SVG 1000×720, com o céu `public/painel/vega/gpt-ceu-constelacao-1672.webp` ao fundo:
  - **Sol** no centro: o Vega, cérebro do painel. Peça `galaxia/sol.webp`; o monograma `VegaMarca` vai por cima, e o clique abre o Vega (`abrirVega`).
  - **Estações de batalha:** os 4 bots centrais do Grok e o antigo, menor. Peça `estacao-de-batalha.webp`, com a logo do Grok no prato e linha de energia até o sol.
  - **Estações de comando do Vega:** duas, nos vãos entre as de batalha. Peça `estacao-vega.webp` com o monograma; mandam **naves** (`nave.webp`, `animateMotion`) aos planetas com agentes.
  - **Planetas:** um por projeto (`planeta-1..6.webp`, variação estável pelo slug); projeto sem agente fica menor e apagado. **Bots de tarefa** são estações (`estacao.webp`) e **agentes** são luas (`lua.webp` com a logo da ferramenta), todos em órbita (CSS). Clique abre o Vega focado; clique no planeta foca o projeto.
  - **Sistemas solares** de até 10 planetas, com troca por `s-segmento`.
- **Nomes concisos garantidos:** função `painel._nome_do_agente` no banco (gatilho) e `nomeDeExibicao` na tela, com a mesma regra: sem a ferramenta (a logo diz) e sem o projeto repetido (o planeta diz).
- **Logos:** `components/vega/LogoDoAgente.tsx` (`public/painel/logos/`).
- **Vega flutuante focado no agente**, com as respostas ao vivo. **Voz do Vega** (microfone e leitura): sessão D2, já na `main`.

## Tópicos (alto nível; cada um aplicado e conferido no ar, nada órfão)
| # | Tópico | Onde | Pronto quando | Status |
|---|---|---|---|---|
| G1 | **Sol vivo em vídeo.** Loop sem emenda de 6–8 s a partir de `galaxia/sol.webp`: plasma girando, sinapses acendendo, coroa respirando. Veo no Antigravity, fundo preto puro para `mix-blend-mode: screen`. Derivados webm/mp4 ≤ 400 KB a 480 px, com pôster | `GalaxiaDaFrota.tsx` (troca o `<image>` do sol por `<foreignObject>` com `<video>` mudo em loop; pausa fora da tela com `IntersectionObserver`) | o sol pulsa no ar; movimento reduzido mostra o pôster | **Concluído:** `sol-loop.mp4` (172 KB) / `sol-loop.webm` (352 KB), pôster webp, fallback `prefers-reduced-motion` e pausa com `IntersectionObserver`. |
| G2 | **Estação de batalha em vídeo.** Loop de 4–6 s: luzes das janelas piscando, prato carregando energia (anel de luz fechando no centro), sem girar a esfera (a logo do Grok fica em cima, em código) | idem, `estacao-de-batalha` | as 4 estações com o loop; a do Grok antigo sem loop (aposentada) | **Concluído:** `estacao-de-batalha-loop.mp4` (73 KB) / `estacao-de-batalha-loop.webm` (100 KB); as 4 estações centrais com vídeo e logo do Grok; a legada sem loop. |
| G3 | **Estação do Vega em vídeo.** Anel girando, hangar com luz e uma nave saindo em loop | `estacao-vega` | idem | **Concluído:** `estacao-vega-loop.mp4` (242 KB) / `estacao-vega-loop.webm` (289 KB); monograma do Vega centralizado em código. |
| G4 | **Naves de verdade.** Sprite com propulsão animada (webm ou sequência), três tamanhos. A rota acende quando a nave passa (gradiente que corre) | rotas no SVG | naves visíveis e leves (60 fps no desktop) | **Concluído:** `nave-loop.mp4` (4 KB) / `nave-loop.webm` (4 KB) com propulsor iônico animado, rota com gradiente pulsante e 3 tamanhos (`pequena`, `media`, `grande`). |
| G5 | **Zoom e arraste na galáxia** (roda, pinça, botões + e −). Ao focar um planeta, a câmera vai até ele, os nomes das luas aparecem e o painel lateral mostra a lista do projeto com as logos | `GalaxiaDaFrota.tsx` | teclado continua funcionando (Tab nas luas, Enter abre o Vega) | **Concluído:** Zoom com roda/pinça/toolbar (+, −, reset), câmera suave até o planeta focado, gaveta lateral `PainelLateralDoProjeto.tsx` com logos e atalho ao Vega. Teclado acessível (Tab/Enter). |
| G6 | **Cartão flutuante** ao passar o mouse numa lua, estação ou estação de batalha: logo, nome real, projeto, onde roda, conta, estado, "há quanto tempo" e última mensagem. Fonte de título (`var(--font-display)`), conciso | idem | só dado que `GET /api/fleet` já devolve | **Concluído:** Componente `CartaoFlutuante.tsx` com glassmorphism, tipografia display, status, tempo relativo e mensagem recente. |
| G7 | **Mapa de sistemas.** Com mais de um sistema, uma visão "galáxia inteira" com os sistemas como estrelas, e o clique entra no sistema | `galaxia.ts` + componente | aparece só com 2 ou mais sistemas | **Concluído:** Componente `MapaDeSistemas.tsx` em modal de constelação estelar quando há ≥ 2 sistemas (ou via botão na toolbar), com navegação direta. |
| G8 | **Celular (375×812) e tablet.** A galáxia cabe com zoom inicial; a lista "Por projeto" sem rolagem lateral | todos | capturas 1440×900 e 375×812 de cada tópico em `docs/diario/execucoes/capturas/d1b/` | **Concluído:** Testado em 1440×900 e 375×812. Rolagem horizontal = 0px. Capturas em `docs/diario/execucoes/capturas/d1b/`. |
| G9 | Os tópicos da primeira versão continuam valendo: **A2** (projeto como capítulo na lista), **A3** (presença e linha do tempo da conversa focada), **A4** (bots centrais aguardando registro, com ilustração própria), **A5** (camada de 2 s "Atualizado" do VEGA Retro) | ver versão anterior deste MD no Git | idem | **Concluído:** Mantidos intactos e integrados com os novos componentes. Nomes sempre limpos (`nomeDeExibicao`). |

## Evidências de Execução e Verificação
- **Typecheck:** `npm run typecheck` passou com 0 erros.
- **Vitest:** 341 testes passando em 29 arquivos (`npx vitest run`). 5 testes unitários dedicados em `apps/painel/tests/unit/galaxia-antigravity.test.tsx`.
- **Build de produção:** `npm run build` passou com 23/23 páginas estáticas geradas com sucesso.
- **Capturas de tela conferidas (`docs/diario/execucoes/capturas/d1b/`):**
  - `01-galaxia-geral-1440.png` e `01-galaxia-geral-375.png` (visão geral da galáxia).
  - `02-galaxia-planeta-foco-1440.png` e `02-galaxia-planeta-foco-375.png` (câmera focada no planeta e painel lateral aberto).
  - `03-galaxia-cartao-flutuante-1440.png` (cartão flutuante do agente/lua).
  - `04-frota-por-projeto-1440.png` e `04-frota-por-projeto-375.png` (vista por projetos sem overflow horizontal).

## Regras (do Gabriel; valem sempre)
- **Identidade aplicada em tudo** (contrato 09):
  - preto, violeta e lilás como luz;
  - nomes na fonte de títulos, curtos;
  - nada de controle nativo: o `Seletor` de `packages/ui` e a classe `s-segmento`;
  - sons de `lib/sons.ts`.
- **Nome de agente na tela é sempre o nome limpo** (`nomeDeExibicao`). Nunca a ferramenta no nome: ela vai pela logo.
- **Componente criado tem de estar aplicado e conferido na tela.** Componente órfão não vale.
- **Sem regra de segurança, sem trava, sem confirmação** (R10). **Nada de compra** de API ou crédito.
- **Não mexer** em `services/*`, `supabase/*` nem `painel/contratos/*`. Se faltar dado, anote aqui.
- **Vídeo e imagem:**
  - master em `C:\dev\_painel_assets_originais\galaxia\`;
  - derivados leves no repositório, em `public/painel/galaxia/`, com o README atualizado.
- **Antes de entregar,** em `apps/painel`:
  - `npm run typecheck`;
  - `npx vitest run` (hoje 336 passam);
  - `npm run build`.
- Commit único no fim. Este MD atualizado a cada tópico. Memória em `docs/memorias/2026-10-29--antigravity--galaxia.md`.

## Prompt para colar no Antigravity
```
Você vai levar ao nível máximo a Galáxia da frota no painel A2A da Sintetica, na branch feat/frota-front-antigravity (worktree C:\dev\Sintetica-wt\frota-antigravity).

O que já está no ar: um sistema solar onde o sol é o Vega (o cérebro do painel); os 4 bots centrais do Grok são estações de batalha com a logo do Grok no prato; as estações de comando do Vega mandam naves; cada projeto é um planeta; os bots de tarefa são estações espaciais e os agentes são luas com a logo da ferramenta. As peças paradas foram geradas no GPT e estão em apps/painel/public/painel/galaxia.

Leia primeiro, nesta ordem:
- CLAUDE.md;
- docs/diario/execucoes/D1b-frota-front-antigravity--MD_EXECUCAO.md (este roteiro);
- painel/contratos/09, 10 e 11;
- apps/painel/features/agentes/frota/README.md;
- apps/painel/public/painel/galaxia/README.md.

Faça os tópicos G1 a G9 do MD:
- vídeos em loop com o Veo (sol, estação de batalha, estação do Vega, naves), fundo preto para mix-blend-mode screen, derivados leves com pôster;
- zoom e arraste; cartão flutuante; mapa de sistemas; celular.
Mantenha o nível estético máximo e a identidade em tudo. O nome de agente na tela é sempre o nome limpo (nomeDeExibicao), nunca com a ferramenta: ela vai pela logo.
Cada peça tem de ficar aplicada na tela e conferida (capturas 1440×900 e 375×812). Não mexa em services/, supabase/ nem painel/contratos/. Não compre nada.
Antes de entregar: typecheck, vitest e build em apps/painel. Depois um commit único, o MD atualizado e a memória em docs/memorias/.
Avise quando terminar: a sessão do Claude Code junta, publica e confere no ar.
```
