# Catálogo de Workers e VMs gratuitos (pesquisa de 03/11/2026)

> Ordem do Gabriel (03/11/2026): "usar mais ainda dos workers, tendo 2-3 contas em cada um deles, trocando entre eles nas máquinas (máquinas do Grok, na VPS, nos navegadores dos gerentes Claude)" e "2 contas para cada serviço extra de VM que ainda não cadastramos". Este MD é a pesquisa, a classificação pelos usos que ele definiu, a regra de rodízio e o passo a passo para criar as contas.
> **Nenhuma compra** (plano, crédito ou cartão). Serviço que pedir cartão fica fora.
> **Quem cria as contas:** o Gabriel ou o sócio dono de cada conta. Eu (Claude Code) não crio conta nem digito senha em serviço; deixei tudo pronto para ele: vagas no painel, rastro no Supabase e o passo a passo abaixo. Senha vai direto para o cofre (`a2a acesso gravar`), nunca para o Git nem para o rastro.

## 0. Como ler a confiança de cada número
| Marca | Significa |
|---|---|
| **[VISTO]** | li na página oficial, ou abri a página no navegador do app, em 03/11/2026 |
| **[TERCEIROS]** | só blogs, agregadores ou resultados de busca; podem estar velhos ou errados; confirme na tela da conta |
| **[NÃO CONFIRMEI]** | busca divergente ou sem fonte; trate como incerto |

Muitos serviços não publicam o limite do gratuito: o número exato só aparece logado, na tela de uso da conta. Por isso o campo `limite_visto` do rastro (seção 8) existe: quem criar a conta anota o que a tela mostrou.

## 1. Mapa rápido

> Dois grupos, que não se misturam: **Workers** = chats que o agente usa **por navegador logado** (uma conta por perfil do Chrome); **APIs de modelo** = chamadas HTTP com chave, usadas por código. **Esta rodada foca só nos Workers** (seção 1A). As APIs (1B) e as VMs (seção 2) ficam para depois.

### 1A. Workers (chat de navegador)
| Serviço | O que é grátis hoje (resumo) | Bom em | Login | Worker pelo navegador | Por onde o Atlas/CLI chega | Confiança |
|---|---|---|---|---|---|---|
| **Kimi** | plano Free: 1 tarefa de Agente por vez, 2 projetos de 500 MB, 2 tarefas agendadas; chat comum de limite não publicado | documento longo, PDF, pesquisa | Google | sim (abre sem login) | só navegador | VISTO (preços) / TERCEIROS (chat) |
| **Qwen Chat** | grátis, sem limite publicado | multiuso, imagem, código simples | Google | sim (abre sem login) | só navegador; a API gratuita acabou em 15/04/2026 | VISTO (abre) / TERCEIROS |
| **Z.ai (GLM)** | chat grátis (GLM-5.3-Flash); API: GLM-4.7-Flash, 4.5-Flash e 4.6V-Flash grátis | código, artefatos, visão (4.6V) | "Sign in" | sim | API HTTP com chave | VISTO (docs.z.ai) |
| **Dola (Doubao internacional)** | grátis; limite e modelo de imagem não publicados | imagem rápida, texto curto | "Entrar" | sim | só navegador | VISTO (abre) / NÃO CONFIRMEI (limites) |
| **Mistral Le Chat** | Free: mensagens, buscas e sessões de código "limitadas", imagem básica, 100+ conectores | texto, busca, imagem básica | e-mail ou Google | sim, mas o navegador do app pegou verificação anti-bot | API (plano Experiment) | VISTO (sem números) |
| **Perplexity** | busca padrão livre; cerca de 3 a 5 buscas Pro por dia | pesquisa com fontes citadas | Google | sim | só navegador | TERCEIROS |
| **Microsoft Copilot** | grátis com conta Microsoft; cerca de 15 imagens rápidas por dia | texto, imagem simples | conta Microsoft | sim | só navegador | VISTO (exige login) / TERCEIROS |
| **Meta AI** | grátis com conta Meta; vídeo só a partir de imagem; Brasil incerto | imagem, conversa | Facebook/Instagram | página não renderizou no navegador do app | só navegador | NÃO CONFIRMEI |
| **NotebookLM ("Gemini Notebook")** | 100 cadernos, 50 fontes por caderno, 500 mil palavras ou 200 MB por fonte, cerca de 50 consultas por dia | ler muitos documentos juntos com citação | Google | sim | só navegador | VISTO (rename) / TERCEIROS (limites) |
| **DeepWiki** | MCP e site grátis, sem login, repositórios públicos já indexados | **repositório externo público** | nenhum | n/a | **MCP** `https://mcp.deepwiki.com/mcp` | VISTO (docs da Devin e site) |
| **Ideogram** | cerca de 10 prompts/dia (terceiros) | imagem com texto legível | Google | sim | só navegador | TERCEIROS |
| **Leonardo** | cerca de 150 créditos/dia (terceiros) | imagem em volume | Google | sim | só navegador | TERCEIROS |

**Workers que já estão homologados** (ver `manual-de-bordo.md`): DeepSeek, Gemini, ChatGPT, Grok, Claude e Origin (Cursor). Na lista desta rodada eles só **ganham vagas e têm o login conferido**.

### 1B. APIs de modelo (depois)
| Serviço | O que é grátis hoje (resumo) | Bom em | Login | Worker pelo navegador | Por onde o Atlas/CLI chega | Confiança |
|---|---|---|---|---|---|---|
| **Mistral API** | nível gratuito de limites baixos; números só no console | embeddings, texto | mesma conta | n/a | HTTP com chave | TERCEIROS |
| **Jina Reader / embeddings** | sem chave: 20 req/min; chave nova: 10 milhões de tokens | **site ou PDF vira markdown**; embeddings | chave | n/a | HTTP `r.jina.ai/<url>` | TERCEIROS |
| **Gemini API (AI Studio)** | nível gratuito por projeto; Pro sem gratuito (terceiros); números só no AI Studio | texto longo, visão, PDF, embeddings | Google | n/a | HTTP com chave (`gemini-api` já no cofre) | VISTO (regra por projeto) / TERCEIROS (números divergem) |
| **Groq** | terceiros: 30 req/min, 1.000/dia, 200 mil tokens/dia | texto rápido, JSON | Google | n/a | HTTP estilo OpenAI | TERCEIROS |
| **OpenRouter `:free`** | 20 req/min; 50/dia sem crédito comprado | vários modelos por uma chave | Google/GitHub | n/a | HTTP estilo OpenAI | TERCEIROS |
| **Cloudflare Workers AI** | 10.000 Neurons por dia, zera 00:00 UTC | embeddings (bge), modelos abertos | conta Cloudflare | n/a | HTTP com token | VISTO (docs, via busca) |
| **NVIDIA NIM** | cerca de 40 req/min, sem cartão (terceiros) | modelos abertos | conta de desenvolvedor | n/a | HTTP estilo OpenAI | TERCEIROS |
| **GitHub Models** | playground e API grátis, em prévia pública | código simples | GitHub | n/a | HTTP com token do GitHub | NÃO CONFIRMEI (um terceiro diz que foi desligado em 30/07/2026) |
| **Cerebras** | provável só avaliação de 30 dias e meio de pagamento exigido | texto muito rápido | conta | n/a | HTTP estilo OpenAI | TERCEIROS; **se pedir cartão, fora** |

Já homologados e fora desta lista: DeepSeek (sem limite), Gemini, ChatGPT, Grok, Claude e Origin (ver `manual-de-bordo.md`).

**Corrigido por esta pesquisa:** o Manual de Bordo dizia que o Qwen Code CLI seria candidato "se a API gratuita se confirmar". Terceiros dizem que o login gratuito dele encerrou em 15/04/2026 (a cota tinha caído de 1.000 para 100 por dia); o CLI segue livre e aceita chave própria (por exemplo o modelo `qwen/qwen3-coder:free` do OpenRouter). Ficha `qwen-code` atualizada. Sobre o Gemini CLI: fontes divergem (uma diz que o gratuito com login Google acabou), e o Antigravity já cobre esse papel; não o tratei.

## 2. VMs e GPUs gratuitas
| Serviço | Grátis hoje | Observações | Confiança |
|---|---|---|---|
| **Kaggle** | GPU (P100 ou 2 T4) e TPU v3-8 grátis, com fila; sessão salva até 12 h (9 h no TPU); até 20 GB de saída | a doc oficial NÃO traz a cota semanal; terceiros dizem cerca de 30 h de GPU por semana, zerando no sábado, e telefone verificado para ligar GPU | VISTO (doc) / TERCEIROS (cota) |
| **Lightning AI** | até 30 créditos; "até 80 h de GPU para começar" (T4 75 h, L4 31 h, L40S 5 h, A100 10 h); 1 Studio grátis 24 h/dia com reinício a cada 4 h; 2 GPUs simultâneas; 200 GB; sem cartão para o Studio | um terceiro diz que 25 dos 30 créditos só vêm com cartão: essa parte fica fora | VISTO (lightning.ai/pricing) |
| **GitHub Codespaces** | 120 horas-núcleo por mês e 15 GB-mês, só CPU (2 núcleos ≈ 60 h) | termos do GitHub: no máximo **uma conta grátis por pessoa** | VISTO (docs e termos) |
| **Hugging Face ZeroGPU** | **usar** Spaces com ZeroGPU é grátis para todos (RTX Pro 6000 Blackwell, meia placa por padrão); cota diária de 3,5 a 5 minutos (fontes divergem) | **hospedar** Space com código (Gradio/Docker) exige plano pago; só Space estático é grátis. CPU Basic 2 vCPU/16 GB é "grátis" mas só num Space que já roda | VISTO (docs do Hub) |
| **Modal** | Starter com US$ 30 de crédito por mês (≈ 27 h de T4) | não confirmei se o cadastro pede cartão: se pedir, fora | TERCEIROS |
| **Colab** | já homologado (`colab-1`) | | |
| **SageMaker Studio Lab** | T4 por 4 h por dia e CPU 8 h por dia, 15 GB, sem cartão | um terceiro cita "não aceita novos clientes" (set/2026): sem ficha e sem vaga | NÃO CONFIRMEI |
| **Paperspace (DigitalOcean)** | a documentação oficial confirma máquinas grátis só em notebooks de workspace privado e que o número depende do plano; os blogs divergem sobre GPU grátis | sem ficha: dado fraco demais | NÃO CONFIRMEI |
| **Saturn Cloud** | já teve 30 h/mês com GPU; fontes de 2026 dizem que não publicam mais o número | sem ficha | NÃO CONFIRMEI |

## 3. Classificação pelos usos do Gabriel

### 3.1 Geração massiva de imagens
Sempre com o método PromptLens (8 blocos, brandbook, prompt de qualidade) e o upscaling no Gemini antes da tela (contrato 11).
| Tipo de peça | Onde | Por quê |
|---|---|---|
| **Altíssima qualidade** | **ChatGPT (GPT Image 2)** pela Oficina GPT na VPS; **Gemini** (Nano Banana) | as faixas já definidas. Terceiros: o Gemini grátis dá cerca de 20 imagens/dia no Nano Banana 2 (até 1K) e cerca de 2/dia no Pro (não confirmado) |
| **Imagem simples e componente 2D** | gratuitos: **Microsoft Copilot** (≈ 15/dia), **Ideogram** (texto legível), **Leonardo** (≈ 150 créditos/dia), **Dola**, **Meta AI** (se funcionar no Brasil), **Qwen Chat** (a ficha lista imagem; não testei) e **Spaces do Hugging Face** em ZeroGPU | volume sem gastar a cota do GPT e do Gemini |
| **Volume e vídeo** | Grok (já definido), Colab e Kaggle para modelo aberto (Wan etc.) | |

### 3.2 Leitura massiva de dados
**Contrato do leitor (método do Gabriel):** a leitura devolve **texto estruturado e longo, bem menor que o original**, com informações, decisões e contexto, e aponta o EXATO (arquivo, link, trecho). Formato sugerido da ficha de leitura, uma por arquivo, página ou módulo: `fonte` (caminho/link), `o_que_e` (2 linhas), `decisoes`, `fatos_e_numeros`, `termos_chave`, `perguntas_que_responde`, `ver_tambem`. Esse texto é o que entra no índice.

| Fonte | Quem lê (grátis) | Como |
|---|---|---|
| **Repositório externo público** (modelos que conectam ao GitHub) | **DeepWiki** (wiki, diagramas e perguntas, por MCP, sem login); **Cursor Origin / Cloud Agent** (regra já existente para todo repositório); **Gemini web** tem "Importar código" de repositório do GitHub (Google anunciou em 06/2025; só web, 18+; se o grátis tem não confirmei) | DeepWiki indexa o repositório no site e responde por `ask_question`; para ler tudo, pedir `read_wiki_contents` e gravar a ficha de leitura |
| **Repositório privado** | só pelo Cursor (Origin/CLI) ou Claude Code; DeepWiki público não serve | |
| **Documentos e PDFs** | **NotebookLM** (até 50 fontes por caderno, citação); **Kimi** (documento longo); **Gemini web**; **Mistral Le Chat** (biblioteca); **DeepSeek** | subir as fontes, pedir a ficha de leitura |
| **Sites** | **Jina Reader** (`r.jina.ai/<url>` devolve markdown limpo) e depois qualquer leitor acima | |
| **Índice detalhado e contextual** (o modelo busca por sentido, não relê) | embeddings grátis: **Gemini API** (embeddings), **Cloudflare Workers AI** (bge), **Jina**, **Mistral** (embed) | cada ficha de leitura vira um trecho com seu embedding; a busca devolve a ficha e o ponteiro exato. O repositório já tem a rotina de memória indexada (memória `cache-e-memoria-dos-agentes`, `memoria:indexar`); ligar essas APIs a ela é o próximo passo e **não foi feito nem testado** |

## 4. Rodízio de contas entre as máquinas
Pedido do Gabriel: trocar de conta entre as máquinas (Grok, VPS, navegadores dos gerentes Claude). Desenho proposto, coerente com a ordem e com as regras que já existem (nunca janela anônima, nunca logout, DeepSeek aceita uma sessão por perfil, troca só quando o limite aparece):

| Máquina | Onde fica o login | Conta padrão de cada serviço |
|---|---|---|
| **Máquina do Grok** (Debian, Chrome com os perfis "Sintetica", "Your Chrome", "Gabriel pessoal") | um perfil do Chrome por conta | conta **1** de cada serviço |
| **VPS** (Chrome real na tela virtual `:99`, perfil persistente; hoje só o ChatGPT está logado lá) | um perfil do Chrome da VPS por conta; o login é do Gabriel (pela tela noVNC) | conta **2** |
| **Navegadores dos gerentes Claude** (navegador embutido do app desktop do Claude, entradas persistentes; Claude in Chrome) | a sessão do navegador de cada app | conta **3** |

- A coluna `maquina_padrao` (`grok`, `vps`, `gerentes`) do rastro registra isso por conta.
- **Troca:** quando uma conta mostrar o limite, o Atlas usa `painel.trocar_conta` (camada `worker`, o provider do serviço) e a próxima máquina continua o mesmo chat pelo link gravado no registro de tarefa (`a2a worker link`, contrato `registro-de-tarefas-e-troca-de-contas.md`). Conta em uso nunca bloqueia chat novo (regra já existente).
- **Serviço com 2 vagas** (sem terceira): conta 1 no Grok, conta 2 na VPS; os gerentes usam a 1 ou a 2 conforme a vez.
- **Atenção, fatos que mudam o plano:**
  1. cada serviço aceita **um cadastro por e-mail**: 2 ou 3 contas do mesmo serviço pedem 2 ou 3 e-mails reais. Opções: Google da Sintetica, Google pessoal e Google de sócio (Fernando, Bruno); um endereço com `+apelido` do Google Workspace chega à mesma caixa, mas **não testei** e alguns serviços o recusam;
  2. termos de uso: o GitHub diz, nos termos que li em 03/11/2026, que uma pessoa ou entidade mantém no máximo uma conta grátis; o `codespaces-2` tem de ser de outra pessoa real. Nos demais serviços **não li os termos** (no Kaggle não achei a frase na página). Conta duplicada pode ser suspensa: a decisão é do Gabriel.

## 5. Passo a passo para criar cada conta
**E-mail de cadastro (resposta do Gabriel, 03/11/2026: "Uso o e-mail da Sintetica"):** o endereço que o repositório e o cofre já registram como login Google da Sintetica é **`gabrielsilva@sinteticasolutions.com.br`** (perfil "Sintetica" do Chrome; cofre `google-sintetica`; `06_LOGINS_DA_MAQUINA.md`). É o e-mail da **conta 1** de cada serviço. O único outro endereço da Sintetica que achei nos arquivos é `contato@sinteticasolutions.com.br`, do site: **não sei se tem caixa de entrada nem se aceita login**; é candidato para a conta 2 se o Gabriel confirmar. Cada serviço aceita um cadastro por e-mail, então as contas 2 e 3 precisam de outro endereço: **a escolha por serviço é do Gabriel** (seção 7, item 1). Nenhum endereço foi inventado. Senha nunca entra no Git: só no cofre.

**Plano de e-mails (Gabriel, 03/11/2026: "Sintetica, pessoal, gabriel@hermesia.ia.br e gabriel2@hermesia.ia.br"):**
| Conta | E-mail de cadastro | Onde já aparece nos arquivos |
|---|---|---|
| **1** | `gabrielsilva@sinteticasolutions.com.br` | Google da Sintetica (cofre `google-sintetica`) |
| **2** | `silva.gab.music539@gmail.com` (Google pessoal) | cofre `google-pessoal`; DeepSeek e ChatGPT principais |
| **3** | `gabriel@hermesia.ia.br` | login da `claude-max-2`; redireciona para a caixa do Gmail da Sintetica |
| **4 (reserva)** | `gabriel2@hermesia.ia.br` | segundo endereço da Hermes; o Gabriel disse em 03/11 que os dois redirecionam para `gabrielsilva@sinteticasolutions.com.br`, então as confirmações chegam lá |

Exceções já gravadas no painel (`metadata.email_planejado` de cada vaga; não é `login_email`, que só se preenche após o cadastro): serviços em que o e-mail pessoal já é a conta 1 (DeepSeek, ChatGPT, Grok, Cursor, Gemini) começam a vaga pela Sintetica (`deepseek-2`, `gpt-free-2`, `grok-2`...); `claude-web-1` = Sintetica e `claude-web-2` = pessoal (o hermesia já é da `claude-max-2`); `codespaces-2` fica sem e-mail planejado, porque o GitHub exige outra pessoa real. **Conferir antes de cadastrar se o e-mail já tem conta naquele serviço** (não verifiquei nenhum).

**Quem cadastra:** o Gabriel (ou o dono do e-mail), não eu nem os Grok Bots a meu pedido. As senhas vão direto para o cofre (`a2a acesso gravar --rotulo <label>`); **este MD nunca leva senha**, e o MD de acessos com senhas, se o Gabriel quiser um, é privado e fica fora do Git (`~/.sintetica/`, como o `ACESSOS_E_CHAVES.md`).

**Antes de tudo (vale para todos):**
- janela **normal** do Chrome, **no perfil indicado**, nunca anônima; nunca sair de outra conta; use "Continue with Google" quando existir;
- data de nascimento para checagem de idade: a que está em `agentes/grokbot/frota/06_LOGINS_DA_MAQUINA.md`;
- **cartão ou plano pago = pare** e anote no rastro `ultimo_teste_resultado` ("pediu cartão");
- terminou: grave a senha no cofre (`a2a acesso gravar --rotulo <label>`), anote a etapa (seção 8) e o limite que a tela mostrou.

| Serviço (labels) | Link de cadastro | O que escolher | Cuidado (fatos) |
|---|---|---|---|
| **Kimi** (`kimi-1..3`) | https://www.kimi.com | entrar com Google; ficar no plano Free | Plus/Pro/Max são pagos; o site está em chinês, tradutor do Chrome resolve |
| **Qwen Chat** (`qwen-1..3`) | https://chat.qwen.ai | Google | sem plano pago de consumidor segundo terceiros |
| **Z.ai** (`glm-1..3`) | https://chat.z.ai | "Sign in" com Google | a API paga fica de fora; só os Flash grátis |
| **Dola** (`dola-1..3`) | https://www.dola.com | "Entrar" | **não** usar doubao.com: bloqueia por região (visto) |
| **Mistral** (`mistral-1,2`) | https://chat.mistral.ai e https://console.mistral.ai | e-mail ou Google; no console, plano Experiment | a API pode pedir telefone e aceitar uso dos dados para treino: leia a tela antes de aceitar |
| **Perplexity** (`perplexity-1,2`) | https://www.perplexity.ai | Google | recusar o teste de Pro |
| **Copilot** (`copilot-1,2`) | https://copilot.com | conta Microsoft com e-mail real | recusar Microsoft 365/Copilot Pro |
| **Meta AI** (`meta-1,2`) | https://www.meta.ai | só se o Gabriel aceitar usar conta Meta | disponibilidade no Brasil não confirmada; abrir primeiro e ver se há chat |
| **Ideogram** (`ideogram-1,2`) | https://ideogram.ai | Google; plano gratuito | recusar assinatura |
| **Leonardo** (`leonardo-1,2`) | https://leonardo.ai | Google; plano gratuito | recusar assinatura |
| **NotebookLM** (`notebooklm-1,2`) | https://notebooklm.google.com (vai para notebook.google.com) | Google | recusar planos Plus/Pro |
| **Jina** (`jina-1,2`) | https://jina.ai (aba da API) | pegar a chave grátis | recusar recarga de tokens |
| **Groq** (`groq-1,2`) | https://console.groq.com | Google | o limite é por organização: chave extra na mesma conta não soma |
| **OpenRouter** (`openrouter-1,2`) | https://openrouter.ai | Google ou GitHub | **não comprar crédito**; limite por conta |
| **Cloudflare** (`cloudflare-1,2`) | https://dash.cloudflare.com/sign-up | plano Free; token de API para Workers AI | **não** pôr cartão |
| **NVIDIA** (`nvidia-1,2`) | https://build.nvidia.com | conta de desenvolvedor; gerar chave `nvapi` | confirmar no portal se pede cartão |
| **Kaggle** (`kaggle-1,2`) | https://www.kaggle.com/account/login | Google; verificar o telefone para ligar GPU | cada conta com telefone próprio; limite semanal só na tela de "Quotas" |
| **Lightning AI** (`lightning-1,2`) | https://lightning.ai | Google; Studio grátis | **recusar** o passo de cartão para ganhar mais créditos |
| **Modal** (`modal-1,2`) | https://modal.com | GitHub ou Google; plano Starter | se o cadastro pedir cartão, pare |
| **Codespaces** (`codespaces-1,2`) | https://github.com/codespaces | 1: conta `gabrielsilva-sintetica` (já existe); 2: GitHub de **outra pessoa** | uma conta grátis por pessoa; **não** usar a conta da Áurea (outro cliente); conferir as horas em github.com/settings/billing |
| **Hugging Face** (`huggingface-1,2`) | https://huggingface.co/join | e-mail verificado | hospedar Space de código exige plano pago: só **usar** Spaces |
| **DeepSeek** (`deepseek-2,3`) | https://chat.deepseek.com | "Continue with Google"; a 2 é a da Sintetica que está deslogada | um perfil do Chrome por conta |
| **Gemini** (`gemini-2,3`) | https://gemini.google.com | Google pessoal e de sócio | sem Google AI Pro |
| **ChatGPT** (`gpt-free-2,3`) | https://chatgpt.com | conta grátis | **não** ligar plano pago |
| **Grok** (`grok-3`) | https://grok.com | nível gratuito | não vira conta de Grok Bot |
| **Claude web** (`claude-web-1,2`) | https://claude.ai | conta grátis | as `claude-max-*` são do Claude Code |
| **Cursor** (`cursor-3`) | https://cursor.com | confirmar o que o grátis dá no Origin (não pesquisei) | sem plano pago |

## 6. Como ficam registradas (tudo no Supabase, nenhum campo de senha)
- **Fichas:** `painel.manual_de_bordo` (17 workers novos e 1 VM; as candidatas antigas foram atualizadas; status `candidato` = em homologação, pois o check só aceita homologado, candidato e fora). Leitura: `a2a manual`.
- **Vagas:** `painel.ai_accounts` com estado `pending_login`, etapa `vaga`, nota `[VAGA] ...` dizendo o que falta, `acesso_rotulo` = o rótulo do cofre, `cadastro_url`, `tipo` e `servico` (mesmo vocabulário da seção Contas).
- **Rastro de cada conta** (colunas novas, migration `20261103170000`): `etapa` (`vaga`, `criada`, `verificada`, `logada`, `homologada`, `em_uso`, `suspensa`), `login_email`, `pessoa` (quem é o dono real), `perfil_chrome`, `maquina_padrao`, `criada_em`, `verificada_em`, `ultimo_login_ok_em`, `ultimo_teste_em`, `ultimo_teste_resultado`, `limite_visto`, `limit_resets_at`, `metadata`. Cada mudança de etapa ou estado grava uma linha em `painel.ai_accounts_historico`.
- **Gravar e ler** (só `service_role`, por RPC): `painel.conta_rastro_gravar('{"label":"kimi-1","etapa":"criada","login_email":"…","perfil_chrome":"Sintetica","maquina_padrao":"grok","por":"gabriel"}')` e `painel.contas_rastro_listar('{"provider":"kimi"}')`. A função **recusa** qualquer chave com cara de senha, token, chave ou 2FA (`credencial_nao_vai_aqui`). Ainda não há comando `a2a` para isso; é o próximo passo natural.
- **Senha, token, 2FA:** só o cofre `painel.acessos` (`a2a acesso gravar --rotulo <label>`).

## 7. O que o Gabriel precisa fazer à mão
1. A conta 1 usa `gabrielsilva@sinteticasolutions.com.br` (decidido). Decidir, por serviço, o e-mail das contas 2 e 3 (`contato@sinteticasolutions.com.br` se tiver caixa, Google pessoal, Fernando, Bruno) e se aceita contas duplicadas onde os termos não foram lidos (seção 4).
2. Criar as contas pela seção 5 (os cadastros que dependem de telefone, e-mail de confirmação ou captcha são dele ou do dono da conta) e gravar a senha no cofre.
3. Para cada conta: rodar a gravação do rastro (seção 6) ou pedir ao Grok Machine, que já mantém o cofre, para anotar etapa, e-mail, perfil e limite visto.
4. Fazer o login das contas **2** na VPS (tela noVNC) e das contas **3** no navegador embutido dos gerentes, conforme a seção 4.
5. Dizer ao Grok Machine (`machine_job`) para **homologar** cada serviço depois de uma tarefa real; só então a ficha passa de `candidato` a `homologado`.
6. Cerebras, Meta AI, Modal, GitHub Models: abrir a página de cadastro e ver se pede cartão ou se existe no Brasil; se pedir ou não existir, mudar a ficha para `fora`.

## 8. O que NÃO testei
- **Nenhum cadastro, login, chat ou chamada de API** com conta própria: só li páginas e abri páginas públicas no navegador do app.
- O DeepWiki foi aberto (site no ar, sem login), mas o MCP não foi chamado.
- Perplexity (preço não carregou), Meta AI (página vazia) e Le Chat (verificação anti-bot) não abriram de forma útil no navegador do app.
- Todos os números marcados [TERCEIROS] ou [NÃO CONFIRMEI]; Kaggle e Mistral e NVIDIA especialmente.
- Se Qwen Chat e Dola geram imagem grátis, e os limites reais deles.
- Integração do Atlas e da CLI `a2a` com as APIs novas, e a ligação dos embeddings ao índice de memória.
- Termos de uso de cada serviço sobre várias contas (li só os do GitHub).

## Conexões
`docs/integracoes/manual-de-bordo.md` (seções 3 e 4), `docs/integracoes/painel-vms-e-workers.md`, `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`, `docs/integracoes/oficina-gpt.md`, `agentes/grokbot/frota/06_LOGINS_DA_MAQUINA.md`, `docs/ambiente/MAPA_DAS_CONEXOES.md`, migration `supabase/migrations/20261103170000_painel_catalogo_workers_e_vms.sql`. A seção Contas do painel (outra sessão, migration `20261103160000_painel_contas`) usa as mesmas colunas `tipo`, `servico` e `acesso_rotulo` e o estado `pending_login`.
