# Integração: o Distilla, subagente de front-end do Vega (D3)

> Branch `feat/distilla`, 2026-10-29. Fase 3 do contrato 11 §5 feita: o repositório de front-end (`C:\dev\aprendizado_frontend`, `gabrielsilva-sintetica/aprendizado-frontend`) entrou no painel em `agentes/distilla/` com o histórico (`git subtree`), e dele nasceu o Distilla.

> **Distilla gerenciada (03/11/2026):** a mesma Distilla também roda como agente gerenciado da Claude Platform (Sonnet 5.5 alto, conta do Fernando), com o repositório montado na sessão e a publicação e a conferência pela fila da VPS (`scripts/distilla/`). No chat: seletor "Quem responde"; no time do VEGA gerenciado. Ids, skills e testes: `agentes/camadas-piloto/README.md` § Distilla gerenciada; memória `docs/memorias/distilla-gerenciada.md`. A Distilla de sempre (abaixo) continua.

## 1. Peças
| Peça | Onde |
|---|---|
| Conhecimento e método | `agentes/distilla/` (porta de entrada `DISTILLA.md`; memórias `memorias/APLICACOES.md`) |
| Agente (API do Claude) | `services/agente/src/distilla/` (BASE, índice, laço); ferramentas do Vega em `services/agente/src/tools/distilla.ts` |
| Evento SSE | `subagent` (`tool_use_id`, `agent`, `name`, `phase` = start, round_start, tool, text, round_done, done, error; `mode`, `round`, `total_rounds`, `summary`, `text`, `ok`) |
| Histórico | a painel-api grava no `content` da resposta um bloco `{"type":"execucoes","ferramentas":[...],"subagentes":[...]}` (sem o texto corrido); o histórico mandado ao agente lê só os blocos `text` |
| Chat | `apps/painel/features/chat/components/ExecucoesDoVega.tsx` (máscara do Vega nas execuções) e `SubagenteCard.tsx` (o Distilla com as rodadas) |
| Emblema | `packages/vega/src/distilla/DistillaMarca.tsx` (vetor) e `apps/painel/public/painel/distilla/` (peça do GPT); descritor `assets-src/distilla/distilla-emblema.json` |
| Kits | pacote `@sintetica/distilla-toolkits` (`agentes/distilla/04_recursos/toolkits`), comando `npm run distilla:kit -- listar` |

## 2. Coleções do painel
| Coleção | Quem escreve | O quê |
|---|---|---|
| `distilla-execucoes` | o laço do Distilla | uma linha por invocação (chave `<thread>:<tool_use_id>`): modo, projeto, missão, rodadas completas, custo |
| `distilla-atribuicoes` | o Vega (`atribuir_distilla`) | projetos em que o Distilla entra sozinho (chave = projeto) |
| `memorias-distilla` | o Cobaia (`grok-bot-1`), 2026-10-29 | 76 documentos de execução do site da Sintetica e do Portal de Parceiros da K2CON, texto inteiro |

## 3. Build e deploy
- `npm run base:build` (em `services/agente`) grava `base/BASE.txt`, `base/DISTILLA_BASE.txt` e `base/DISTILLA_CONHECIMENTO.json`. Sem os dois últimos, o Vega sobe igual e `invocar_distilla` avisa.
- Imagem do Fly (`infra/Dockerfile`): copia os MDs de `agentes/distilla` (lista branca em `/.dockerignore`) e leva os dois arquivos do Distilla para a máquina.
- Nenhuma variável nova: usa a mesma `ANTHROPIC_API_KEY` do Vega.

## 4. Falhas conhecidas
- O texto corrido do Distilla só aparece ao vivo; a conversa reaberta mostra as rodadas e o resumo.
- Cada rodada é uma chamada do Opus com a BASE dele em cache (~40 mil tokens): um polimento 5x com buscas fica na casa de centavos de dólar a poucos dólares, conforme o tamanho do contexto que o Vega mandar.
