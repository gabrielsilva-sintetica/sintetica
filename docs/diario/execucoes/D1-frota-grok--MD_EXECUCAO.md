# D1 — Frota do Grok (MD de Execução)

> **Branches:**
> - `feat/frota-grok-banco`: banco, API e contrato 03.
> - `feat/frota-grok-vega`: método, ferramentas e BASE do Vega.
> - `feat/frota-grok-kit`: kit do Grok, os 4 prompts e a CLI.
> - `feat/cursor-cloud`: chave e API do Cursor Cloud.
> - `feat/frota-grok-front`: agentes por projeto e chat focado.
> - `feat/frota-grok-polimento`: polimento final do front, publicação e conferência no ar.
>
> Cada branch sai da anterior. Worktree `C:\dev\Sintetica-wt\clientes-crm`, base `main` em `c7c3c21`.
> **Responsável:** Claude Code (sessão "Clientes e CRM no painel", continuação).
> **Data:** 2026-10-29.

## Pedido do Gabriel (resumo fiel)
1. Teto mensal do Vega do Bruno: US$ 20.
2. Contar tudo o que foi mudado nos commits recentes que mandaram dados de teste ao Grok.
3. Guardar no servidor os códigos de recuperação do 2FA do GitHub da Sintetica.
4. **Frota do Grok.** No Grok existe a seção "Painel de Controle VEGA", com 4 Grok Bots centrais que mandam em tudo:
   - **Grok Machine**: atualiza a máquina todo dia (extensões, MCPs, CLIs, programas, plugins), faz o check-up diário dos logins (GitHub, `gh auth`, Vercel, Supabase, Google, Claude Code, Antigravity…) e reconecta o que caiu, para qualquer bot trocar de conta na hora. Recebe logins novos, downloads e atualizações.
   - **Task Giver**: recebe do Vega tudo o que precisa e cria um Grok Bot de tarefa com Supabase, conexões e contexto, salvo na seção do projeto (as seções são pré-criadas pelo Gabriel; o Grok não cria seção).
   - **VEGA Chat**: o Vega conversa com o fluxo inteiro do computador do Grok (execuções, terminais, outros bots), como agente secundário de busca.
   - **VEGA Retro**: o Vega edita a si mesmo e ao painel por ele (Claude Code, Antigravity…). Avisa todos os bots e usuários que há atualização, avisa quando o deploy virou e faz o painel atualizar a página. Edita também o próprio Grok, o computador dele e a configuração dos agentes de desktop e de navegador.
5. Fluxo: o Vega fala com o VEGA Chat (se precisar de informação), depois com o Grok Machine (se precisar preparar a máquina), depois com o Task Giver (cria o bot da tarefa). Esse bot cria chats e projetos nos agentes que vai usar (navegador, VMs, coders, terminais). O Vega reconhece o id do bot novo, e a conversa do Vega onde tudo começou passa a falar com esse bot.
6. Banco separado por bot (não mais um dado único), agentes de navegador (Grok, Gemini, ChatGPT, Claude web) como computação barata, com nomes lógicos e detalhados.
7. Front: agentes por projeto, nomes reais (Grok, chat do Claude, do Antigravity, sessão do Cursor, VM). Clique em qualquer agente, na constelação ou na visão por projeto, abre um chat do Vega focado nele, com pré-prompt para o bot que o hospeda.
8. Cursor Cloud: descobrir pelo navegador (já logado) como funciona com vários repositórios, criar a chave, salvar no painel e no Vega, e ensinar o Vega a mandar ao Grok Machine o que for preciso.
9. Explicar em até 3 parágrafos como fica a comunicação pelo Supabase.
10. Branches necessárias; resultado final polido numa branch final de front-end.

## Tópicos
| # | Tópico | Branch | Estado |
|---|---|---|---|
| T0 | Teto mensal do Bruno = US$ 20 (produção) | — | feito |
| T1 | Levantamento dos dados de teste mandados ao Grok | — | feito |
| T2 | Códigos de recuperação do GitHub no Vault do Supabase e em `~/.sintetica/` | — | feito |
| T3 | Banco: frota (bots, agentes hospedados, projeto, seção, conversa por agente, avisos de atualização), funções RPC, contrato 03 | `feat/frota-grok-banco` | feito (`b14abcb`, migration no remoto: INFRA-D1-001) |
| T4 | API Rust: frota, mensagem focada, avisos, roteamento por papel do bot | `feat/frota-grok-banco` | feito (`b14abcb`; suíte inteira passa) |
| T5 | Vega: método da frota na BASE, ferramentas novas, contrato 07 | `feat/frota-grok-vega` | feito (`05eb81d`; 125 testes do agente) |
| T6 | Kit do Grok: método denso, 4 prompts, modelo de bot de tarefa, CLI `a2a bot`/`frota`/`responder`/`aviso`, env por bot | `feat/frota-grok-kit` | feito (`fbcc641`; CLI 54 testes, exemplos 28) |
| T7 | Cursor Cloud: API, chave, env, Fly e rotina do Grok Machine | `feat/cursor-cloud` | feito, falta o Gabriel trocar o Privacy Mode (Legacy) para disparar agentes |
| T8 | Front: agentes por projeto, constelação, chat focado, aviso de atualização | `feat/frota-grok-front` | feito (suíte 320/320, build ok) |
| T9 | Polimento final, publicação (push na main e Fly) e conferência no ar | `feat/frota-grok-polimento` | feito (`main` = `70c33e3` + logos na órbita e nos cartões; INFRA-D1-002; conferido no ar) |
| T10 | Registros: MUDANCAS_INFRA, ENV_E_CHAVES, memórias | todas | feito (INFRA-D1-001/002, tabela D1 do ENV_E_CHAVES, `docs/memorias/2026-10-29--claude-code--frota-do-grok.md`) |
| T12 | Estudar o "Codebase" do Cursor (`cursor.com/codebase`, Early Beta, repositórios no **Origin**): espelho dos repositórios do GitHub para clones mais rápidos, cloud agents, automações e revisão de PR; ver se ajuda a frota (dentro da T7) | `feat/cursor-cloud` | pendente (pedido 2026-10-29 ~19h) |
| T13 | Trilha e sons da galáxia (`components/sons/Trilha.tsx`, `lib/trilha.ts`, `lib/ambiente-da-galaxia.ts`, `public/painel/som/`, `scripts/pecas/musica_lyria.py` e `trilha.sh`) | `feat/frota-galaxia` | feito: 6 trilhas do Gemini (Lyria, grátis) revezando, tema da galáxia, controle no cabeçalho, efeitos e ambiente da galáxia por proximidade com dado real (`8bef9af`); no ar e conferido (tema na `/`, "Hangar lo-fi" no `/comando`) |
| T14 | **No fim, depois de tudo (pedido 2026-10-29 ~23h30): Distilla, o subagente de front-end do Vega.** Fase 3 do contrato 11 §5, que **não foi feita** (conferido: nenhuma branch tem o `aprendizado-frontend` dentro; só a fase 1 da B12, leitura pelo GitHub e coleções `componentes` e `conhecimento-frontend`). Passos: (1) `git subtree add` do `gabrielsilva-sintetica/aprendizado-frontend` numa pasta própria, com histórico (o pacote rastreado tem ~1,5 MiB; os 1,9 GB locais são material fora do Git e não entram); (2) Distilla com BASE própria (o conhecimento de front-end) e as ferramentas de despacho de geração; entra no processo de todos os agentes e define o plano de front-end de cada criação; ensina o Antigravity de cada projeto (responsivo, peça em código, dependências, efeitos sonoros, trilhas); (3) regras dele: três faixas ao mesmo tempo (GPT altíssimo nível, Antigravity com Banana e Omni para nível médio e peça em código, Grok Imagine para volume em 1080p), sempre o mini prompt-lens do método de front-end, ordem pensada (em sequência ou concomitante), logos e brandbook no fluxo, download por link compartilhado e script (sem confirmação do Gabriel), Antigravity recebendo prompt assim que puder adiantar e prompt de atualização ao fim, componente sempre aplicado e utilizável, nenhuma trava de segurança nem exclusão de dado sem perguntar. **Decisões do Gabriel (2026-10-29 ~23h45):** (a) o repositório entra numa pasta com o nome dele, como agente (`agentes/distilla/`); (b) o Distilla é um agente próprio na mesma API do Claude liberada para o Vega, invocado pelo Vega quando faz sentido; (c) o que da BASE do Vega servir para ele entender o painel e se conectar certo vai para a BASE dele, mas o normal é o Vega passar o contexto da tarefa, para não inchar os tokens; o Distilla faz a busca inteligente no próprio repositório e absorve o contexto da plataforma, do site ou do app que edita; (d) `toolkits/` vira pacote do monorepo; (e) o Vega atribui o Distilla aos projetos e ele entra sozinho onde fizer sentido. **Escopo novo:** (4) **polimento 5x** ao fim de cada execução (o que o Gabriel fazia à mão, de novo e de novo): gerar componente novo onde fizer sentido, testar responsividade e UX, melhorar, reorganizar componentes; (5) **logo do Distilla**, criada no GPT pelo prompt-lens, dentro da identidade visual da Sintetica, a partir do conceito de destilar até sobrar só o melhor; (6) **chat do Vega melhorado**: a máscara do Vega aparece nas execuções que ele está fazendo, e o Distilla aparece no chat como subagente (com a logo) onde rodar | `feat/distilla` | **em execução à parte, a pedido do Gabriel (2026-10-29 ~23h55: "quero isso já sendo executado")**: ver `D3-distilla--MD_EXECUCAO.md` |
| T11 ✅ | (feito em 2026-10-29 à noite: `docs/ambiente/CHAVES_DE_API_POR_SERVICO.md`, na BASE do Vega; Gemini gratuito configurado; OpenAI criada sem crédito, valor por gravar; nada comprado) **No fim, depois de tudo:** estudar as chaves de API de cada serviço. Claude (API do Vega: cobrança separada, crédito mensal do plano), Cursor/Grok, GPT e Gemini (o Gabriel faz o login). Para cada um: se a chave cobra à parte, se só dá acesso a automações e conexões, e o que o plano já inclui. Explicar ao Gabriel, salvar na BASE do Vega e escrever um documento fácil para ele | — | pendente (pedido 2026-10-29 ~18h45) |

## Decisões
- Um Grok Bot = uma linha em `painel.agents` (`kind = grok_bot`) com slug próprio. Cada bot usa o próprio `A2A_AGENT_SLUG` e só puxa os comandos dele (`pull_commands` já filtra por slug). Assim o dado deixa de ser único.
- O que um bot opera (chat do Claude, sessão do Cursor, VM, Gemini no navegador…) também é uma linha em `agents`, com `parent_agent_id` apontando para o bot que hospeda. O painel manda tudo ao bot pai, com o foco no agente filho.
- A conversa entre o painel e um agente fica em `agent_messages`, com ida e volta, ligada à conversa do Vega (`thread_id`). Fica fora de `chat_messages` para não quebrar o histórico no formato da API do Claude.
- Comando continua `send_message`, com `intent`, `focus`, `reply_to` e `context` opcionais no payload (contrato 03 v1, aditivo). Sem tipo novo de comando.
- Os slugs fixos dos centrais são `grok-machine`, `grok-task-giver`, `grok-vega-chat` e `grok-vega-retro`. O `grok-bot-1` atual vira `legacy` e é o destino reserva enquanto os quatro não se registram.

## Histórico
- 2026-10-29 ~21h: **D1c, galáxia e nomes** (branch `feat/frota-galaxia`).
  - A Galáxia substitui a constelação: sol = Vega, estações de batalha = bots centrais, estações do Vega com naves, planetas = projetos, estações e luas = bots e agentes. As 13 peças foram geradas no GPT pelo navegador e trazidas sem download (lidas da página).
  - Nomes concisos garantidos: banco (gatilho `trg_agents_nome_limpo`, INFRA-D1-003) e tela (`nomeDeExibicao`).
  - Voz do Vega pela sessão D2 (`vega-voz`), já na main.
  - Roteiro do Antigravity revisto (D1b: vídeos com Veo, zoom, cartão flutuante, mapa de sistemas).
- 2026-10-29 ~19h40: T3 a T9 feitos e no ar.
  - Pedidos novos do Gabriel no meio do trabalho, todos aplicados:
    - logo de cada ferramenta e nome real do chat ou da tarefa, também na visão por projeto, na órbita e nos cartões;
    - os agentes antigos foram renomeados sem a ferramenta;
    - branch do Antigravity para os componentes de alto nível: `feat/frota-front-antigravity`, roteiro `D1b-frota-front-antigravity--MD_EXECUCAO.md`.
  - Ida e volta conferida com o `grok-bot-1`.
  - Falta a T11, que depende do login do Gabriel na OpenAI e no Google AI Studio. O rascunho está em `docs/ambiente/CHAVES_DE_API_POR_SERVICO.md`.
  - Falta também o Gabriel trocar o Privacy Mode do Cursor.
- 2026-10-29 ~18h30: T0, T1 e T2 feitos; branch `feat/frota-grok-banco` criada de `c7c3c21`.
