# Plano mestre do painel A2A

> **NUNCA CRIE REGRAS QUE O GABRIEL NÃO FALOU PARA CRIAR, NUNCA NUNCA NUNCA** (R13).

> Escrito em 2026-10-28 a partir da descrição do Gabriel (mensagem desse dia) e dos MDs do repositório. Não é commitado antes de executar; vira log depois do merge. O que o Gabriel disse vale mais que este texto; o que é **decisão minha** está marcado.

## 1. O que o painel é
Um **centro de comando sempre ligado** onde o Gabriel conversa em linguagem natural com um agente (API do Claude desta conta) que escolhe o caminho mais inteligente e o modelo certo, monta o plano com os rituais de eficiência, despacha o trabalho para a estrutura (Grok Bot, Cursor, Colab, Claude Code, Antigravity, GPT) e **mantém o painel vivo**: projetos, conceitos, demandas e tarefas organizados a partir do que os agentes estão fazendo.

## 2. Fluxo de dados (o que o Gabriel definiu)
```
                      Gabriel (chat, linguagem natural)
                                  │
                    Interface Next.js (Vercel) ──BFF──┐
                                                       ▼
   ┌──────────────── Fly (sempre ligado) ───────────────────────────────┐
   │  services/agente (TS, API do Claude)  ◄──ferramentas──►  painel-api (Rust)  │
   │  camadas: scout Haiku · worker Sonnet · manager Opus     regras, fila, auditoria │
   └──────────────────────────────────────┬─────────────────────────────┘
                                          │ SQL
                              Supabase (Postgres + Vault) ── banco principal
                                          ▲
      eventos a cada 5 min / continuidade │ comandos (RPC direto, polling 5–10 s)
                                          │
   ┌───────────── Grok Bot (computador compartilhado) ─────────────┐
   │ vê os terminais; roda Claude Code, Antigravity, GPT, Cursor    │
   │ audita · registra · troca de conta no limite · salva MDs       │
   └──────┬─────────────────────────┬──────────────────────┬────────┘
          ▼                         ▼                      ▼
   Claude Code / Antigravity    Cursor Cloud Agents      Colab (VM)
   (planejar, difícil, front)   (código básico)          (peso, GPU)
          └─────── tudo vai para o GitHub (MDs, logs) e o peso para o Drive ───────┘
```
Drive: só arquivo grande quando houver necessidade (ID e link; índices em MD no Git). Supabase: o centro de tudo — chaves (no Vault), rotas, conexões, tarefas, eventos, continuidade; os agentes escrevem e leem direto nele.

## 3. Decisões de arquitetura (D) — o que mudou ou foi escolhido por mim
| # | Decisão | Por quê | Estado |
|---|---|---|---|
| D1 | **Monorepo** neste repositório (`apps/`, `services/`, `crates/`, `packages/`, `agentes/`, `supabase/`, `infra/`, `docs/`) | molde do K2CON; uma frente = pastas disjuntas | seguindo o que você aprovou |
| D2 | **JSON Schema** é a fonte dos formatos que agentes externos usam (evento, comando, packet, continuidade); **OpenAPI** (gerado do Rust) para a interface | o Grok, o Colab e o Cursor não falam Rust | **minha** |
| D3 | **O laço do agente roda no Fly** (`services/agente`, TypeScript com o SDK oficial), não em função da Vercel; **um app Fly só** com os dois processos (API e agente), de preferência na mesma máquina | a Vercel hospeda só a interface; o Fly é o "maquinário sempre ligado"; um servidor só custa menos | **decidido**: o agente é o Claude, pela API da conta (camadas Haiku/Sonnet/Opus); aqui só se definiu onde o código dele roda |
| D4 | **O Grok envia e lê direto no Supabase** com a chave de serviço, por funções (RPC) que só permitem o necessário; a API do painel não fica no caminho | decisão do Gabriel (2026-10-28): fácil, barato, tudo num lugar só. Risco registrado: chave de serviço em computador compartilhado, mitigada porque o papel só executa as funções | **decidido pelo Gabriel** |
| D5 | **BFF**: o navegador só fala com o domínio da Vercel | cookie seguro, sem CORS, URL do Fly escondida | **minha** |
| D6 | **Login e senha únicos** (argon2id, sessão por cookie) | você decidiu: sem Google, sem e-mail | seguindo você |
| D7 | Segredos de integração no **Vault do Supabase**; os da infra em `fly secrets` e env sensível da Vercel | você quer chaves no Supabase; assim ficam cifradas | seguindo você, com Vault |
| D8 | Tempo real por **SSE** da API alimentado por `LISTEN/NOTIFY` do Postgres; comandos por **polling** de 5 a 10 s via função | os agentes escrevem direto no banco; sem app extra no Grok | **minha** |
| D9 | **Merge por onda**, não por branch | as branches B dependem das A prontas; você disse "merge só no final de tarefas": uma onda é uma tarefa | **decidido pelo Gabriel** ("organize as branches como sugeriu", 2026-10-28) |
| D10 | Identificadores e JSON em inglês; interface e docs em PT-BR | tipos gerados e ferramentas externas; leitura humana em português | **minha** |
| D11 | Nome padrão de ADR/MD: sem códigos internos de regra (por extenso) | você pediu isso | seguindo você |
| D12 | **O agente do painel se chama Vega**: monograma da marca em luz branca como rosto (revisão de 2026-10-28; a estrela ficou secundária), garra e máscara como brincadeira interna com o Vega do Street Fighter, só desenhadas no traço da marca. Personagem, voz e brincadeira no contrato 10, que entra na BASE do agente; construção na B8 | metáfora da estrela-guia e as três lâminas parecidas com as três barras da marca; uso interno, sem registro | **decidido pelo Gabriel** (2026-10-28); o ADR sai no merge da onda B |
| D13 | **Geração em três faixas** (contrato 11 §1): Gemini (Nano Banana Pro, Omni ou Veo) para 4K e animação complexa; GPT (GPT Image 2.5) para peça elaborada e artística; Grok (Grok Imagine, imagem e vídeo) para peça simples em volume. Navegador e Antigravity primeiro, **resolução máxima sempre** em cada gerador, conferida no arquivo (revisão de 2026-10-28). Gera-se muito componente e ele vira código onde fizer sentido | cada modelo no que faz melhor; volume barato no Grok; o GPT tem hoje o modelo de imagem mais avançado | **decidido pelo Gabriel** (2026-10-28); construção na B11; o ADR sai no merge dela |
| D14 | **O repositório de front-end fica ligado ao painel** e é absorvido depois (contrato 11 §5): fase 1 ligado (leitura pelo GitHub, contrato 11 na BASE, coleções `componentes` e `conhecimento-frontend`); fase 2 alimentado a cada rodada de treinamento; fase 3 absorvido no monorepo, com o subagente de front-end do Vega (nome depois) | o front-end ainda treina mais uma rodada, mas o Vega já precisa dele para fazer software de alto nível | **decidido pelo Gabriel** (2026-10-28); fase 1 na B12; o ADR sai no merge dela |

## 4. Estrutura do repositório (alvo)
```
apps/painel/            Next.js 16 (interface)                      A5 · B1 · B2 · B3 · A6(public/painel)
packages/ui/            sistema de design da Sintetica               A5
packages/contracts/     schemas + tipos + validadores                A1
services/painel-api/    Rust (axum): regras, fila, SSE, auditoria    A3
services/agente/        TypeScript: laço do chat com a API do Claude A4
crates/a2a-core/        domínio puro (estados, validação)            A3
crates/conector-drive/  Google Drive                                 B6
supabase/               migrations, seed, testes                     A2
agentes/grokbot/        CLI a2a, LEIA_PRIMEIRO, rotinas              A7
agentes/colab/          runner e receitas da VM                      B4
agentes/cursor/         delegação                                    B5
infra/                  Fly, Vercel, scripts de deploy               C1
docs/                   ambiente · arquitetura (ADRs) · diario · integracoes     A1 (+ cada branch no próprio arquivo)
painel/                 ESTE plano, contratos e prompts (log depois)
```
Já existem: `a2a/`, `contexto/`, `processo/`, `continuidade/`.

## 5. Ondas e branches
| Onda | ID | Branch | Ferramenta | Pastas (touch) | Depende de |
|---|---|---|---|---|---|
| **A** (paralela) | A1 | `feat/painel-fundacao` | Claude Code | raiz, `packages/contracts`, `docs/{ambiente,arquitetura}` | — |
| | A2 | `feat/painel-supabase` | Claude Code | `supabase/` (**infra viva**) | confirmação do Supabase |
| | A3 | `feat/painel-api-rust` | **Antigravity** | `services/painel-api`, `crates/a2a-core` | contratos |
| | A4 | `feat/painel-agente-chat` | Claude Code | `services/agente` | contratos |
| | A5 | `feat/painel-ui-base` | **Antigravity** | `packages/ui`, casca de `apps/painel` | contratos, A6 (placeholders) |
| | A6 | `assets/painel-identidade-4k` | **Antigravity** | `apps/painel/public/painel`, `assets-src/painel` | contrato 09 |
| | A7 | `feat/grokbot-kit` | **Antigravity** | `agentes/grokbot` | contratos |
| **B** (paralela, depois do merge da A) | B1 | `feat/painel-chat-ui` | **Antigravity** | rota e features do chat | A5, A4 |
| | B2 | `feat/painel-tarefas-ao-vivo` | **Antigravity** | projetos, tarefas, agentes, execuções | A5, A3 |
| | B3 | `feat/painel-telas-operacao` | **Antigravity** | colab, continuidade, conexões, custos | A5, A3 |
| | B4 | `feat/colab-runner` | Claude Code (WSL) | `agentes/colab` | A7 |
| | B5 | `feat/cursor-delegacao` | **Antigravity** | `agentes/cursor` | A7 |
| | B6 | `feat/painel-drive` | **Antigravity** | `crates/conector-drive` | autorização Google |
| | B7 | `feat/painel-polimento-visual` | **Antigravity** | `packages/ui` (só acréscimos), shell, login, ativos aplicados | A5, A6 |
| | B8 | `feat/painel-vega` | Claude Code (passada 1) → **Antigravity** (B8-2) → verificação do Claude Code → **Antigravity** (B8-3, geração e acabamento final) | `packages/vega`, página Vega, contrato 10 na BASE do agente | A4, A5, contrato 10 |
| **Avulsas** (depois do merge da B, em paralelo) | B11 | `feat/geracao-multimodelo` (+ `docs/geracao-multimodelo` no front-end) | Claude Code (navegador logado no ChatGPT e no Grok) | `agentes/geracao`, `docs/integracoes/geracao-de-midia.md`; no front-end, `toolkits/geracao-de-imagens` e os rituais | contrato 11 |
| | B12 | `feat/painel-frontend-ligado` | Claude Code | linha do contrato 11 na BASE, listas de repositórios, `agentes/frontend`, coleções no Supabase | contrato 11, B10 |
| **C** | C1 | `feat/painel-deploy` | Claude Code | `infra/` (**infra viva**) | A e B mergeadas |
| Merge | 99 | agente de merge (um por onda) | Claude Code | a main | todas da onda |
**Divisão (decisão do Gabriel, 2026-10-28):** componentes, APIs e estrutura de integrações vão para o **Antigravity** (tokens baratos); decisão de arquitetura, API do Claude, infra viva (Supabase, Fly, Vercel), WSL/Colab e merge ficam no **Claude Code**; código básico repetível vai para o **Cursor Cloud** depois que B5 existir. Agente em nuvem commita e dá push na própria branch de trabalho; agente local não commita até o fim.
Prompts: `painel/branches/<ID>_*.md`. Regras comuns: `painel/branches/_REGRAS_COMUNS.md`.

**Por que A é paralela:** os contratos já fixam banco, formatos e rotas; cada branch testa contra servidor falso ou Postgres local, então não precisa esperar a outra. **Por que B espera:** as telas precisam do `packages/ui` e do formato real do SSE; os kits de Colab e Cursor usam o CLI `a2a`.

## 6. Pastas disjuntas (conferência)
Nenhuma pasta aparece em duas branches. Os pontos de **encontro** (arquivos que várias tocam) são só: `docs/ambiente/ENV_E_CHAVES.md` e `MUDANCAS_INFRA.md` (A1 cria; A2 e C1 acrescentam linhas — o merge soma), `docs/integracoes/<nome>.md` (um arquivo por branch) e `docs/diario/execucoes/` (um MD por branch). A B8 acrescenta só a linha da dependência `@painel/vega` em `apps/painel/package.json` e só a linha do contrato 10 em `services/agente/src/base-build.ts`; depois do merge B, uma passada curta liga o Vega nas telas seguindo `docs/integracoes/painel-vega.md`. Navegação do front: A5 declara todas as rotas; as telas B só preenchem as pastas delas.

## 7. Costuras (o agente de merge confere)
Workspaces da raiz · schemas canônicos × pacote × API × CLI · API × banco · agente × rotas internas · BFF × API · CLI `a2a` × ingestão · ativos × telas · crate do Drive × rota. Lista com verificação em `99_PROMPT_AGENTE_DE_MERGE.md`.

## 8. Marco de sucesso
**O primeiro Task Packet que atravessa ponta a ponta sem a outra IA pedir contexto**: você pede no chat → o agente propõe caminho e plano → você confirma → o painel cria o comando → o Grok recebe em até ~10 s, roda no Claude Code/Cursor → batimentos de 5 min aparecem no painel → o aceite é verificado → o painel mostra "concluído" com a evidência. Teste: C1-3, C1-4, C1-5 e A7-7.

## 9. Pendências do Gabriel (resumo; cada prompt traz as suas)
1. ~~Documentação-base no GitHub~~ (feito em 2026-10-28). ~~Supabase: organização, nome, região, custo~~ (autorizado em 2026-10-28).
2. Fly e Vercel (C1): contas, nomes e custos; **domínio próprio e DNS só com seu OK**.
3. Roxo oficial: `#a855f7` ou `#B1AAE4`.
4. Google (B6): login e consentimento do Drive; pasta do painel.
5. Grok (A7): rótulos das contas e ordem de rodízio; o que já está instalado no computador dele; colocar `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` lá.
6. Cursor (B5): qual interface a conta tem; repositório de teste.
7. Colab (B4): login no WSL; credencial do GitHub para a VM.
8. Trocar a `painel-dev` (colada no chat) até 2026-11-20.
9. Geração (B11): login no ChatGPT e no Grok no navegador do app do Claude; se quiser as rotas de API, a conta e o projeto da OpenAI e da xAI (as chaves ficam só no ambiente).
10. Front-end ligado (B12): dar ao token de leitura do GitHub (`GITHUB_READ_TOKEN`) acesso ao `aprendizado-frontend`; OK para criar as coleções `componentes` e `conhecimento-frontend`.

## 10. Fora do escopo agora (próximo passo, depois de testar)
Fase 3 da ligação com o front-end (absorção no monorepo e o subagente de front-end do Vega, contrato 11 §5) · CRM da Sintetica · agente conversacional de WhatsApp para atualizar clientes · fluxos no Sim Studio · agentes complexos (Veluna) enviando e recebendo dados. O painel nasce com `connections` e `commands` genéricos para recebê-los.

## 11. Riscos
- **Elo mais incerto: o Grok observar terminais e operar o Cursor** (não há API estável descrita). Mitigação: o contrato é o mesmo, o CLI `a2a` é simples, e B5 valida a interface real antes de prometer.
- Cota semanal do Cursor compartilhada com o Grok: registrar consumo (B5).
- Custo do chat no Opus: teto por conversa, cache medido, camadas baixas para leitura.
- Computador compartilhado do Grok: só token de ingestão; nada de chave de serviço.
- O Antigravity depende de cota e de revisão humana de estética: gerar baixa resolução antes do 4K (A6-T1).
