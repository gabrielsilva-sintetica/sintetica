# Como despachar as branches (lotes, pré-requisitos e texto para colar)

> Divisão definida pelo Gabriel em 2026-10-28: **componentes, APIs e estrutura de integrações no Antigravity** (tokens baratos); **decisão de arquitetura, API do Claude, infra viva, WSL/Colab e merge no Claude Code**; código básico repetível no **Cursor Cloud** depois que a branch B5 existir. Agente em nuvem commita e dá push na própria branch; agente local não commita até o fim (ver `_REGRAS_COMUNS.md`).

## Quem executa cada branch
| Branch | Onde roda | Por quê |
|---|---|---|
| A1 `feat/painel-fundacao` | **Claude Code (daqui)** | decide a estrutura que todos usam |
| A2 `feat/painel-supabase` | **Claude Code (daqui)** | cria recurso externo e infra viva: pergunta e confirma com você |
| A4 `feat/painel-agente-chat` | **Claude Code (daqui)** | API do Claude (cache, camadas, confirmação humana) |
| A3 `feat/painel-api-rust` | **Antigravity** | escrita de API |
| A5 `feat/painel-ui-base` | **Antigravity** | componentes e front |
| A6 `assets/painel-identidade-4k` | **Antigravity** | Nano Banana 4K |
| A7 `feat/grokbot-kit` | **Antigravity** | CLI e estrutura de integração |
| B1 `feat/painel-chat-ui`, B2 `feat/painel-tarefas-ao-vivo`, B3 `feat/painel-telas-operacao` | **Antigravity** | componentes |
| B5 `feat/cursor-delegacao`, B6 `feat/painel-drive` | **Antigravity** | integrações |
| B7 `feat/painel-polimento-visual` | **Antigravity** | componentes e acabamento visual (só acrescenta em `packages/ui`) |
| B8 `feat/painel-vega` (passada 1) | **Claude Code** (feita em 2026-10-28, a pedido do Gabriel) | lógica, estados, reações, voz no agente; aceite B8-1 a B8-10 verde |
| B8-2 `feat/painel-vega` (passada 2, mesmo worktree) | **Antigravity** | componentes de alto nível: monograma, máscara, abertura, mapa A2A, abas |
| B8-3 `feat/painel-vega` (passada 3, mesmo worktree) | **Antigravity** | geração de imagem e vídeo e acabamento final; respeita `B8-3_NAO_MODIFICAR.md` |
| B9 `feat/painel-ligacao-real` | **Antigravity** | ligar chat e telas à API real (BFF com SSE, sem fallback de dado falso) |
| B10 `feat/painel-agente-v2` | **Claude Code (daqui)** | ferramentas novas do agente (repositório vivo, coleções, Drive, conexões) |
| B8-4 `feat/painel-vega` (passada 4, mesmo worktree) | **Claude Code (feita em 2026-10-28)** | navegador do app logado no ChatGPT, no Grok e no Google; refaz em 4K e gera o que faltou da B8-3 |
| B11 `feat/geracao-multimodelo` | **Claude Code (daqui)** | dirige o navegador do app logado no ChatGPT e no Grok; mexe em dois repositórios |
| B12 `feat/painel-frontend-ligado` | **Claude Code (daqui)** | BASE do agente, listas de repositórios (infra viva) e coleções no Supabase |
| B4 `feat/colab-runner` | **Claude Code (daqui, WSL)** | a CLI do Colab só roda no WSL |
| C1 `feat/painel-deploy` | **Claude Code (daqui)** | infra viva (Fly, Vercel, segredos) |
| Merge de cada onda | **Claude Code (agente separado)** | único que edita a main |

## Lotes
| Lote | Quando | Branches | Antes de começar |
|---|---|---|---|
| **1** | agora | A1, A4 (daqui) · A3, A5, A6, A7 (Antigravity, uma janela/workspace por branch) | **Ligar o Docker Desktop** (A3 testa contra um Postgres local) |
| **1b** | já iniciada | A2 (daqui) | Ligar o Docker Desktop; o Supabase já está autorizado (Sintetica, `sintetica-painel`, São Paulo) |
| — | fim do lote 1 | **merge da onda A** (agente separado) | todas as branches A com aceite colado |
| **2** | depois do merge A | B1, B2, B3, B5, B6, B7, B8 (Antigravity) · B4 (daqui) | B6 pede seu login no Google; B5 pede saber qual interface o Cursor tem; B4 pede login do Colab no WSL |
| — | fim do lote 2 | **merge da onda B** | |
| **3** | depois do merge B | C1 (daqui) | Contas e nomes do Fly e da Vercel; senha do painel (você digita) |

## Texto para colar (Antigravity e qualquer agente local)
Troque `<ID>`, `<branch>` e `<arquivo>` pelos da linha da branch.
```
Você é o agente da branch <ID> (<branch>) do painel A2A da Sintetica. Repositório: C:\dev\Sintetica
(GitHub gabrielsilva-sintetica/sintetica, privado); a main já tem a documentação-base.
Leia nesta ordem, e só isto antes de agir: (1) C:\dev\Sintetica\CLAUDE.md,
(2) C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md, (3) C:\dev\Sintetica\painel\branches\<arquivo>.
Crie o worktree conforme as regras comuns, crie o MD de execução no ato 1 e execute já, sem pedir
aprovação do plano. Sem subagentes. Avise na hora qualquer bloqueio. Ao terminar, a primeira linha
da resposta é o estado do Git.
```
| ID | `<branch>` | `<arquivo>` |
|---|---|---|
| A3 | `feat/painel-api-rust` | `A3_feat-painel-api-rust.md` |
| A5 | `feat/painel-ui-base` | `A5_feat-painel-ui-base.md` |
| A6 | `assets/painel-identidade-4k` | `A6_assets-painel-identidade-4k.md` |
| A7 | `feat/grokbot-kit` | `A7_feat-grokbot-kit.md` |
| B1 | `feat/painel-chat-ui` | `B1_feat-painel-chat-ui.md` |
| B2 | `feat/painel-tarefas-ao-vivo` | `B2_feat-painel-tarefas-ao-vivo.md` |
| B3 | `feat/painel-telas-operacao` | `B3_feat-painel-telas-operacao.md` |
| B5 | `feat/cursor-delegacao` | `B5_feat-cursor-delegacao.md` |
| B6 | `feat/painel-drive` | `B6_feat-painel-drive.md` |
| B7 | `feat/painel-polimento-visual` | `B7_feat-painel-polimento-visual.md` |
| B8 | `feat/painel-vega` | `B8_feat-painel-vega.md` (passada 1, feita) |
| B8-2 | `feat/painel-vega` (abra `C:\dev\Sintetica-wt\painel-vega`; não corte worktree novo) | `B8-2_feat-painel-vega-alto-nivel.md` |
| B8-3 | `feat/painel-vega` (o mesmo worktree) | `B8-3_feat-painel-vega-acabamento-final.md` (lê `B8-3_NAO_MODIFICAR.md` e `B8-3_MELHORAR.md`) |
| B9 | `feat/painel-ligacao-real` | `B9_feat-painel-ligacao-real.md` (só depois do merge da onda B) |
| B8-4 | `feat/painel-vega` (o mesmo worktree) | `B8-4_feat-painel-vega-geracao-maxima.md` (deixe o ChatGPT, o Grok e o Google logados no navegador do app antes) |
| B11 | `feat/geracao-multimodelo` (e `docs/geracao-multimodelo` no `C:\dev\aprendizado_frontend`) | `B11_feat-geracao-multimodelo.md` (deixe o ChatGPT e o Grok logados no navegador do app antes) |
| B12 | `feat/painel-frontend-ligado` | `B12_feat-painel-frontend-ligado.md` |
No Antigravity, abra a pasta do worktree (`C:\dev\Sintetica-wt\<slug>`) como workspace depois que o agente a criar; um workspace por branch.

## Agente em nuvem (Cursor Cloud, VM do Colab)
Cursor Cloud lê do GitHub: a documentação-base já está na `main`. Ele commita e dá push na própria branch de trabalho; nunca na `main`. O Cursor só recebe trabalho de código básico por **packet** (`painel/contratos/04`), com `touch`, `do_not_touch` e `acceptance` — o painel (ou eu) monta o packet; não cole prompts de branch inteiros nele.

## Merge (fim de cada onda)
`99_PROMPT_AGENTE_DE_MERGE.md` em um agente separado, quando **todas** as branches da onda tiverem o aceite colado no MD de execução.
