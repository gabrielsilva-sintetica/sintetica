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
| **Workers** | chats de navegador (DeepSeek, Gemini, ChatGPT, Grok, Claude, Origin), os workers de vídeo no Colab e os candidatos gratuitos de chat; as APIs de modelo não são Workers e ficam em lista própria. As fichas estão por inteiro na seção 4, em Workers | **Drones** | tarefas curtas e baratas em paralelo, com a cota dos chats |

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

#### Workers: lista completa (fonte viva: `a2a manual --camada worker`, conferida em 03/11/2026)
**Worker = quem trabalha num chat de navegador (ou numa VM de vídeo) e é comandado por um agente.** API de modelo (HTTP com chave) NÃO é Worker: está separada na lista seguinte. O foco agora é nos Workers. Cada Worker em ação grava o link do chat na tarefa: `a2a worker link <registro_id> ...` (contrato `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`). Ficha nova ou mudada: atualize esta lista na mesma hora; candidato vira homologado quando alguém usa a conta e grava `a2a manual gravar --slug <x> --status homologado`.

#### Workers de chat no navegador (17 fichas: 6 homologadas, 11 candidatas)
| Ficha (`slug`) | Tipo | Status | Conta | Custo e limites | Para que serve | Não usar para | Como chamar |
|---|---|---|---|---|---|---|---|
| **DeepSeek** (`deepseek`) | `deepseek_web` | homologado | deepseek-1 (Google pessoal do Gabriel) | gratuito, sem limite. sem limite; vários chats em paralelo na mesma conta | primeiro destino de texto: pesquisa, raciocínio longo, revisão, resumo, tradução; análise de documentos e busca de dados; código simples, edição de JSON e debugging secundário; artefatos de texto e código | imagem e vídeo | `a2a worker upsert --tipo deepseek_web` |
| **Gemini no navegador** (`gemini-web`) | `gemini_web` | homologado | google-sintetica | incluso no Google AI Pro. cota do plano; vários chats em paralelo na mesma conta | upscaling no Gemini Pro de toda peça gerada (GPT, Grok, Antigravity) antes da tela; imagem 4K e animação complexa; elementos gráficos básicos; análise de documentos e pesquisa com o Google | texto comum (DeepSeek) | `a2a worker upsert --tipo gemini_web` |
| **ChatGPT no navegador** (`chatgpt-web`) | `chatgpt_web` | homologado | gpt-pessoal | incluso no ChatGPT Plus. cota do plano; vários chats em paralelo na mesma conta | peça de imagem elaborada (faixa alta) | volume (Grok) | `a2a worker upsert --tipo chatgpt_web` |
| **Grok no navegador** (`grok-web`) | `grok_web` | homologado | grok-2 (Grok da Sintetica, gabrielsilva@sinteticasolutions.com.br, 4x de uso): PRIORITÁRIA; reserva grok-1 (SuperGrok do Gabriel) | incluso. 4x de uso na grok-2; cota do plano; vários chats em paralelo na mesma conta | volume de imagem e vídeo; elementos gráficos básicos; notícias, X e busca de dados | peça de altíssimo nível (ChatGPT) | `a2a worker upsert --tipo grok_web` |
| **Claude no navegador** (`claude-web`) | `claude_web` | homologado | claude-max | incluso no Claude Max. divide a cota com o Claude Code; vários chats em paralelo na mesma conta | texto longo e revisão cuidadosa | tarefa que o DeepSeek faz de graça | `a2a worker upsert --tipo claude_web` |
| **Origin** (`origin`) | `origin_web` | homologado | cursor-2 (Cursor pela conta do Grok da Sintetica): PRIORITÁRIA; reserva cursor-1 | incluso no plano Super. segue os Cloud Agents (status.x.ai); vários chats em paralelo na mesma conta | repositório em fluxo de navegador (regra do Gabriel, 31/10): leitura para contexto, limpeza, pesquisa no código, reorganização, merge, revisão de PR | trabalho longo de código (Indústria Cursor Cloud) | `a2a worker upsert --tipo origin_web --metadados {"repo":"sintetica/sintetica"}` |
| **Kimi no navegador** (`kimi-web`) | `other` | candidato | kimi-1, kimi-2 e kimi-3 (vagas) | gratuito com limite. Página de planos (kimi.com/membership/pricing, visto 03/11/2026): o Free tem 1 tarefa de Agente em paralelo, 2 projetos de 500 MB e 2 tarefas agendadas; pesquisa profunda, 1 milhão de tokens de conversa (K3) e Kimi Claw são dos planos pagos (Plus US$ 15/mês). O limite de mensagens do chat comum não está na página (terceiros divergem: 30 a 50 por dia, ou ilimitado nas conversas básicas). Chat abriu sem login (observado). | análise de documentos longos e PDFs; pesquisa com muitas fontes; resumo e extração de dados; código simples e edição de JSON | imagem de alto nível | `a2a worker upsert --tipo other --provedor moonshot` |
| **Qwen Chat** (`qwen-web`) | `other` | candidato | qwen-1, qwen-2 e qwen-3 (vagas) | gratuito. chat.qwen.ai abriu o chat em português sem login (observado 03/11/2026). Limite de uso não publicado; terceiros dizem que não há plano pago de consumidor e que a API gratuita acabou em 15/04/2026 (não confirmado). | imagem e elementos gráficos básicos; análise de imagem e documento; código simples, JSON e debugging secundário; artefatos (HTML e componentes simples) | peça de altíssimo nível | `a2a worker upsert --tipo other --provedor alibaba` |
| **GLM no navegador (z.ai)** (`glm-web`) | `other` | candidato | glm-1, glm-2 e glm-3 (vagas) | gratuito. chat.z.ai abriu com o modelo GLM-5.3-Flash e botão "Sign in" (observado 03/11/2026). Docs da Z.ai (docs.z.ai, 03/11/2026): GLM-4.7-Flash, GLM-4.5-Flash e GLM-4.6V-Flash (visão) são grátis na API; GLM-5.3-Flash e FlashX são pagos; a página não traz limites de taxa nem contexto. | código simples e artefatos; debugging secundário; pesquisa | — | `a2a worker upsert --tipo other --provedor zhipu` |
| **Dola (Doubao internacional)** (`doubao-web`) | `other` | candidato | dola-1, dola-2 e dola-3 (vagas) | gratuito com limite. doubao.com mostrou "受区域限制，请先登录" e ofereceu o Dola (observado 03/11/2026); dola.com/chat abriu em português com botão "Entrar". Limites e modelo de imagem não publicados; terceiros dizem que o Dola é a versão internacional, sem vídeo em algumas regiões, e divergem sobre o modelo por trás. | imagem e elementos gráficos básicos em volume; texto curto e tradução | peça de altíssimo nível | `a2a worker upsert --tipo other --provedor bytedance` |
| **Le Chat (Mistral)** (`mistral-lechat`) | `other` | candidato | mistral-1 e mistral-2 (vagas) | gratuito com limite. Plano Free do Le Chat (mistral.ai/pricing, visto 03/11/2026): mensagens, buscas na web e sessões de código "limitadas"; imagem básica; 100+ conectores; sem números publicados. No navegador do app, chat.mistral.ai abriu com verificação anti-bot (observado 03/11): pode exigir o Chrome real. | texto e código simples; busca na web; imagem básica (gerar e editar); documentos enviados (biblioteca limitada) | peça de altíssimo nível | `a2a worker upsert --tipo other --provedor mistral (chat no navegador)` |
| **Perplexity** (`perplexity-web`) | `other` | candidato | perplexity-1 e perplexity-2 (vagas) | gratuito com limite. Terceiros (não confirmado; a página de preço não carregou no navegador do app em 03/11): busca padrão sem limite claro e cerca de 3 a 5 buscas Pro por dia; poucos uploads por dia. | pesquisa com fontes citadas; resposta curta com link; notícias e dados atuais | texto longo estruturado (resposta curta por desenho) | `a2a worker upsert --tipo other --provedor perplexity (chat no navegador)` |
| **Microsoft Copilot** (`copilot-web`) | `other` | candidato | copilot-1 e copilot-2 (vagas, conta Microsoft) | gratuito com limite. copilot.microsoft.com vai para copilot.com/pt-br e pede "Entrar" (observado 03/11). Terceiros (não confirmado): cerca de 15 imagens rápidas por dia, depois fila lenta; modelo mais novo só quando há capacidade. | texto e pesquisa; imagem (Designer/Copilot) em volume pequeno; resumo de página aberta no Edge | peça de altíssimo nível | `a2a worker upsert --tipo other --provedor copilot (chat no navegador)` |
| **Meta AI** (`meta-ai-web`) | `other` | candidato | meta-1 e meta-2 (vagas, conta Meta/Facebook/Instagram) | gratuito com limite. meta.ai abriu sem conteúdo legível no navegador do app (observado 03/11). Terceiros (não confirmado): grátis com conta Meta, vídeo só a partir de imagem, limite diário não publicado; disponibilidade no Brasil incerta. | imagem e vídeo curto a partir de imagem; conversa e texto curto | trabalho que dependa de disponibilidade garantida no Brasil (não confirmada) | `a2a worker upsert --tipo other --provedor meta (chat no navegador)` |
| **NotebookLM (Gemini Notebook)** (`notebooklm-web`) | `other` | candidato | notebooklm-1 e notebooklm-2 (vagas, contas Google) | gratuito com limite. Visto 03/11/2026: notebooklm.google.com redireciona para notebook.google.com e o produto aparece como "Gemini Notebook". Terceiros (não confirmado): 100 cadernos, 50 fontes por caderno, 500 mil palavras ou 200 MB por fonte, cerca de 50 consultas por dia no gratuito. | ler muitos PDFs, sites e documentos juntos e responder só a partir deles, com citação; resumo e roteiro estruturado de um conjunto de fontes; índice de contexto de um acervo grande | pesquisa aberta na web (só responde pelas fontes enviadas) | `a2a worker upsert --tipo other --provedor google (chat no navegador)` |
| **Ideogram** (`ideogram-web`) | `other` | candidato | conta Google (a criar; sem vaga numerada até o Gabriel decidir) | gratuito com limite. Terceiros (não confirmado): cerca de 10 prompts por dia (cerca de 40 imagens). Não abri a página. | imagem simples e peça com texto legível (cartaz, logotipo, componente 2D) | peça de altíssimo nível (essa é do GPT e do Gemini) | `a2a worker upsert --tipo other --provedor ideogram (chat no navegador); prompt no método PromptLens` |
| **Leonardo** (`leonardo-web`) | `other` | candidato | conta Google (a criar; sem vaga numerada até o Gabriel decidir) | gratuito com limite. Terceiros (não confirmado): cerca de 150 créditos por dia (30 a 75 imagens conforme o modelo). Não abri a página. | imagem simples e variações em volume | peça de altíssimo nível | `a2a worker upsert --tipo other --provedor leonardo (chat no navegador); prompt no método PromptLens` |

#### Workers de vídeo no Colab (4 fichas)
| Ficha (`slug`) | Tipo | Status | Conta | Custo e limites | Para que serve | Não usar para | Como chamar |
|---|---|---|---|---|---|---|---|
| **Wan 2.2 5B no Colab** (`colab-wan22`) | `colab` | homologado | colab-1 | unidades de computação do Colab que a conta já tem (rodada de 7 peças: 6,1 CU); nada comprado. uma T4 por vez; medido em 512 px e 832x480 de 2 s (até 704 px e 73 quadros no WAN.md); uma peça por combinação, é indício | gerações em massa rápidas (direção do Gabriel) e loop de peça parada com imagem aprovada, em imagem-para-vídeo: 233 s para 2 s a 512 px, o laço quase fecha (SSIM 0,983), fundo limpo, estrutura firme; o padrão de vídeo grátis das peças da galáxia, em lote, por comando | texto-para-vídeo de peça que tem de casar com um desenho (simplifica a geometria e quase não mexe); ação complexa e personagens (Gemini Omni) | `job agentes/colab/jobs/exemplos/wan-video.job.json ou video-wan22.job.json via a2a-colab.sh executar; receita agentes/colab/receitas/WAN.md` |
| **LTX 2.5 no Colab** (`colab-ltx25`) | `colab` | homologado | colab-1 | unidades de computação do Colab que a conta já tem (rodada de 7 peças: 6,1 CU); nada comprado. pesos de comfyicu/LTX-2.5 (o oficial pede login); RAM de pico 37,9 GiB; sai com faixa de áudio AAC (conteúdo não conferido); 832x448 e 512x512 de 2 s testados, maiores não; uma peça por combinação | criação de alto nível fotográfico em aplicações comuns, sem precisar dos modelos caros (Seedance, Kling, Flux e demais), direção do Gabriel; medido: o visual mais fotográfico dos quatro, em texto e imagem-para-vídeo; o mais leve na T4: 7,93 GiB de VRAM em fp8, 660 a 727 s para 2 s | loop de peça fixa: não segura câmera travada (20 a 35% da peça muda; SSIM 0,66 e 0,22); peça que tem de seguir um assunto descrito (o texto-para-vídeo reinterpretou) | `job agentes/colab/jobs/exemplos/video-ltx25.job.json; preparar a VM antes com agentes/colab/receitas/video_aberto_ltx_preparar.sh (67 GB, venv com uv); receita video_aberto.py --modelo ltx25` |
| **HunyuanVideo 1.5 no Colab** (`colab-hunyuan15`) | `colab` | homologado | colab-1 | unidades de computação do Colab que a conta já tem (rodada de 7 peças: 6,1 CU); nada comprado. o VAE só decodifica com ladrilho de 128 px (256 estoura); 640x640 e 848x480 de 2 s testados, maiores e 720p não; uma peça por combinação | casar com a referência: ativo visual predefinido que precisa ser muito preservado, com flutuação e movimento por cima (imagem-para-vídeo, só 1,7% da peça muda), direção do Gabriel; texto-para-vídeo que cumpre o gesto descrito, com fundo a recortar ou trocar; tem estilo visual próprio (estrelas no fundo, fundo roxo saturado de brinquedo) | volume na T4: 1.094 s (imagem) a 1.893 s (texto) para 2 s, 14,45 GiB de VRAM, no limite; fundo preto: pôs estrelas (imagem) e degradê roxo com estrelas (texto) mesmo com o preto pedido; limpar com scripts/pecas/corpo_mascara.py e fundo_limpo.sh | `job agentes/colab/jobs/exemplos/video-hunyuan15.job.json; receita video_aberto.py --modelo hunyuan15 (variante step_distilled para imagem, distilled para texto)` |
| **Mochi 1 no Colab** (`colab-mochi`) | `colab` | homologado | colab-1 | unidades de computação do Colab que a conta já tem (rodada de 7 peças: 6,1 CU); nada comprado. só texto-para-vídeo; testado só 1 s (31 quadros a 30 fps) a 848x480, 1.310 s, 10,62 GiB de VRAM e 31,5 GiB de RAM; o codificador lê no máximo 256 tokens (prompt de 310 foi cortado); uma peça só | modelo auxiliar: quando a velocidade não importa, reserva se outro parar e peças de teste (direção do Gabriel); só texto-para-vídeo, o brandbook entra só por descrição no prompt, sem imagem de referência; textura e luz de ótima qualidade, composição livre | peça que tem de casar com um assunto ou composição descritos (saiu uma vista de cima, descentralizada); imagem-para-vídeo: o Mochi não tem; contar com economia de unidades de computação: não houve (3,5 vezes o tempo do Wan texto-para-vídeo; o CU segue o tempo da VM, não a VRAM) | `job agentes/colab/jobs/exemplos/video-mochi.job.json; receita video_aberto.py --modelo mochi (T5 na CPU, só o transformer com offload)` |

#### APIs de modelo e serviços (fora dos Workers; 10 fichas no painel)
Estas fichas hoje estão na camada `worker` do painel só porque a pesquisa de 03/11 as cadastrou assim; pelo uso elas são outra coisa: chamadas HTTP com chave ou MCP, sem chat de navegador, sem link de chat para gravar. Tratar em separado depois dos Workers.

##### APIs de modelo (8 fichas)
| Ficha (`slug`) | Tipo | Status | Conta | Custo e limites | Para que serve | Não usar para | Como chamar |
|---|---|---|---|---|---|---|---|
| **API da Mistral (plano Experiment)** (`mistral-api`) | `other` | candidato | mistral-1 e mistral-2 (vagas; é a mesma conta do Le Chat) | gratuito com limite. Limites só aparecem no console logado (admin.mistral.ai/plateforme/limits). Terceiros (não confirmado): 1 req/s, 500 mil tokens/min, 1 bilhão de tokens/mês, exige telefone e aceitar uso para treino. | texto e código por API; embeddings para o índice dos documentos (modelo de embed da Mistral) | dado sensível de cliente (o plano gratuito pode exigir aceitar treino: conferir no console) | `HTTP com chave (cofre, rótulo mistral-1); ainda sem integração no Atlas (não testado)` |
| **Gemini API (AI Studio, nível gratuito)** (`gemini-api-gratis`) | `other` | candidato | conta Google (cofre: gemini-api já existe) | gratuito com limite. A página oficial diz que o limite é por projeto (não por chave) e zera à meia-noite do Pacífico; os números por modelo só aparecem no AI Studio logado. Terceiros divergem: Flash 10 req/min e 250/dia (jan-fev/2026) contra 15 e 1.500/dia (antigo). | texto longo, visão e PDF por API; embeddings do Gemini para o índice por sentido; busca por sentido sobre acervo grande | modelo Pro (sem nível gratuito, segundo terceiros) | `HTTP com chave do AI Studio; ainda sem integração no Atlas (não testado)` |
| **Groq (API gratuita)** (`groq-api`) | `other` | candidato | groq-1 e groq-2 (vagas) | gratuito com limite. Terceiros (benchlm, 14/09/2026; não confirmado): modelos de texto 30 req/min, 1.000 req/dia, 8.000 tokens/min, 200.000 tokens/dia. Limite por organização (chave extra não soma); o número exato está em console.groq.com/settings/limits. | texto e código simples muito rápido; JSON e classificação em volume | contexto muito longo (limite de tokens por minuto baixo) | `HTTP compatível com OpenAI (https://api.groq.com/openai/v1), chave no cofre (groq-1); sem integração no Atlas (não testado)` |
| **OpenRouter (modelos :free)** (`openrouter-free`) | `other` | candidato | openrouter-1 e openrouter-2 (vagas) | gratuito com limite. Terceiros (set-out/2026; a tabela oficial não renderizou): 20 req/min nos :free e 50 req/dia sem crédito comprado (1.000/dia com US$ 10 comprados: fora, nenhuma compra). Limites por conta; chaves extras não somam. | usar Qwen, GLM, Kimi, DeepSeek e outros pelos variantes :free; texto, código e JSON em volume baixo | volume alto (50 por dia sem crédito comprado) | `HTTP compatível com OpenAI (https://openrouter.ai/api/v1), modelo com sufixo :free; chave no cofre` |
| **Cloudflare Workers AI** (`cloudflare-workers-ai`) | `other` | candidato | cloudflare-1 e cloudflare-2 (vagas) | gratuito com limite. Docs da Cloudflare (via busca, 03/11/2026): 10.000 Neurons por dia grátis, zera às 00:00 UTC, acima disso a chamada falha no plano Free; custo em Neurons por modelo não achei. | embeddings (bge) para o índice por sentido; texto simples com modelos abertos; visão e imagem simples | volume alto (a cota é pequena) | `HTTP com token da conta (cofre: cloudflare-1); sem integração no Atlas (não testado)` |
| **NVIDIA NIM (build.nvidia.com)** (`nvidia-nim`) | `other` | candidato | nvidia-1 e nvidia-2 (vagas, conta de desenvolvedor NVIDIA) | gratuito com limite. Terceiros (não confirmado): cerca de 40 req/min (um guia de abril/2026 diz 30), sem cartão; o teto de créditos antigo teria sido removido. Confirmar no portal. | Qwen, Llama, DeepSeek e outros modelos abertos por API; embeddings | produção (terceiros citam que o nível gratuito é para desenvolvimento) | `HTTP compatível com OpenAI (https://integrate.api.nvidia.com/v1), chave nvapi no cofre; sem integração no Atlas (não testado)` |
| **GitHub Models** (`github-models`) | `other` | candidato | a conta do GitHub (sem vaga: o termo permite uma conta grátis por pessoa) | gratuito com limite. Docs do GitHub (via busca): playground e API gratuitos, limitados por req/min, req/dia, tokens por requisição e simultâneas, em prévia pública. Terceiros: 10 req/min e 50/dia nos GPT. Existência atual NÃO confirmada. | playground e API com modelos de vários provedores; código simples | depender dele sem conferir que ainda existe (um terceiro diz que foi desativado em 30/07/2026; a documentação oficial ainda o descreve) | `HTTP com token do GitHub; sem integração no Atlas (não testado)` |
| **Cerebras Inference** (`cerebras-api`) | `other` | candidato | sem vaga até confirmar se pede cartão | a conferir (pode ser só avaliação). Fontes recentes (set-out/2026) divergem: avaliação de 30 dias sem nível permanente, com meio de pagamento exigido antes de usar. Se pedir cartão, fica fora (nenhuma compra). | texto e código em altíssima velocidade | usar enquanto pedir cartão (fica fora) | `HTTP compatível com OpenAI; chave no cofre; não testado` |

##### Leitores por HTTP ou MCP (2 fichas)
| Ficha (`slug`) | Tipo | Status | Conta | Custo e limites | Para que serve | Não usar para | Como chamar |
|---|---|---|---|---|---|---|---|
| **DeepWiki (Devin)** (`deepwiki`) | `other` | candidato | sem login | gratuito. Docs da Devin: remoto, gratuito, sem autenticação, só repositórios públicos já indexados no DeepWiki. Site abriu sem login (observado 03/11/2026). Não chamei o MCP. | ler repositório público do GitHub e devolver wiki estruturada, diagramas e respostas; perguntas sobre o código de repositório externo; índice de contexto de repositório massivo | repositório privado (precisa de conta Devin) | `MCP: claude mcp add -s user -t http deepwiki https://mcp.deepwiki.com/mcp (ferramentas read_wiki_structure, read_wiki_contents, ask_question)` |
| **Jina Reader e embeddings** (`jina-reader`) | `other` | candidato | jina-1 e jina-2 (vagas; a chave nasce sem cadastro completo) | gratuito com limite. Terceiros e busca (não testei): sem chave 20 req/min; chave nova traz 10 milhões de tokens grátis (página da Jina; um índice de maio de 2026 diz 1 milhão). Limite com chave: 200 a 500 req/min conforme a fonte. | transformar página de site ou PDF em markdown limpo para o modelo ler; embeddings e reranking para o índice por sentido | página atrás de login | `GET https://r.jina.ai/<url> (sem chave, cerca de 20 req/min); com chave no cabeçalho Authorization` |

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
