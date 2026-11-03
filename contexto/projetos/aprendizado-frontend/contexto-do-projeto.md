# contexto-do-projeto.md — Distilla / aprendizado-frontend

```
Projeto:        aprendizado-frontend (Distilla)
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/aprendizado-frontend.md, docs/integracoes/distilla.md, docs/memorias/distilla-gerenciada.md, docs/memorias/2026-10-30--claude-code--distilla.md
```

## 1. O que é o projeto
A **Distilla**: subagente de front-end do Vega. Peças: conhecimento e método em `agentes/distilla/`; agente por API em `services/agente/src/distilla/` (BASE, índice, laço) com ferramentas do Vega em `tools/distilla.ts`; kits `@sintetica/distilla-toolkits` (`npm run distilla:kit -- listar`); e, desde 03/11, a **Distilla gerenciada** na Claude Platform (Sonnet 5.5, esforço alto, repositório montado, publicação e conferência pela fila da VPS em `scripts/distilla/`).

## 2. O que resolve
Dá aos agentes e à equipe um especialista que já sabe como construir landings e telas de alto nível com evidência e que entrega publicado e conferido (375, 768 e 1440), em vez de cada sessão descobrir de novo.

## 3. Como fazemos
- Metodologia: stack → estrutura → tokens → animação → responsividade → performance → a11y/SEO → receita, sempre com evidência.
- Chamada: `invocar_distilla` no Vega, "Quem responde" no chat do painel, ou pedido à VPS (`pedir_a_vps` agente `distilla`, tipo `front`, que roda o Antigravity na worktree própria).
- Geração de peças: faixas do contrato 11 (GPT altíssimo nível, Antigravity médio e código, Grok volume) e upscaling no Gemini; PromptLens sempre.
- Coleções do painel: `distilla-execucoes`, `distilla-atribuicoes`, `memorias-distilla` (76 documentos de execução do site e do portal K2CON).

## 4. Em que ponto está
- **Data da foto:** 2026-11-03.
- **Feito:** Distilla no painel desde 29/10 (branch `feat/distilla`); Distilla gerenciada com skills `indice-da-distilla`, `distilla-front`, `metodo-dos-workers`, `metodo-do-gabriel`, `contrato-camada-1` e memória fixa; no time do VEGA gerenciado (v8: Edwin + Distilla).
- **Em andamento:** nada além de pedidos de front das frentes (galáxia, comercial, IOCUS).
- **Próximo ato:** **a confirmar** com o Gabriel.
- **Bloqueios:** o texto corrido da Distilla só aparece ao vivo; a conversa reaberta mostra rodadas e resumo.

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-10-29 | O repositório de front-end entra no painel e dele nasce a Distilla | Gabriel | fase 3 do contrato 11 | `docs/integracoes/distilla.md` |
| 2026-11-01 | Distilla em Sonnet 5.5 médio (depois alto na versão gerenciada) | Gabriel | `processo/09` §D | `docs/memorias/distilla-gerenciada.md` |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| Entrar na base | `agentes/distilla/DISTILLA.md` | Distilla |
| Receita de landing nova e índice | `agentes/distilla/topicos/28-receita-nova-landing-page.md` e `30-mapa-de-evidencias-e-indice.md` | Distilla |
| Modelos de prompt de imagem | `agentes/distilla/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md` | Workers de imagem |
| Memória de aplicações | `agentes/distilla/memorias/APLICACOES.md` | Distilla |
| Publicar e conferir | `scripts/distilla/conferir-e-publicar.sh`, `conferir-tela.mjs` | VPS (comando do Atlas) |

## 7. Armadilhas
- Safari, Firefox e iOS nunca testados; Lighthouse e Web Vitals não medidos.
- Cada rodada da Distilla por API usa uma BASE de ~40 mil tokens em cache: o contexto que o Vega manda pesa no custo.

## 8. A confirmar
- [ ] Próxima frente de front-end — Gabriel.
