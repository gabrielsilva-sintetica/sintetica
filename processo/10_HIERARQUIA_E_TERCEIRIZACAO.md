# Hierarquia da frota e terceirização do trabalho: quem faz o quê, onde, quando e por quê (02/11/2026)

> **Este MD não cria regra.** Tudo vem de regras e frases do Gabriel já registradas em `05_METODO_DE_EFICIENCIA.md` (L6, L7, L8 e multiplicidade), `docs/integracoes/manual-de-bordo.md` (a ficha viva está em `painel.manual_de_bordo`) e `agentes/grokbot/frota/00_METODO_DA_FROTA.md`. Pedido do Gabriel, 02/11: a terceirização na hierarquia tem de estar **muito bem explicada** no método. Método geral: `09_METODO_COMPLETO_DE_EFICIENCIA.md`; aviso curto: `docs/integracoes/aviso-do-metodo.txt`.

## 1. A regra que manda em tudo (L6, Gabriel, 30/10)
*"Tem que terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre."*
- **Por quê:** a conversa do Vega custa US$ 2 a 3 e cada token que entra nele é o mais caro do painel. O trabalho que não é decidir nem conversar vai para a frota, que usa cota de assinatura, níveis gratuitos e chats de navegador.
- **O que vai para a frota:** redigir, montar, pesquisar, resumir, transcrever, gerar peça, código simples, leitura pesada de repositório e banco.
- **O que fica no Vega:** decidir, conversar com o Gabriel e o Bruno, despachar e acompanhar.
- **Como desenhar um fluxo novo:** pedido à frota + entrega por `a2a` ou RPC + passo por código no painel (que retoma sozinho). Modelo de referência: o Edwin (`docs/integracoes/edwin.md`) e a proposta do CRM (`docs/comercial/propostas-e-contratos.md`).
- **Segmentar ao máximo:** uma frente = uma branch = um agente = um conjunto de pastas. Todo trabalho se divide no máximo de pedaços independentes, em paralelo; duas frentes nunca tocam a mesma pasta e o merge final é de um agente separado.

## 2. As camadas (hierarquia: Sol → Diretores → Gerentes, Indústrias e Workers; Especialistas fora)
| Camada | Quem | Para que serve | Onde roda | Quando usar | Por quê |
|---|---|---|---|---|---|
| **Sol** | Vega (API do Claude, Haiku 5.5 médio) | decide, conversa, despacha, acompanha | Fly (painel) | sempre que o Gabriel ou o Bruno falam; para delegar | é o único que fala com as pessoas; não deve fazer o trabalho pesado |
| **Diretores** | Grok Bots: 4 centrais (Grok Machine, Task Giver, VEGA Chat, VEGA Retro), bots de tarefa, Cobaia | orquestram: criam e operam os outros, 24 h, rotina de 5 min pelo Supabase; não codam pesado | máquina do Grok (sede) | todo pedido de trabalho que o Vega não resolve por código; o Task Giver cria um bot de tarefa por pedido | transformam um pedido em frentes, abrem os agentes certos e respondem na conversa de origem |
| **Gerentes** | Claude Code, Antigravity, GPT de desktop (Codex), Cursor CLI | tocam código com contexto e repositório, numa worktree e numa branch | máquinas da frota (VPS, máquina do Grok) | arquitetura, API, banco, migrations (Claude Code); interface (Antigravity); transformar arquivos e scripts pequenos (Codex); leitura e plano de repositório (Cursor CLI) | cota da assinatura, várias sessões por conta, sem custo de API por token |
| **Indústrias (VMs)** | Cursor Cloud, Colab, máquina do Grok | executam um trabalho inteiro e somem | VMs na nuvem | trabalho longo de código, GPU, processamento pesado | não ocupam a CPU e a memória da sede |
| **Workers** | chats de navegador: DeepSeek, Gemini, ChatGPT, Grok, Claude, Origin (candidatos Kimi, Qwen, GLM, Doubao) | tarefas curtas e baratas em paralelo | navegadores logados | texto, pesquisa, resumo, JSON, código simples, imagem e vídeo, revisão | cota própria e gratuita; o DeepSeek é gratuito e sem limite |
| **Especialistas** (fora da hierarquia) | Distilla, Veluna, Zombee, Prompt-Lens | função fixa e treinada (front de alto nível, vendas, prompts) | chamados direto pelo Vega | quando o trabalho é exatamente a função deles | treinados para isso; o Vega os chama direto, sem Diretor |
Fichas por ferramenta (como chamar, conta, custo, limites): `painel.manual_de_bordo`, `a2a manual`, ferramenta `ver_manual_de_bordo`.

## 3. Para onde mandar cada coisa (ordem de decisão; Manual de Bordo §2)
0. **Antes de IA:** consulta ao banco, script ou programa salvo (`05` §1). IA só para o que o código não resolve.
1. **Texto, pesquisa, raciocínio, resumo, tradução, código simples:** DeepSeek primeiro. Documento comercial (proposta, minuta): pedido ao Task Giver, Worker DeepSeek redige o JSON e entrega com `a2a proposta entregar`; nunca conversa do Vega.
2. **Imagem e vídeo:** ChatGPT no navegador para peça elaborada de altíssimo nível; Gemini para 4K, animação complexa e o upscaling de toda peça; Grok para volume; Codex só transforma imagem.
3. **Tarefa pontual de repositório (busca, leitura de contexto, limpeza, merge, revisão):** Cloud Cursor pela CLI (o ideal para agentes do painel) ou Origin no navegador (L8); contas `cursor-2` primeiro, `cursor-1` reserva.
4. **Código numa branch própria:** Indústria Cursor Cloud (várias em paralelo) ou Gerente.
5. **Arquitetura, API, banco, migrations:** Claude Code. **Interface:** Antigravity; front de alto nível: Distilla.
6. **GPU e processamento pesado:** Colab (Kaggle de reserva).
7. **Mudar o Vega, o painel ou os bots:** VEGA Retro.

## 4. O fluxo de uma tarefa (ordem fixa; `00_METODO_DA_FROTA.md` §3)
Gabriel → Vega → (falta informação) `ask` ao VEGA Chat; (falta preparo) `machine_job` ao Grok Machine; (trabalho) `create_bot` ao Task Giver → bot da tarefa, que se registra na conversa do Vega, abre os agentes (Claude Code, Cursor Cloud, Workers de navegador), registra cada um, manda progresso a cada 5 min e responde na conversa. Pedido simples a um agente que já existe vai direto a ele. Para repositório, o leitor entrega o exato e o agente repassa só o necessário (`08`).

## 5. Multiplicidade (como render mais)
Toda conta de IA aceita muitos chats ao mesmo tempo (Claude Max, Antigravity, Codex, Cursor e todos os Workers): agente novo = chat novo na mesma conta; conta "em uso" nunca é bloqueio. Conflito só no mesmo chat, pasta ou branch; a saída é chat novo e worktree própria. Divida o trabalho entre os Workers gratuitos antes de gastar a cota dos Gerentes ou dos planos pagos. Antes de prometer prazo: `a2a metricas --dias 14`. O Despachante (`painel.despachar_sugestao`) sugere ferramenta e frentes; `painel.lotacao` mostra o quadro.

## 6. O que sempre vale em qualquer camada
Nenhuma compra de crédito, plano ou faturamento. Acessos no cofre `painel.acessos` (ler antes de pedir login). Nome e descrição de cada agente batem com o trabalho (R12). Nenhum agente abre o Vega com modelo para trabalho de rotina: vai à fila da VPS. Nunca criar regra que o Gabriel não falou (R13); nunca afirmar sem testar.

## 7. A VPS: a máquina onde o trabalho pesado roda (Gabriel, 02/11: "incluir tudo que trabalhamos, desde então, na VPS")
> Fonte do que está descrito: `docs/integracoes/custo-da-api-e-vps.md`, `vps-catalogo-de-softwares.md` (sugestões, com o que já foi feito), `spider.md`, `oficina-gpt.md`, `maquina-viva.md`, `services/executor-vps/`, `docs/ambiente/INFRAESTRUTURA.md`. Os trechos marcados "(observado em 01/11 e 02/11)" foram conferidos na própria VPS nesta rodada.

**Por que a VPS:** é onde o código antes de IA e a assinatura trabalham sem custo de token por chamada (a API cobra por token; o Claude Code da VPS roda na assinatura). Regra do Gabriel: build e trabalho pesado na VPS e nas VMs de GPU do Colab; o PC só edita, usa Git e confere tela. **Compilar e testar só na VPS.**

**A máquina:** `sintetica@187.41.108.43` (KVM 8: 8 vCPU, 31 GB, sem GPU, Ubuntu 24.04, 24 h). Chave SSH `~/.ssh/sintetica_vps`.

**O que roda nela** (nomes dos serviços e pastas; valores de env ficam nos arquivos `~/.sintetica/*.env`, nunca no Git):
| O quê | Para que serve | Onde |
|---|---|---|
| `painel-api` e agente | API e agente do painel (a Vercel aponta para a VPS desde 30/10; o Fly também tem o agente do Vega) | porta 8080 local (observado) |
| `executor-vps.service` (usuário `sintetica`, `systemctl --user`) | reivindica pedidos da fila `painel.vps_pedidos` e roda Claude Code (`claude -p`), Cursor CLI (motor `cursor`) e agy; vagas em paralelo | `/srv/sintetica/sintetica/services/executor-vps`; env `~/.sintetica/executor-vps.env` |
| `executor-gpt.service` | Oficina GPT: três abas do ChatGPT no Chrome persistente, só para o agente `gpt` (documento, edição, código, imagem) | `services/oficina-gpt` |
| `spider.service` (root; `sudo systemctl restart spider`) | auditor constante, sem IA na varredura; revisão diária pela API da conta nova; checagens como a do aviso do método | `/opt/spider` (cópia da pasta `services/spider`; mudou o código, copiar e reiniciar) |
| Timer da máquina viva (20 min) e fábrica de peças 4K | cria elementos novos da galáxia à medida que aparecem projetos e seções (planeta, estação, ladrilhos) por ciclo: perceber → comparar → brief do dado real → fábrica → pirâmide → registro; teste sem modelo antes de qualquer IA | `services/maquina-viva`, `~/fabrica-repo`, Real-ESRGAN em `~/upscale` |
| Build de apps | Android e Windows (Electron) são compilados na VPS, não no PC | `~/android-build`, `~/android-sdk` (observado) |
| Checkout de testes | `~/build/sintetica`: `npm ci`, `npm test`, `npm run typecheck`, `memoria:indexar` e `cache:atualizar` rodam aqui | observado |
| Backup e timers de eficiência sem IA, Traefik com HTTPS | rotina da máquina | docs |

**A fila `painel.vps_pedidos` e o roteador por tipo** (`services/executor-vps/src/config.mjs`; pedido do Gabriel, 01/11): cada pedido escolhe a ferramenta e o modelo.
| Tipo | Motor | Modelo e esforço |
|---|---|---|
| `edwin` | Claude Code | Haiku, esforço médio |
| `distilla` | Claude Code | Sonnet, esforço médio |
| `spider` | Claude Code | Sonnet, esforço baixo |
| `leitura`, `plano` | Claude Code | Haiku, esforço baixo |
| `codigo` | Claude Code, worktree própria | Sonnet, esforço baixo |
| `cursor-leitura`, `cursor-plano`, `cursor-codigo` | Cursor CLI (`--mode ask` para ler e planejar; código com `--force`) | `composer-2.5-fast`; cai para Claude Code se a CLI falhar |
| `front` | Antigravity (agy) | `gemini-4-argon-medium` |
| agente `gpt` | Oficina GPT (ChatGPT web) | custo zero |
`EXECUTOR_MODELO_<TIPO>` e `EXECUTOR_ESFORCO_<TIPO>` trocam sem mexer no código; reiniciar o executor para valer. Cada execução é registrada em `painel.llm_usage` (`purpose = vps-claude-code:<tipo>` ou `vps-gpt:<tipo>`, custo 0, assinatura), para a conta continuar visível.

**O que isso muda na terceirização (liga às seções 1 a 5):**
- Rotina, Spider, Edwin e bots **vão à fila da VPS**, nunca abrem o Vega com modelo (o Vega só atende pessoa na tela).
- Leitura pesada de repositório e banco: CLI do Cursor (tipos `cursor-*`), Claude Code `leitura` em Haiku, ou o agente da VPS que lê arquivos locais sem pagar token de leitura.
- Distilla e Edwin saem da API por token e vão para Claude Code na VPS quando o trabalho pede repositório ou muitas voltas de ferramenta.
- Imagem: Oficina GPT (a imagem original, três abas em paralelo) e fábrica de peças; texto e pesquisa: Workers gratuitos pela frota.
- Memória: `memoria:indexar` roda na VPS (Gemini grátis, cota diária de ~1.000 pedidos; o que a cota não cobre fica buscável por palavras e ganha vetor na próxima rodada).
- Cache: mesma BASE e mesma lista de ferramentas nos dois agentes (Fly e VPS); TTL de 1 h com renovador; `base_sha` e `ferramentas_sha` aparecem no log `agente_no_ar` (o Spider confere).
- Várias frentes ao mesmo tempo (`EXECUTOR_PARALELO`), cada pedido de código na sua worktree e branch.

**Operar (comandos de verdade):** `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43`; `systemctl --user restart executor-vps` (e `executor-gpt`); `sudo systemctl restart spider`; deploy do Fly por `bash infra/deploy.sh`; migrations e banco por `PAINEL_DATABASE_URL` em `~/.sintetica/vps-db-direta.env`. Mudou o aviso do método ou um modelo: reiniciar executor e Spider, porque leem o texto uma vez por processo.

**Catálogo do que ainda é sugestão** (Whisper local, Ollama, SearXNG, Uptime Kuma, runner de CI, proxy de modelos etc.): `docs/integracoes/vps-catalogo-de-softwares.md`. Sugestão não é regra nem está no ar até o Gabriel aprovar (R13).
