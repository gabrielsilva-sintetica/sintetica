# painel/branches/ — prompts por branch

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

> Um prompt = uma frente = uma branch = um agente = um conjunto de pastas. Cole o prompt no chat do agente indicado (ou mande o agente ler o arquivo). Todo prompt começa mandando ler `_REGRAS_COMUNS.md`. Ondas: **A** em paralelo → merge → **B** em paralelo → merge → **C**.

| Arquivo | Branch | Ferramenta | Onda |
|---|---|---|---|
| `00_COMO_DESPACHAR.md` | — | Gabriel | — |
| `_REGRAS_COMUNS.md` | — | todos | — |
| `A1_feat-painel-fundacao.md` | `feat/painel-fundacao` | Claude Code | A |
| `A2_feat-painel-supabase.md` | `feat/painel-supabase` | Claude Code | A (infra viva) |
| `A3_feat-painel-api-rust.md` | `feat/painel-api-rust` | **Antigravity** | A |
| `A4_feat-painel-agente-chat.md` | `feat/painel-agente-chat` | Claude Code | A |
| `A5_feat-painel-ui-base.md` | `feat/painel-ui-base` | **Antigravity** | A |
| `A6_assets-painel-identidade-4k.md` | `assets/painel-identidade-4k` | **Antigravity** | A |
| `A7_feat-grokbot-kit.md` | `feat/grokbot-kit` | **Antigravity** | A |
| `B1_feat-painel-chat-ui.md` | `feat/painel-chat-ui` | **Antigravity** | B |
| `B2_feat-painel-tarefas-ao-vivo.md` | `feat/painel-tarefas-ao-vivo` | **Antigravity** | B |
| `B3_feat-painel-telas-operacao.md` | `feat/painel-telas-operacao` | **Antigravity** | B |
| `B4_feat-colab-runner.md` | `feat/colab-runner` | Claude Code (WSL) | B |
| `B5_feat-cursor-delegacao.md` | `feat/cursor-delegacao` | **Antigravity** | B |
| `B6_feat-painel-drive.md` | `feat/painel-drive` | **Antigravity** | B |
| `B7_feat-painel-polimento-visual.md` | `feat/painel-polimento-visual` | **Antigravity** | B (acabamento visual e responsivo) |
| `B8_feat-painel-vega.md` | `feat/painel-vega` | Claude Code (passada 1, feita em 2026-10-28) | B (o personagem Vega: lógica, estados, brincadeira e voz) |
| `B8-2_feat-painel-vega-alto-nivel.md` | `feat/painel-vega` (mesmo worktree) | **Antigravity** | B (segunda passada: monograma, máscara, abertura, mapa A2A, abas, nível do site) |
| `B8-3_feat-painel-vega-acabamento-final.md` + `B8-3_NAO_MODIFICAR.md` + `B8-3_MELHORAR.md` | `feat/painel-vega` (mesmo worktree) | **Antigravity** | B (terceira passada: o que não desfazer, pendências da verificação, geração de imagem e vídeo para todos os componentes) |
| `B8-4_feat-painel-vega-geracao-maxima.md` + `B8-4_PROMPTS_GEMINI.md` | `feat/painel-vega` (mesmo worktree) | Claude Code (feita em 2026-10-28 pela sessão de planejamento) | B (quarta passada: as três faixas de geração na resolução máxima, os fundos refeitos em 4K, as peças que faltavam e o catálogo `componentes`) |
| `B9_feat-painel-ligacao-real.md` + `B9_PLANO_DE_ACELERACAO.md` (plano curto do Antigravity, por sintoma e arquivo) | `feat/painel-ligacao-real` | **Antigravity** | B (fecho: chat real, BFF com SSE, telas B2/B3 ligadas à API, sem dado falso) |
| `B10_feat-painel-agente-v2.md` | `feat/painel-agente-v2` | Claude Code | B (fecho: o agente enxerga código, Supabase, Drive e o painel) |
| `B11_feat-geracao-multimodelo.md` | `feat/geracao-multimodelo` (+ `docs/geracao-multimodelo` no front-end) | Claude Code | avulsa (GPT e Grok no fluxo de geração, ao lado da Gemini; contrato 11) |
| `B12_feat-painel-frontend-ligado.md` | `feat/painel-frontend-ligado` | Claude Code | avulsa (fase 1: o painel lê o front-end, contrato 11 na BASE, coleções no Supabase) |
| `C1_feat-painel-deploy.md` | `feat/painel-deploy` | Claude Code | C (infra viva) |
| `99_PROMPT_AGENTE_DE_MERGE.md` | a main | Claude Code (agente separado) | fim de cada onda |

Conexões: plano em `../00_PLANO_MESTRE.md`; contratos em `../contratos/`; processo em `../../processo/`.
**Como despachar:** `00_COMO_DESPACHAR.md` (lotes, pré-requisitos e o texto curto para colar em cada agente). O corte é sempre a ponta de `origin/main` (a documentação-base já está lá).
