# A2A da Sintetica — o que vamos construir (leitura obrigatória)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

> Entendimento consolidado em 2026-10-27 a partir dos 6 documentos em `referencia/` e das respostas do Gabriel. **Prioridade declarada: o painel funcionando como estrutura A2A e, o quanto antes, transformado em agente.**

## 1. O conceito de "super otimização"
- **Gastar token uma vez na absorção e no raciocínio; gastar token de IDE só na execução recortada.** O contexto pesado (clientes, regras, métodos) vira conteúdo reutilizável em MDs/repositórios, não memória solta nem explicação repetida a cada agente novo.
- **Orquestrar é barato, processar é caro:** agentes só orquestram; GPU/CPU pesada vai para o Colab; coding isolado vai para worktrees/Cloud Agents; fluxos fixos e previsíveis vão para o Sim Studio (passos fixos = menos token que chat livre).
- **Unidade de troca = Task Packet** (`id, project, assignee, branch, ref_commit, touch/do_not_touch, invariants, acceptance, budget_hint`, corpo dual). **Sem `acceptance` verificável não se despacha.**
- **Critério de sucesso:** outra IA executa um packet sem perguntar o que é Track n Field, Via Permuta, ZomBee ou qual variável o Start do Sim usa.
- **A2A** = um agente/fluxo chama outro de forma estruturada, com contexto mínimo, invariantes claras e aceitação verificável.

## 2. Arquitetura-alvo (do test-run)
| Peça | Papel | Observação |
|---|---|---|
| **Painel A2A (Fly.io, always-on)** | Orquestrador: status de agentes/VMs, chat com Claude/Grok, envio de Task Packets (outbox/MCP/webhook), logs de eficiência (tokens, tempo, sucesso), regras de worktree/branch. Futuro: **Veluna Control MCP** (`list/claim/complete/fail` de packets) | **É o que vamos construir primeiro.** Custo estimado do doc: ~US$ 7–15/mês |
| **Claude Code** (2 contas Max 5x) | Host MCP / IDE que commita; consome packets | |
| **Grok Bot** (xAI Super + Cursor 15x) | Computador persistente compartilhado: browser logado, rotinas, instala CLIs | Um computador por conta, **compartilhado entre bots**: não guardar segredos ali |
| **Cursor Cloud Agents / My Machines** | Worktrees isoladas, scrapes, edição de repo; devolvem commits/PR | Pool semanal compartilhado com o Grok |
| **Sim Studio** | Fluxos pré-treinados (Prompt-Lens, Finder, Veluna) expostos por API/MCP/webhook | Gabriel desenha os fluxos; o agente só transcreve para JSON |
| **Colab (200 CU)** | Processamento pesado via `colab` CLI (**só no WSL/Linux**, não roda no Windows nativo) | CU expiram em 90 dias |
| **Vercel** | Superfície web dos agentes e ativação dos fluxos | |
| **Drive** | Armazém de mídia/datasets não fundamentais; índices em MD nos repos | rclone com `--tpslimit 8-10` |
| **HostGator** | Só hospedagem/domínio de sites de clientes | Fora do núcleo |

Camadas do uso: (1) **interno**, orquestrar o desenvolvimento (foco agora); (2) **futuro com clientes**, Fly executando LLMs dentro de plataformas de clientes, Vercel expondo interfaces.

## 3. Como isso encaixa no que já existe
- **Task Packet / papéis / invariantes:** já formalizados no Standard Process (`11_TASK_PACKET`, `12_PAPEL_DOS_AGENTES`, `14_INVARIANTES`) — base direta do contrato do painel.
- **Regras operacionais dos agentes:** `continuidade/multi_agent_continuity/` (copiado do VELUNA; fica neste repositório daqui para frente).
- **Fluxos do Sim:** Veluna-Plataforma já tem `/admin` (registro de fluxos e chaves) e `/chat` — padrão aproveitável para o painel.
- **Ingestão de eventos com trava humana e SSE:** Zombee-Plataforma — padrão para o log de eventos do painel.
- **Convenções de engenharia (envelope de erro, eventos auditáveis, AGENTS.md):** Máquina de Vendas.
- **Fly.io em produção:** o IOCUS já roda lá (app próprio do cliente). O painel da Sintetica deve ficar em **app/organização separados**, para não misturar infraestrutura de cliente com a da Sintetica.

## 4. Pontos de atenção nos documentos (para decidir antes de construir)
1. **Token na URL do `git clone`:** os docs 01/02 mostram `https://<PAT>@github.com/...`. Isso grava o token em `.git/config` e em logs, o que contradiz a própria regra "sem token em artefato". Usar `GIT_ASKPASS`/credential helper ou `gh auth`.
2. **Mensagem entre agentes hoje é manual** ("entregue o packet no chat do agente alvo"). O ganho do painel está em automatizar isso por outbox/MCP/webhook. O elo mais incerto é **Grok Bot e Cursor** (os docs não descrevem API de entrada estável): validar cedo no test-run.
3. **Valores de planos, cotas e preços** (Colab, Fly, Sim, xAI, Cursor) vêm dos documentos e não foram conferidos por mim; o próprio test-run manda medir tokens, tempo e custo reais.
4. **Regra "sem subagentes":** vale aqui; sempre perguntar antes e presumir não. Isso não se confunde com Cloud Agents/Grok Bot como braços de execução do A2A, que são agentes separados por desenho — convém o Gabriel confirmar essa distinção.
5. **Segurança do painel:** vai ter chaves de Claude/xAI/Sim/Fly e acesso a Git: exige login desde o dia 1, segredos só em `fly secrets`, e nunca no volume ou no Drive.

## 5. Passos do test-run (do doc 06) e estado
1. Subir Machine Fly mínima com painel v0 (status + chat Claude/Grok) — **não iniciado**.
2. Criar 1–2 fluxos Sim (Prompt-Lens simplificado + Finder) e expor via MCP — não iniciado.
3. Configurar rclone no Grok Bot e no WSL — não iniciado.
4. Testar Colab CLI no WSL com job pequeno de mídia — não iniciado (WSL já foi validado em trabalhos anteriores do Prompt-Lens).
5. Rodar um Cloud Agent do Cursor em repo de teste — não iniciado.
6. Conectar tudo no painel e medir tokens/tempo/custo — não iniciado.
7. **Primeiro Task Packet que atravessa ponta a ponta sem a outra IA pedir contexto** — marco de sucesso.

## 6. Decisões que preciso do Gabriel para começar o painel v0
- Stack do painel: Next.js + TypeScript (consistente com os demais) ou Rust/Axum (como no IOCUS e na "stack canônica" do Standard Process)?
- Onde moram os packets e o log: arquivos no Git (rastreável, simples) ou banco (Supabase/SQLite no volume do Fly)?
- Autenticação do painel (e-mail do Google, senha única, GitHub OAuth)?
- Conta Fly: nova, só da Sintetica? E o `flyctl` já está logado nesta máquina?
