# Manual de Bordo: quem faz o quê na frota da Sintetica

> O pré-treino da inteligência de uso (pedido do Gabriel, 2026-10-30): o que cada camada da frota faz, quando usar e quando não usar, quanto custa e como chamar. A mesma informação fica em três lugares:
> - **este MD**, que entra na BASE e no cache do Vega;
> - a tabela **`painel.manual_de_bordo`** no Supabase (`GET /v1/painel/manual-de-bordo`, `a2a manual` e a ferramenta `ver_manual_de_bordo` do Vega);
> - a coluna **`agents.camada`** de cada agente da frota, que a galáxia e o rádio usam.
>
> Princípio que vale acima de tudo: **Sempre o máximo de segmentação** (regra do Gabriel, coração do Standard Process: uma frente = uma branch = um agente = um conjunto de pastas). Todo trabalho se divide no máximo de pedaços independentes, rodando ao mesmo tempo: o máximo de branches e worktrees (uma por conjunto de arquivos), o máximo de Gerentes e Indústrias, e o máximo de Workers para texto, pesquisa, imagem, JSON e revisão. O único limite é o conflito: duas frentes nunca tocam a mesma pasta, e o merge final é de um agente separado. Antes de começar, o Diretor escreve a **tabela de frentes** (frente, branch, agente, conta, pastas) e abre todas de uma vez. Detalhe na seção 3.
>
> Regra que vale para todas as camadas: **nenhuma compra** de crédito, plano ou faturamento. Use o que os planos e os níveis gratuitos já dão.

## 1. As camadas
| Camada | Quem | Nome na galáxia | O que faz |
|---|---|---|---|
| **Sol** | Vega | o Sol | decide, conversa com o Gabriel e com o Bruno, despacha e acompanha |
| **Diretores** | Grok Bots: os 4 centrais, os bots de tarefa e o Cobaia | **Estações de comando** (centrais) e **estações de tarefa** | orquestram: criam e operam os outros, 24 h por rotina de 5 min, pelo Supabase. Não codam pesado |
| **Gerentes** | Claude Code, Antigravity, GPT de desktop (Codex) e Cursor CLI | **Cruzadores** | tocam o trabalho de código com contexto e repositório, numa worktree e numa branch |
| **Indústrias** (as VMs) | Cursor Cloud, Colab e a máquina do Grok | **Estaleiros** (código) e **fundições** (GPU) | máquinas que sobem, executam um trabalho inteiro e somem, sem ocupar a máquina do Grok |
| **Workers** | chats de navegador: DeepSeek, Gemini, ChatGPT, Grok, Claude e Origin | **Drones** | tarefas curtas e baratas em paralelo, com a cota dos chats |

| **Especialistas** (fora da hierarquia) | Distilla, Veluna, Zombee e Prompt-Lens | **Estações próprias**, ligadas direto ao Sol | função fixa e treinada (front-end, vendas, prompts); o Vega chama cada um direto, sem passar por Diretor |

Hierarquia: Sol → Diretores → (Gerentes, Indústrias, Workers). Os Especialistas ficam fora dela, cada um na própria estação, ligado direto ao Vega. Na camada, o slug continua `agente`, e o das Indústrias continua `fabrica`. Um bot de tarefa abre o que a tarefa pede e responde ao Vega na conversa de onde o pedido saiu.

## 2. Para onde mandar cada coisa (ordem de decisão)
**Modelos (pedido do Gabriel, 01/11):** Vega e Edwin em Haiku 5.5 médio; Distilla em Sonnet 5.5 médio; Spider (depuração e código da fila da VPS) em Sonnet 5.5 baixo; Opus 5.5 baixo só para o que for difícil de verdade (`consultar_opus`); scout e worker (leitura e redação) em Haiku baixo.

**Repositório, em qualquer item abaixo (regra do Gabriel, 31/10):** Tudo que envolve repositório (busca, leitura de contexto, reorganização, merge, commit, push) vai pelo Cloud Cursor (CLI/API, o ideal para os agentes do painel) ou pelo Origin (fluxo de navegador), sempre que possível. Leitura de contexto de Vega, Distilla, Edwin, Diretores e Gerentes também. No painel: `repo_pelo_cursor`; na frota: caminho A (API) ou C (CLI `agent`) da seção 7 do método, contas `cursor-2` e depois `cursor-1`.

1. **Texto, pesquisa, raciocínio, resumo, tradução, código simples:** DeepSeek (gratuito e sem limite). Claude na web só para texto longo que pede revisão cuidadosa. **Documento comercial (proposta, minuta de contrato):** pedido ao Task Giver, Worker DeepSeek redige o JSON e entrega com `a2a proposta entregar` (o painel monta o .docx e salva no Drive); nunca conversa do Vega.
2. **Imagem e vídeo:** pelas faixas do contrato 11.
   - ChatGPT no navegador: peça elaborada, de altíssimo nível.
   - Gemini no navegador: 4K e animação complexa, e o **upscaling no Gemini Pro de toda peça gerada** (GPT, Grok, Antigravity) antes da tela (contrato 11).
   - Grok no navegador: volume.
   - **Vídeo grátis na GPU do Colab** (Workers abertos, sem cota de chat): Wan 2.2 para loop de peça parada com imagem aprovada, LTX 2.5 para cena com movimento, HunyuanVideo 1.5 para estrutura fiel ou gesto por texto, Mochi 1 para textura curta (ver "Workers de vídeo no Colab" na seção 4).
   - O GPT de desktop (Codex) só transforma a imagem: converte, recorta, comprime.
3. **Tarefa pontual de repositório** (limpeza, pesquisa no código, reorganização, merge, revisão de PR, leitura para contexto): Cloud Agent do Cursor pela API ou CLI (agentes do painel e bots) ou Origin, pelo "New Chat" da lateral (fluxo de navegador).
4. **Tarefa de código numa branch própria:** Indústria Cursor Cloud pela API (`autoCreatePR: false`).
   - Várias rodam em paralelo.
   - Com incidente em `status.x.ai`, use o Cursor CLI na máquina do Grok.
5. **Arquitetura, API, banco, migrations e mudança grande:** Claude Code.
6. **Interface e front-end:** Antigravity. Peça de alto nível de front: Distilla.
7. **Transformar arquivos pequenos e scripts simples:** GPT de desktop (Codex), na cota do ChatGPT Plus.
8. **GPU e processamento pesado:** Fundição Colab, com Kaggle de reserva.
9. **Mudar o Vega, o painel ou os bots:** VEGA Retro, que só publica a partir da main atualizada.

## 3. Trabalho simultâneo (como render mais)
- **Sempre o máximo de segmentação (regra do Gabriel e do Standard Process).** O padrão é dividir, e manter junto só o que mexe nos mesmos arquivos.
  1. Escreva a tabela de frentes: frente, branch (`feat/<frente>-<recorte>`), agente, conta e pastas (`touch`). Cada frente tem pastas só suas.
  2. Abra todas de uma vez: uma worktree e um Gerente ou Indústria por branch, e Workers para cada pedaço de texto, pesquisa, imagem, JSON, revisão ou teste de navegador.
  3. Junte no fim: um agente separado faz o merge de todas as branches, testa e faz um commit completo (B1).
  Exemplo: tela nova com API e banco = uma branch de migration (Claude Code), uma de API Rust (Indústria Cursor Cloud), uma de front (Antigravity), mais Workers para textos da tela (DeepSeek), peças (Gemini, ChatGPT e Grok) e pesquisa de referência (Kimi e Qwen), todos ao mesmo tempo.
- **Uma conta, muitas sessões (regra do Gabriel, vale para toda IA).** Toda conta de IA aceita muitos chats ao mesmo tempo: Claude Max, Antigravity, GPT de desktop, Cursor e todos os Workers. Agente novo = chat novo na mesma conta (outra sessão tmux ou terminal, outro chat no navegador, ou, no desktop, outro projeto, repositório ou chat). Conta "em uso" nunca é bloqueio. Conflito só há no mesmo chat ou na mesma pasta e branch, e a saída é chat novo e worktree própria. Troca de conta só com limite de uso atingido.
- **Cada camada tem cota própria.** Uma tarefa grande se divide em pedaços que rodam ao mesmo tempo:
  - Claude Code na arquitetura;
  - Cursor Cloud nos módulos de código;
  - DeepSeek no texto e na pesquisa;
  - Gemini, ChatGPT e Grok nas peças, e o Gemini Pro no upscaling de todas elas;
  - Codex nas transformações.
- **Cotas que acabam:**
  - Claude Code: duas contas Claude Max, cada uma com quantas sessões em paralelo forem precisas; janela de 5 h por conta, e troca só quando o limite aparece;
  - Antigravity: duas contas, cada uma com vários projetos e chats em paralelo;
  - Cursor: o uso semanal do plano Super;
  - ChatGPT Plus e Google AI Pro: as cotas do plano;
  - Colab: as unidades de computação;
  - **o DeepSeek não acaba**.
  O Grok Machine faz o rodízio ("Check-up de limites dos agentes", a cada 15 min), só quando aparece o limite.
- **Indústrias não ocupam a máquina do Grok**: prefira-as para trabalho longo de código, para não disputar a CPU e a memória da sede.
- **Antes de prometer prazo:** `a2a metricas --dias 14`, com a mediana do projeto e da ferramenta. Passou do p90, avise.

## 4. Fichas por ferramenta (resumo; o detalhe vivo está em `painel.manual_de_bordo`)
### Diretores
- **Grok Machine:** programas, CLIs, logins e contas da máquina; homologa ferramenta nova. Intenção `machine_job`.
- **Task Giver:** cria um bot de tarefa por pedido. Intenção `create_bot`.
- **VEGA Chat:** responde o que acontece na máquina e escreve o rádio da galáxia. Intenção `ask`.
- **VEGA Retro:** muda o Vega, o painel e os bots e faz as peças da constelação. Intenção `self_update`.
- **Bot de tarefa:** toca a tarefa até o fim e se aposenta.
- **Cobaia** (`grok-bot-1`): testes e reserva.

### Gerentes
- **Claude Code** (`claude-max-1`, `claude-max-2` e `claude-max-4`, muitas sessões em paralelo em cada uma): arquitetura, Rust, banco, revisão. **Conta pessoal do Fernando (sócio) = `claude-max-4`** (plano MAX, login `fervaletrader@gmail.com`, senha só no cofre `painel.acessos`, rótulo `claude-max-4`; config `CLAUDE_CONFIG_DIR=$HOME/.claude-max-4`). Quando o Fernando pedir "minha conta", "a minha de Claude Code" ou "a conta do Fernando", é essa; leia o cofre (`a2a acesso ler --rotulo claude-max-4`) antes de pedir qualquer dado e registre `--conta claude-max-4`.
- **Antigravity:** interface.
- **GPT de desktop** (Codex CLI 0.166, `gpt-pessoal`, modelo `gpt-6.1-sol`): `env -u OPENAI_API_KEY codex exec --sandbox workspace-write --approve-for-me -C <pasta> "<tarefa>"`.
- **Cursor CLI:** `env -u CURSOR_AUTH_TOKEN agent -p --force "<tarefa>"`, só com incidente nas Indústrias do Cursor.
- **Candidato:** Qwen Code CLI, se a API gratuita se confirmar. O Kimi Code e o ZCode não servem: o Kimi Code é pago, e o ZCode cobra os modelos.

### Agentes
- **Distilla:** front-end com o repositório de componentes.
- **A definir:** Zombee (SDR no Sim Studio), Prompt-Lens e Veluna.

### Indústrias
- **Cursor Cloud** (estaleiro de repositório):
  - `POST /v1/agents` cria o agente; registrar com `--tipo cursor_cloud`;
  - pelo navegador ele sempre abre PR para a main (a opção saiu da tela): feche o PR depois de conferir a branch, ou use a API.
  - Rodada 9 (30/10): Indústria pela API em 39 s, Cursor CLI em 44 s, navegador em 49 s, Origin em 32 s e DeepSeek em menos de 1 min, os cinco em paralelo em 1 min 50 s.
- **Colab** (fundição de GPU): `run_colab_job`. Modelos de vídeo abertos que rodam nela como Workers (T4 gratuita, uma por vez na conta): ver "Workers de vídeo no Colab" abaixo.
- **Máquina do Grok** (sede): Debian 13, 8 vCPU, 15 GiB, sem GPU.
- **Candidatas** (gratuitas, sem cartão):
  - Kaggle Notebooks: cerca de 30 h de GPU por semana;
  - GitHub Codespaces: 120 horas-núcleo por mês, só CPU;
  - Lightning AI e Modal: limites vistos em 03/11/2026 em `catalogo-workers-e-vms.md` (Lightning: até 30 créditos, Studio grátis sem cartão; Modal: se pedir cartão, fica fora);
  - Hugging Face ZeroGPU: usar Spaces é grátis; hospedar exige plano pago.
  A Google Cloud e a Azure pedem cartão: estão fora.

### Workers
- **DeepSeek** (`deepseek_web`, Google pessoal do Gabriel): o primeiro destino de texto.
- **Gemini** (`gemini_web`), **ChatGPT** (`chatgpt_web`, `gpt-pessoal`), **Grok** (`grok_web`; conta `grok-2` da Sintetica primeiro, 4x de uso; `grok-1` de reserva) e **Claude** (`claude_web`): cada um na sua faixa.
- **Origin** (`origin_web`, provedor `cursor`): repositório pontual pelo navegador (conta `cursor-2` da Sintetica primeiro; `cursor-1` de reserva).
- **Workers de vídeo no Colab** (testados em 03/11, uma peça por combinação, T4 15 GiB; detalhe, números e armadilhas em `agentes/colab/receitas/VIDEOS_ABERTOS.md`). Pedido: job `agentes/colab/jobs/exemplos/video-<modelo>.job.json` pelo Grok (`a2a-colab.sh executar`), saída em `/content/a2a/vid-abertos/saida/<nome>.mp4`.
  - **Wan 2.2 5B** (`colab-wan22`): **gerações em massa rápidas** (direção do Gabriel) e loop de peça parada com imagem aprovada. O mais rápido (233 s para 2 s a 512 px), o laço quase fecha (SSIM 0,983), fundo limpo. O texto-para-vídeo simplifica a geometria: não serve para casar com um desenho.
  - **LTX 2.5** (`colab-ltx25`): **alto nível fotográfico em aplicações comuns, sem os modelos caros** (Seedance, Kling, Flux e demais; direção do Gabriel). O visual mais fotográfico dos quatro e o mais leve (7,93 GiB, fp8), mas **não segura câmera travada** (20 a 35% da peça muda) e no texto não seguiu o assunto. Sai com faixa de áudio. Pesos de 67 GB e ambiente próprio.
  - **HunyuanVideo 1.5** (`colab-hunyuan15`): **casar com a referência**, ativo visual predefinido a preservar com flutuação e movimento por cima (direção do Gabriel): imagem-para-vídeo **mais fiel** (1,7% muda) e texto-para-vídeo que cumpre o gesto. **Estilo próprio** (estrelas e fundo colorido onde se pede preto). O mais lento e pesado (1.094 s a 1.893 s, 14,45 GiB).
  - **Mochi 1** (`colab-mochi`): **auxiliar**: quando a velocidade não importa, reserva se outro parar e peças de teste (direção do Gabriel). Só texto-para-vídeo (brandbook só por descrição no prompt), 1 s a 848x480 em 1.310 s, ótima textura e luz, composição livre, lê no máximo 256 tokens. **Não economiza unidades de computação**: o CU segue o tempo da VM, não a VRAM.
- **Candidatos:** Kimi (documentos longos e pesquisa), Qwen Chat (multiuso, inclusive imagem), GLM do z.ai (código e artefatos) e Doubao (hoje Dola, o internacional, porque o doubao.com bloqueia por região; imagem rápida), todos com chat web gratuito. A pesquisa de 03/11/2026 acrescentou Le Chat, Perplexity, Copilot, Meta AI, NotebookLM, DeepWiki (leitor de repositório público), Jina Reader, Ideogram, Leonardo e as APIs gratuitas (Gemini, Groq, OpenRouter, Cloudflare, NVIDIA, Mistral), com 2 a 3 vagas de conta cada: limites, classificação por uso e passo a passo em `docs/integracoes/catalogo-workers-e-vms.md`. Já se usam onde for possível (pedido do Gabriel); o status diz só se o Grok Machine já criou a conta e testou.
- **Workers extras, o tempo inteiro.** Os gratuitos (DeepSeek, Kimi, Qwen, GLM e Doubao) servem para:
  - elementos gráficos básicos;
  - análise de documentos;
  - pesquisas e busca de dados;
  - código simples, edição de JSON e debugging secundário;
  - artefatos.
  Divida esse trabalho entre eles, em paralelo, antes de gastar a cota dos Gerentes ou dos planos pagos.

## 5. Acessos: o cofre do painel
Todo login, senha, 2FA, perfil do Chrome e o tutorial de uso de cada serviço ficam no cofre do painel:
- a tabela é `painel.acessos`, e a senha fica no Vault do Supabase;
- `a2a acesso gravar` grava, `a2a acesso ler --rotulo <x>` lê (senha mascarada; `--revelar` mostra), e `a2a acesso listar` traz o cofre inteiro sem as senhas;
- nada se apaga: gravar de novo só completa o que veio, e cada mudança guarda o estado anterior em `painel.acessos_historico`.

Antes de pedir um login ao Gabriel, todo bot lê o cofre; acesso novo vai para o cofre na hora, com o tutorial de uso. O comando que chega a cada bot já traz esse lembrete.

## 6. Como homologar uma ferramenta nova
1. Mande ao Grok Machine um `machine_job`: instalar ou logar (na janela normal), fazer um teste inofensivo e gravar o acesso no cofre (`a2a acesso gravar`, com o tutorial).
2. O teste roda pela frota, com o agente registrado (tipo, nome real, `--metadados`) e aposentado no fim.
3. Mude o `status` para `homologado` com a ficha completa (para que serve, quando não usar, conta, custo, como chamar e limites): `a2a manual gravar --slug <x> --status homologado [--conta ...] [--custo ...] [--como-chamar ...] [--limites ...]`. Ficha nova pede também `--camada` e `--nome`; o que não vier fica como estava.
4. Se for um tipo novo de agente: migration com o tipo (agentes, comandos, execuções), contrato 03, e a identidade no front (logo, nome e o papel visual da camada).

## 7. Estruturas que vale construir a seguir (propostas)
- **Quadro de lotação:** quem está livre agora em cada camada (cotas, contas em limite, Indústrias rodando), para o Vega dividir uma tarefa sem esperar.
- **Despachante:** uma função que, dada a tarefa, sugere a camada e a ferramenta pelo Manual de Bordo, pelas métricas e pela lotação, e o Vega confirma.
- **Torre de controle:** o ouvinte da fila (`a2a ouvinte`) e o rádio juntos numa visão só, mostrando quem fala com quem agora.

## 8. Método do leitor em cada ficha
Cada ficha de `painel.manual_de_bordo` termina com o bloco `[[METODO-DO-LEITOR]]` (texto de `aviso-do-metodo.txt` + uma linha do papel da camada), gravado por `scripts/avisos/aplicar-aviso-nos-agentes.mjs` sem duplicar (o marcador é substituído). Fonte: `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md`.
