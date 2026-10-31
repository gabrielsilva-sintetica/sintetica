# SPA — Spider: identidade visual de altíssimo nível (MD de Execução)

> **Branch:** `claude/spider-arte-855a66` (worktree `C:\dev\Sintetica\.claude\worktrees\spider-arte-855a66`, cortada da main em `0a0ccb2`)
> **Responsável:** Claude Code, sessão "Spider: identidade visual" (origem: chat "Método de eficiência: código antes de IA, e o Spider")
> **Data:** 2026-10-30
> **Pedido do Gabriel (palavras dele):** "E EU QUERO ESSE SPIDER BONITO PRA CARALHO como os outros. Usa nosso método de usar GPT, Gemini, Grok, criar elementos de altíssimo nível, animações, tudo com upscaling, no nível de qualidade do resto da plataforma, TUDO FODA!"

## RETOMADA (leia isto primeiro)
- **Estado (2026-10-30 ~22h):** **NO AR e conferido na galáxia de produção** (login do Gabriel já no navegador do app). Estação do Spider (peça GPT + upscaling Gemini Pro + loop Grok) no cinturão dos Especialistas, fios da teia, janela larga da teia com dado real (`GET /v1/painel/spider/teia`, Fly redeployado), hero (imagem, loop, loop de conserto com faíscas) na janela e na ficha do Manual de Bordo, logo animado vetorial, ícone 16–32 px, sons, tokens. Main em `4d668ff` ou depois.
- **O que está no ar é a recomendação** (Especialista, Spider, prata-aço `#aeb9ca`), ainda sem o OK do Gabriel.
- **Falta:** captura em 375 px; ver o conserto ao vivo (varredura `--consertar`); homologar o Spider se o Gabriel aprovar. Memória: `docs/memorias/2026-10-30--claude-code--spider-arte.md`.

## Ler / Touch / Do not touch
- **Ler:** `docs/integracoes/spider.md`, `agentes/spider/identidade/*`, `docs/integracoes/pecas-visuais.md`, `apps/painel/components/pecas/*`, `features/agentes/frota/galaxia.ts` e `GalaxiaDaFrota.tsx`.
- **Touch:** `agentes/spider/identidade/`, `assets-src/spider/`, `apps/painel/public/painel/spider/`, `apps/painel/components/spider/` (novo), `apps/painel/components/pecas/catalogo.ts`, `features/agentes/frota/` (só a estação e a teia do Spider), `apps/painel/lib/sons.ts`, `packages/ui/src/styles/tokens.css`, `services/painel-api/src/rotas/` (rota nova `spider/teia`), `docs/`.
- **Do not touch:** o resto da galáxia (dono: `feat/frota-galaxia`), migrations já aplicadas, DNS, variáveis do Fly existentes.

## Tabela de frentes (abertas ao mesmo tempo quando não dependem uma da outra)
| # | Frente | Gerador / rota | Entrega | Depende de |
|---|---|---|---|---|
| F1 | Logo hero e retrato da aranha mecânica, variações de estado (tecendo, consertando, alerta, dormindo) | **GPT** (ChatGPT Images 2.5, navegador, Worker de ChatGPT) | PNG/WebP em 1254², fundo transparente ou preto para recorte | marca e tokens (já existem) |
| F2 | Estação do Spider para a galáxia e imagem do cartão do Manual de Bordo | **GPT** | peça `estacao-spider` | F1 como referência de estilo |
| F3 | Upscaling de TODA peça gerada | **Gemini Pro** (navegador, Worker de Gemini) | JPG 2048², original em `C:\dev\_painel_assets_originais\spider\gemini-upscale\` | F1, F2 |
| F4 | Loops curtos: tecendo, consertando com faíscas, fio de luz | **Grok Imagine** (navegador, 720p, primeiro = último quadro) | WebM com alfa (`alfa.sh`) | F3 publicada no domínio do painel |
| F5 | Componente de teia, logo animado, tokens, sons | código (SVG/CSS/Web Audio) — Antigravity/Claude Code | `components/spider/`, `sons.ts`, `tokens.css` | só dos tokens |
| F6 | Rota `GET /v1/painel/spider/teia` na painel-api | código (Rust) | rota lendo `painel.spider_teia` | — |
| F7 | Estação na galáxia + fios + sons + ficha no Manual de Bordo | código | `galaxia.ts`, `GalaxiaDaFrota.tsx` | F2, F5, F6 |
| F8 | Publicar e conferir no ar (1440 e 375) com o login do Gabriel | navegador do app | capturas em `docs/diario/execucoes/capturas/spa-spider/` | tudo |

Agentes registrados na frota com o **nome real do chat/tarefa e a logo da ferramenta** (memória "agentes com logo e nome real"): "Spider: logo hero e estados" (ChatGPT), "Spider: upscaling Gemini Pro" (Gemini), "Spider: loops de teia e conserto" (Grok Imagine).

## Tópicos (marcar a cada um concluído)
- [x] T1 Leitura e MD de execução
- [x] T2a F5/F6/F7 em código: tokens, sons (`spiderTece/Conserta/Alerta/Pairar`), `components/spider/` (logo animado vetorial, teia completa, estação, fios), rota `GET /v1/painel/spider/teia` (`cargo check` ok), estação e fios na galáxia, gaveta da teia; testes `tests/unit/spider.test.tsx` e `frota.test.tsx` passam (30). **Não publicado ainda**
- [x] T2b F1/F2 GPT: hero e estação (1254²) em `C:\dev\_painel_assets_originais\spider\gpt-original\`
- [x] T3 F3 upscaling no Gemini Pro (2048², fiel, conferido lado a lado)
- [x] T4 F4 loops no Grok Imagine: hero (tecendo e consertando) e estação, 960×960, alfa por `alfa.sh`
- [x] T5 F7 estação na galáxia, sons, ficha do Manual de Bordo
- [~] T6 F8 no ar: conferido a 1440 (estação, rota, janela); falta 375
- [x] T7 READMEs, memória, merge e push (main)

## Log
- 2026-10-30: MD aberto; dono da galáxia avisado por mensagem (resposta: pode seguir, não está editando `galaxia.ts`, `GalaxiaDaFrota.tsx` nem `catalogo.ts`).
- 2026-10-30: **bloqueio**: `chatgpt.com/images` e `gemini.google.com/app` abrem com "Entrar" no navegador do app e o Chrome do Gabriel não está conectado. Abas prontas: `seed` (ChatGPT), `tab-1` (Gemini), `tab-2` (Grok). Falta o Gabriel entrar nas três (e no painel em produção para a conferência no ar).
- 2026-10-30: código do Spider pronto na branch (ver T2a). `tsc` do painel só acusa erros antigos de `@painel/vega` (junção de `node_modules` da main), nenhum nos arquivos do Spider.
- 2026-10-30 ~21h: login do ChatGPT, Gemini e Grok feito pelo Gabriel; peças geradas, upscaling, fontes publicadas na main, loops do Grok, `infra/deploy.sh` (Fly) e pushes na main; galáxia conferida no ar.
- 2026-10-30 ~22h: gaveta trocada por janela larga (nomes ilegíveis em 340 px); estação maior e à frente do leque.
