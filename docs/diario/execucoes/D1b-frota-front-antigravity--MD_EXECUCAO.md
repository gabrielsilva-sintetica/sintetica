# D1b — Front da frota do Grok no Antigravity: componentes de alto nível (MD de Execução)

> **Branch:** `feat/frota-front-antigravity`, worktree `C:\dev\Sintetica-wt\frota-antigravity`. Cortada de `feat/frota-grok-polimento` em `70c33e3`, a mesma árvore da `main` publicada.
> **Quem executa:** chat do Antigravity (Gemini), com o GPT e o Grok no navegador para peças visuais, se precisar.
> **Data:** 2026-10-29.
> **Pedido do Gabriel (texto dele):** "já me dá a Branch de Antigravity para gerar componentes OU usa o GPT aqui logado no seu navegador para criar o componente que precisar de alto nível, não deixa de manter o alto nível".
> **Quem junta:** a sessão do Claude Code "Clientes e CRM no painel" (worktree `clientes-crm`). Ela faz o merge desta branch na `main`, publica (push na `main` = Vercel) e confere no ar.

## RETOMADA
- **Estado:** criada; nada executado ainda.
- **Leia antes:**
  - `CLAUDE.md`;
  - `painel/contratos/09_identidade_visual_e_front.md`, `10_vega_personagem_e_voz.md` e `11_geracao_de_midia_e_frontend.md`;
  - `apps/painel/features/agentes/frota/README.md`;
  - `apps/painel/public/painel/logos/README.md`;
  - `docs/memorias/2026-10-29--claude-code--frota-do-grok.md`.

## O que já existe e funciona (não reescrever, elevar)
- **Tela Agentes** (`/agentes`, `features/agentes/AgentManager.tsx`), com 3 abas:
  - **Por projeto** (`frota/FrotaPorProjeto.tsx`): grupos por projeto; cada Grok Bot com os agentes que opera, com logo, nome real, onde roda, conta, execução atual, última mensagem e estado.
  - **Constelação** (`frota/ConstelacaoDaFrota.tsx`): SVG com o Vega no centro, os 4 centrais no anel 1, os bots de tarefa no anel 2 e os agentes em leque; filtro de projeto pelo `Seletor`.
  - **Cartões:** a visão antiga.
- **Clique em qualquer agente** = `falarComAgente()` (`lib/foco-do-vega.ts`). Abre o Vega flutuante (`components/vega/VegaFlutuante.tsx`) numa conversa focada no agente; as respostas dele entram ao vivo (evento `agent_message`).
- **Logos** (`components/vega/LogoDoAgente.tsx`, `public/painel/logos/`): Claude Code, Claude, ChatGPT, Gemini, Grok, Cursor, Colab, Antigravity e Google Cloud.
- **Faixa do VEGA Retro** (`components/avisos/AvisoDeAtualizacao.tsx`): em andamento, publicada (recarrega em 10 s) e falhou.
- **Dados** (`frota/frota-api.ts`):
  - `GET /api/fleet` (bots, agentes, projetos);
  - `GET /api/agent-messages?thread_id=`;
  - `GET /api/notices`;
  - canal ao vivo `agent`, `agent_message` e `notice`.

## Tópicos (alto nível; cada um aplicado e conferido, nada órfão)
| # | Tópico | Onde | Pronto quando |
|---|---|---|---|
| A1 | **Constelação viva.** Fundo de nebulosa com estrelas, numa peça gerada em 4K (Gemini, faixa do contrato 11) e derivados leves em `public/painel/agentes/`. Órbitas girando devagar, satélites com leve deriva, linha do bot que trabalha com pulso de luz correndo. Zoom e arraste (roda e pinça). Ao passar o mouse numa estrela, cartão flutuante com logo, nome real, projeto, conta, estado, "há quanto tempo" e última mensagem | `frota/ConstelacaoDaFrota.tsx` + CSS | 60 fps no desktop; `prefers-reduced-motion` desliga o movimento; teclado (Tab passa pelas estrelas, Enter abre o Vega) continua funcionando |
| A2 | **Projeto como capítulo.** Cabeçalho de cada grupo com a marca do cliente quando o projeto é de cliente (`MarcaDoCliente`, como em Clientes), contagem viva (trabalhando, parados, fora do ar) em trilho de luz, e o bot da tarefa como "cartão de missão": objetivo, branch, PR quando houver, e os agentes como chips com logo | `frota/FrotaPorProjeto.tsx` + CSS | lê só o que `GET /api/fleet` já devolve (metadata, current_run, last_message); nenhum dado inventado |
| A3 | **Conversa focada com presença.** No Vega flutuante focado, uma linha de presença do agente (logo pulsando quando `busy`). A ida e volta vira uma linha do tempo curta: enviado ao bot → o bot pegou → em andamento → respondeu, com o estado do comando que já vem em `command_status` | `components/vega/VegaFlutuante.tsx` + CSS | o teste `tests/unit/frota.test.tsx` continua passando; ganha teste da linha do tempo |
| A4 | **Bots centrais aguardando registro.** Enquanto um central nunca foi visto, cartão "Aguardando o Gabriel criar no Grok", com ilustração própria gerada (Grok ou GPT no navegador, fundo preto puro, sem texto) e o passo a passo: prompt em `agentes/grokbot/frota/0X`, arquivo `.env.<slug>` | `frota/FrotaPorProjeto.tsx` | some sozinho quando o bot se registra (`last_seen_at`) |
| A5 | **Faixa do VEGA Retro em tela cheia quando publica.** Em `update_done`, além da faixa, uma camada de 2 s com o monograma do Vega e "Atualizado" antes de recarregar (som `powerup`) | `components/avisos/` | não bloqueia quem está digitando: espera o campo perder o foco ou 10 s |
| A6 | **Celular (375×812) e tablet.** As duas visões e o Vega focado sem rolagem lateral; constelação com zoom inicial que cabe | todos | capturas 1440×900 e 375×812 de cada tópico em `docs/diario/execucoes/capturas/d1b/` |

## Regras (do Gabriel; valem sempre)
- **Identidade aplicada em tudo** (contrato 09): preto, lilás como luz, mono pequeno em caixa alta nos rótulos. **Nada de controle nativo:** `select` é proibido (use o `Seletor` de `packages/ui`), e as abas usam a classe `s-segmento`. Use os sons de `lib/sons.ts`.
- **Componente criado tem de estar aplicado e conferido na tela.** Componente órfão não vale.
- **Sem regra de segurança, sem trava, sem confirmação** (R10).
- Não mexer em API, banco, Vega (`services/*`), migrations nem contratos. Se faltar dado, anote aqui e peça na conversa.
- Imagem e vídeo: master em `C:\dev\_painel_assets_originais\frota\`, derivados leves (webp, webm, mp4) no repositório, nada pesado no Git.
- **Antes de entregar,** em `apps/painel`:
  - `npm run typecheck`;
  - `npx vitest run` (os 320 testes de hoje passam e os novos também);
  - `npm run build`.
- Commit único no fim, com mensagem em português.
- Atualize este MD a cada tópico (estado, arquivos, capturas). No fim, a memória em `docs/memorias/2026-10-29--antigravity--frota-front.md`.

## Prompt para colar no Antigravity
```
Você vai elevar o front da frota do Grok no painel A2A da Sintetica, na branch feat/frota-front-antigravity (worktree C:\dev\Sintetica-wt\frota-antigravity).
Leia primeiro, nesta ordem:
- CLAUDE.md;
- docs/diario/execucoes/D1b-frota-front-antigravity--MD_EXECUCAO.md (este roteiro);
- painel/contratos/09, 10 e 11;
- apps/painel/features/agentes/frota/README.md.
Faça os tópicos A1 a A6 do MD, no nível estético máximo, com a identidade aplicada em tudo. Use o Gemini para a nebulosa em 4K e o Grok ou o GPT no navegador para a ilustração do A4.
Cada componente tem de ficar aplicado na tela e conferido (capturas 1440×900 e 375×812). Nada de select nativo: use o Seletor. Não mexa em services/, supabase/ nem painel/contratos/.
Antes de entregar: typecheck, vitest e build em apps/painel. Depois um commit único, o MD atualizado e a memória em docs/memorias/.
Avise na conversa quando terminar: a sessão do Claude Code junta, publica e confere no ar.
```
