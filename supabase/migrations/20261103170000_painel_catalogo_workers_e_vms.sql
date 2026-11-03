-- Catálogo de Workers e VMs gratuitos (pedido do Gabriel, 03/11/2026: "usar mais ainda dos workers, tendo 2-3 contas em cada
-- um deles" e "2 contas para cada serviço extra de VM"). Pesquisa e passo a passo: docs/integracoes/catalogo-workers-e-vms.md.
--  1. `ai_accounts.provider` aceita os serviços novos (só estende a lista).
--  2. Fichas do Manual de Bordo: 17 workers novos, 1 VM nova; as candidatas que já existiam (kimi, qwen, glm, doubao,
--     kaggle, codespaces, lightning, modal, qwen-code) ganham o que a pesquisa viu. Tudo fica `candidato` (= em homologação:
--     o Grok Machine só promove depois de criar a conta e testar). O check de `status` só aceita homologado/candidato/fora.
--  3. Vagas de conta em `painel.ai_accounts`: estado `pending_login` (convenção da migration 20261103160000_painel_contas), nota começando com "[VAGA]" e o que falta.
--     NENHUMA credencial: login e senha, quando existirem, vão para o cofre (`a2a acesso gravar --rotulo <label>`).
-- Aditiva e idempotente (`on conflict`). Nada é apagado.

set search_path = painel, public;

-- ---------------------------------------------------------------- 1. provedores
alter table painel.ai_accounts drop constraint if exists ai_accounts_provider_check;
alter table painel.ai_accounts add constraint ai_accounts_provider_check check (provider in (
  'claude','antigravity','gpt','cursor','grok','colab','gemini','deepseek','github','google','vercel','supabase','fly','other','claude_api','gemini_api','xai_api','openai_api',
  'kimi','qwen','glm','doubao','mistral','perplexity','copilot','meta','groq','openrouter','cloudflare','nvidia','jina',
  'kaggle','lightning','modal','huggingface'));

-- Convivência com a seção Contas (migration 20261103160000_painel_contas, outra sessão): mesmo estado `pending_login`, mesmas colunas
-- tipo/servico/acesso_rotulo e mesmos checks, aqui repetidos de forma idempotente para a ordem de aplicação não importar.
alter table painel.ai_accounts drop constraint if exists ai_accounts_state_check;
alter table painel.ai_accounts add constraint ai_accounts_state_check check (state in ('active','limit_reached','disabled','pending_login'));
alter table painel.ai_accounts add column if not exists tipo text;
alter table painel.ai_accounts add column if not exists servico text;
alter table painel.ai_accounts drop constraint if exists ai_accounts_tipo_check;
alter table painel.ai_accounts add constraint ai_accounts_tipo_check
  check (tipo is null or tipo in ('api_modelo', 'worker_navegador', 'vm', 'assinatura', 'outro'));

-- ---------------------------------------------------------------- 2. fichas (workers novos)
insert into painel.manual_de_bordo (slug, camada, nome, narrativa, tipo, provedor, onde, conta, custo, para_que, nao_usar, como_chamar, limites, status, ordem) values
('mistral-lechat', 'worker', 'Le Chat (Mistral)', 'Drone · Texto, busca e imagem básica', 'other', 'mistral', 'chat.mistral.ai', 'mistral-1 e mistral-2 (vagas)', 'gratuito com limite',
 array['texto e código simples','busca na web','imagem básica (gerar e editar)','documentos enviados (biblioteca limitada)'], array['peça de altíssimo nível'],
 'a2a worker upsert --tipo other --provedor mistral (chat no navegador)',
 'Plano Free do Le Chat (mistral.ai/pricing, visto 03/11/2026): mensagens, buscas na web e sessões de código "limitadas"; imagem básica; 100+ conectores; sem números publicados. No navegador do app, chat.mistral.ai abriu com verificação anti-bot (observado 03/11): pode exigir o Chrome real.', 'candidato', 62),
('mistral-api', 'worker', 'API da Mistral (plano Experiment)', 'Drone · API de texto e embeddings', 'other', 'mistral', 'console.mistral.ai / admin.mistral.ai', 'mistral-1 e mistral-2 (vagas; é a mesma conta do Le Chat)', 'gratuito com limite',
 array['texto e código por API','embeddings para o índice dos documentos (modelo de embed da Mistral)'], array['dado sensível de cliente (o plano gratuito pode exigir aceitar treino: conferir no console)'],
 'HTTP com chave (cofre, rótulo mistral-1); ainda sem integração no Atlas (não testado)',
 'Limites só aparecem no console logado (admin.mistral.ai/plateforme/limits). Terceiros (não confirmado): 1 req/s, 500 mil tokens/min, 1 bilhão de tokens/mês, exige telefone e aceitar uso para treino.', 'candidato', 63),
('perplexity-web', 'worker', 'Perplexity', 'Drone · Pesquisa com fontes', 'other', 'perplexity', 'perplexity.ai', 'perplexity-1 e perplexity-2 (vagas)', 'gratuito com limite',
 array['pesquisa com fontes citadas','resposta curta com link','notícias e dados atuais'], array['texto longo estruturado (resposta curta por desenho)'],
 'a2a worker upsert --tipo other --provedor perplexity (chat no navegador)',
 'Terceiros (não confirmado; a página de preço não carregou no navegador do app em 03/11): busca padrão sem limite claro e cerca de 3 a 5 buscas Pro por dia; poucos uploads por dia.', 'candidato', 64),
('copilot-web', 'worker', 'Microsoft Copilot', 'Drone · Texto e imagem', 'other', 'copilot', 'copilot.com (copilot.microsoft.com redireciona)', 'copilot-1 e copilot-2 (vagas, conta Microsoft)', 'gratuito com limite',
 array['texto e pesquisa','imagem (Designer/Copilot) em volume pequeno','resumo de página aberta no Edge'], array['peça de altíssimo nível'],
 'a2a worker upsert --tipo other --provedor copilot (chat no navegador)',
 'copilot.microsoft.com vai para copilot.com/pt-br e pede "Entrar" (observado 03/11). Terceiros (não confirmado): cerca de 15 imagens rápidas por dia, depois fila lenta; modelo mais novo só quando há capacidade.', 'candidato', 65),
('meta-ai-web', 'worker', 'Meta AI', 'Drone · Imagem e conversa', 'other', 'meta', 'meta.ai', 'meta-1 e meta-2 (vagas, conta Meta/Facebook/Instagram)', 'gratuito com limite',
 array['imagem e vídeo curto a partir de imagem','conversa e texto curto'], array['trabalho que dependa de disponibilidade garantida no Brasil (não confirmada)'],
 'a2a worker upsert --tipo other --provedor meta (chat no navegador)',
 'meta.ai abriu sem conteúdo legível no navegador do app (observado 03/11). Terceiros (não confirmado): grátis com conta Meta, vídeo só a partir de imagem, limite diário não publicado; disponibilidade no Brasil incerta.', 'candidato', 66),
('notebooklm-web', 'worker', 'NotebookLM (Gemini Notebook)', 'Drone · Leitor de documentos', 'other', 'google', 'notebook.google.com (notebooklm.google.com redireciona)', 'notebooklm-1 e notebooklm-2 (vagas, contas Google)', 'gratuito com limite',
 array['ler muitos PDFs, sites e documentos juntos e responder só a partir deles, com citação','resumo e roteiro estruturado de um conjunto de fontes','índice de contexto de um acervo grande'], array['pesquisa aberta na web (só responde pelas fontes enviadas)'],
 'a2a worker upsert --tipo other --provedor google (chat no navegador)',
 'Visto 03/11/2026: notebooklm.google.com redireciona para notebook.google.com e o produto aparece como "Gemini Notebook". Terceiros (não confirmado): 100 cadernos, 50 fontes por caderno, 500 mil palavras ou 200 MB por fonte, cerca de 50 consultas por dia no gratuito.', 'candidato', 67),
('deepwiki', 'worker', 'DeepWiki (Devin)', 'Drone · Leitor de repositório público', 'other', 'cognition', 'deepwiki.com e mcp.deepwiki.com/mcp', 'sem login', 'gratuito',
 array['ler repositório público do GitHub e devolver wiki estruturada, diagramas e respostas','perguntas sobre o código de repositório externo','índice de contexto de repositório massivo'], array['repositório privado (precisa de conta Devin)'],
 'MCP: claude mcp add -s user -t http deepwiki https://mcp.deepwiki.com/mcp (ferramentas read_wiki_structure, read_wiki_contents, ask_question)',
 'Docs da Devin: remoto, gratuito, sem autenticação, só repositórios públicos já indexados no DeepWiki. Site abriu sem login (observado 03/11/2026). Não chamei o MCP.', 'candidato', 68),
('jina-reader', 'worker', 'Jina Reader e embeddings', 'Drone · Site vira texto limpo', 'other', 'jina', 'r.jina.ai / jina.ai', 'jina-1 e jina-2 (vagas; a chave nasce sem cadastro completo)', 'gratuito com limite',
 array['transformar página de site ou PDF em markdown limpo para o modelo ler','embeddings e reranking para o índice por sentido'], array['página atrás de login'],
 'GET https://r.jina.ai/<url> (sem chave, cerca de 20 req/min); com chave no cabeçalho Authorization',
 'Terceiros e busca (não testei): sem chave 20 req/min; chave nova traz 10 milhões de tokens grátis (página da Jina; um índice de maio de 2026 diz 1 milhão). Limite com chave: 200 a 500 req/min conforme a fonte.', 'candidato', 69),
('gemini-api-gratis', 'worker', 'Gemini API (AI Studio, nível gratuito)', 'Drone · API de texto, visão e embeddings', 'other', 'google', 'aistudio.google.com', 'conta Google (cofre: gemini-api já existe)', 'gratuito com limite',
 array['texto longo, visão e PDF por API','embeddings do Gemini para o índice por sentido','busca por sentido sobre acervo grande'], array['modelo Pro (sem nível gratuito, segundo terceiros)'],
 'HTTP com chave do AI Studio; ainda sem integração no Atlas (não testado)',
 'A página oficial diz que o limite é por projeto (não por chave) e zera à meia-noite do Pacífico; os números por modelo só aparecem no AI Studio logado. Terceiros divergem: Flash 10 req/min e 250/dia (jan-fev/2026) contra 15 e 1.500/dia (antigo).', 'candidato', 70),
('groq-api', 'worker', 'Groq (API gratuita)', 'Drone · Texto rápido por API', 'other', 'groq', 'console.groq.com', 'groq-1 e groq-2 (vagas)', 'gratuito com limite',
 array['texto e código simples muito rápido','JSON e classificação em volume'], array['contexto muito longo (limite de tokens por minuto baixo)'],
 'HTTP compatível com OpenAI (https://api.groq.com/openai/v1), chave no cofre (groq-1); sem integração no Atlas (não testado)',
 'Terceiros (benchlm, 14/09/2026; não confirmado): modelos de texto 30 req/min, 1.000 req/dia, 8.000 tokens/min, 200.000 tokens/dia. Limite por organização (chave extra não soma); o número exato está em console.groq.com/settings/limits.', 'candidato', 71),
('openrouter-free', 'worker', 'OpenRouter (modelos :free)', 'Drone · Vários modelos grátis por uma chave', 'other', 'openrouter', 'openrouter.ai', 'openrouter-1 e openrouter-2 (vagas)', 'gratuito com limite',
 array['usar Qwen, GLM, Kimi, DeepSeek e outros pelos variantes :free','texto, código e JSON em volume baixo'], array['volume alto (50 por dia sem crédito comprado)'],
 'HTTP compatível com OpenAI (https://openrouter.ai/api/v1), modelo com sufixo :free; chave no cofre',
 'Terceiros (set-out/2026; a tabela oficial não renderizou): 20 req/min nos :free e 50 req/dia sem crédito comprado (1.000/dia com US$ 10 comprados: fora, nenhuma compra). Limites por conta; chaves extras não somam.', 'candidato', 72),
('cloudflare-workers-ai', 'worker', 'Cloudflare Workers AI', 'Drone · Modelos abertos e embeddings por API', 'other', 'cloudflare', 'dash.cloudflare.com (Workers AI)', 'cloudflare-1 e cloudflare-2 (vagas)', 'gratuito com limite',
 array['embeddings (bge) para o índice por sentido','texto simples com modelos abertos','visão e imagem simples'], array['volume alto (a cota é pequena)'],
 'HTTP com token da conta (cofre: cloudflare-1); sem integração no Atlas (não testado)',
 'Docs da Cloudflare (via busca, 03/11/2026): 10.000 Neurons por dia grátis, zera às 00:00 UTC, acima disso a chamada falha no plano Free; custo em Neurons por modelo não achei.', 'candidato', 73),
('nvidia-nim', 'worker', 'NVIDIA NIM (build.nvidia.com)', 'Drone · Modelos abertos por API', 'other', 'nvidia', 'build.nvidia.com', 'nvidia-1 e nvidia-2 (vagas, conta de desenvolvedor NVIDIA)', 'gratuito com limite',
 array['Qwen, Llama, DeepSeek e outros modelos abertos por API','embeddings'], array['produção (terceiros citam que o nível gratuito é para desenvolvimento)'],
 'HTTP compatível com OpenAI (https://integrate.api.nvidia.com/v1), chave nvapi no cofre; sem integração no Atlas (não testado)',
 'Terceiros (não confirmado): cerca de 40 req/min (um guia de abril/2026 diz 30), sem cartão; o teto de créditos antigo teria sido removido. Confirmar no portal.', 'candidato', 74),
('github-models', 'worker', 'GitHub Models', 'Drone · Modelos por API com a conta do GitHub', 'other', 'github', 'github.com/marketplace/models', 'a conta do GitHub (sem vaga: o termo permite uma conta grátis por pessoa)', 'gratuito com limite',
 array['playground e API com modelos de vários provedores','código simples'], array['depender dele sem conferir que ainda existe (um terceiro diz que foi desativado em 30/07/2026; a documentação oficial ainda o descreve)'],
 'HTTP com token do GitHub; sem integração no Atlas (não testado)',
 'Docs do GitHub (via busca): playground e API gratuitos, limitados por req/min, req/dia, tokens por requisição e simultâneas, em prévia pública. Terceiros: 10 req/min e 50/dia nos GPT. Existência atual NÃO confirmada.', 'candidato', 75),
('cerebras-api', 'worker', 'Cerebras Inference', 'Drone · Texto muito rápido por API', 'other', 'cerebras', 'cloud.cerebras.ai', 'sem vaga até confirmar se pede cartão', 'a conferir (pode ser só avaliação)',
 array['texto e código em altíssima velocidade'], array['usar enquanto pedir cartão (fica fora)'],
 'HTTP compatível com OpenAI; chave no cofre; não testado',
 'Fontes recentes (set-out/2026) divergem: avaliação de 30 dias sem nível permanente, com meio de pagamento exigido antes de usar. Se pedir cartão, fica fora (nenhuma compra).', 'candidato', 76),
('ideogram-web', 'worker', 'Ideogram', 'Drone · Imagem com texto legível', 'other', 'ideogram', 'ideogram.ai', 'conta Google (a criar; sem vaga numerada até o Gabriel decidir)', 'gratuito com limite',
 array['imagem simples e peça com texto legível (cartaz, logotipo, componente 2D)'], array['peça de altíssimo nível (essa é do GPT e do Gemini)'],
 'a2a worker upsert --tipo other --provedor ideogram (chat no navegador); prompt no método PromptLens',
 'Terceiros (não confirmado): cerca de 10 prompts por dia (cerca de 40 imagens). Não abri a página.', 'candidato', 77),
('leonardo-web', 'worker', 'Leonardo', 'Drone · Imagem em volume', 'other', 'leonardo', 'leonardo.ai', 'conta Google (a criar; sem vaga numerada até o Gabriel decidir)', 'gratuito com limite',
 array['imagem simples e variações em volume'], array['peça de altíssimo nível'],
 'a2a worker upsert --tipo other --provedor leonardo (chat no navegador); prompt no método PromptLens',
 'Terceiros (não confirmado): cerca de 150 créditos por dia (30 a 75 imagens conforme o modelo). Não abri a página.', 'candidato', 78)
on conflict (slug) do update set
  camada = excluded.camada, nome = excluded.nome, narrativa = excluded.narrativa, tipo = excluded.tipo, provedor = excluded.provedor,
  onde = excluded.onde, conta = excluded.conta, custo = excluded.custo, para_que = excluded.para_que, nao_usar = excluded.nao_usar,
  como_chamar = excluded.como_chamar, limites = excluded.limites, status = excluded.status, ordem = excluded.ordem, atualizado_em = now();

-- ---------------------------------------------------------------- fichas que já existiam como candidatas: ganham o que a pesquisa viu
update painel.manual_de_bordo set
  onde = 'kimi.com', conta = 'kimi-1, kimi-2 e kimi-3 (vagas)', custo = 'gratuito com limite',
  limites = 'Página de planos (kimi.com/membership/pricing, visto 03/11/2026): o Free tem 1 tarefa de Agente em paralelo, 2 projetos de 500 MB e 2 tarefas agendadas; pesquisa profunda, 1 milhão de tokens de conversa (K3) e Kimi Claw são dos planos pagos (Plus US$ 15/mês). O limite de mensagens do chat comum não está na página (terceiros divergem: 30 a 50 por dia, ou ilimitado nas conversas básicas). Chat abriu sem login (observado).',
  atualizado_em = now()
 where slug = 'kimi-web';
update painel.manual_de_bordo set
  onde = 'chat.qwen.ai', conta = 'qwen-1, qwen-2 e qwen-3 (vagas)', custo = 'gratuito',
  limites = 'chat.qwen.ai abriu o chat em português sem login (observado 03/11/2026). Limite de uso não publicado; terceiros dizem que não há plano pago de consumidor e que a API gratuita acabou em 15/04/2026 (não confirmado).',
  atualizado_em = now()
 where slug = 'qwen-web';
update painel.manual_de_bordo set
  onde = 'chat.z.ai', conta = 'glm-1, glm-2 e glm-3 (vagas)', custo = 'gratuito',
  limites = 'chat.z.ai abriu com o modelo GLM-5.3-Flash e botão "Sign in" (observado 03/11/2026). Docs da Z.ai (docs.z.ai, 03/11/2026): GLM-4.7-Flash, GLM-4.5-Flash e GLM-4.6V-Flash (visão) são grátis na API; GLM-5.3-Flash e FlashX são pagos; a página não traz limites de taxa nem contexto.',
  atualizado_em = now()
 where slug = 'glm-web';
update painel.manual_de_bordo set
  nome = 'Dola (Doubao internacional)', narrativa = 'Drone · Imagem rápida', onde = 'dola.com (doubao.com bloqueia por região)', conta = 'dola-1, dola-2 e dola-3 (vagas)', custo = 'gratuito com limite',
  limites = 'doubao.com mostrou "受区域限制，请先登录" e ofereceu o Dola (observado 03/11/2026); dola.com/chat abriu em português com botão "Entrar". Limites e modelo de imagem não publicados; terceiros dizem que o Dola é a versão internacional, sem vídeo em algumas regiões, e divergem sobre o modelo por trás.',
  atualizado_em = now()
 where slug = 'doubao-web';
update painel.manual_de_bordo set
  conta = '-', custo = 'o CLI é gratuito; a cota gratuita hospedada acabou',
  limites = 'Terceiros e o README citado por eles (não confirmado): o login gratuito do Qwen Code encerrou em 15/04/2026 (a cota tinha caído de 1.000 para 100 por dia). O CLI segue livre (Apache 2.0) e aceita chave própria, inclusive qwen/qwen3-coder:free pelo OpenRouter (ficha openrouter-free).',
  atualizado_em = now()
 where slug = 'qwen-code';

-- ---------------------------------------------------------------- fichas de VM (fábrica)
insert into painel.manual_de_bordo (slug, camada, nome, narrativa, tipo, provedor, onde, conta, custo, para_que, nao_usar, como_chamar, limites, status, ordem) values
('huggingface-zerogpu', 'fabrica', 'Hugging Face (ZeroGPU e Spaces)', 'Fundição (uso de Spaces de terceiros)', 'cloud_vm', 'huggingface', 'huggingface.co/spaces', 'huggingface-1 e huggingface-2 (vagas)', 'gratuito para usar; hospedar Space com código exige plano pago',
 array['rodar modelos de imagem, vídeo e áudio de terceiros em GPU compartilhada, pela tela do Space ou pelo cliente Gradio','modelos de imagem simples e componentes 2D em Spaces gratuitos'], array['hospedar Space próprio com Gradio ou Docker (exige plano pago); trabalho que precise de GPU fixa por horas'],
 'cliente gradio_client (Python) apontando para o Space; GPU por @spaces.GPU do dono do Space',
 'Docs do Hub (visto 03/11/2026): ZeroGPU "free to all users" para usar Spaces existentes (GPU RTX Pro 6000 Blackwell, tamanho large = meia placa); PRO tem 8 vezes mais cota. A cota diária do grátis diverge: 3,5 minutos (fóruns) ou 5 minutos (uma versão da doc); terceiros dizem também 3 execuções por dia. Docs de Spaces (03/11/2026): CPU Basic de 2 vCPU e 16 GB é de graça, mas criar Space que roda código "requer um plano pago"; só Space estático é grátis para todos.', 'candidato', 52)
on conflict (slug) do update set
  camada = excluded.camada, nome = excluded.nome, narrativa = excluded.narrativa, tipo = excluded.tipo, provedor = excluded.provedor,
  onde = excluded.onde, conta = excluded.conta, custo = excluded.custo, para_que = excluded.para_que, nao_usar = excluded.nao_usar,
  como_chamar = excluded.como_chamar, limites = excluded.limites, status = excluded.status, ordem = excluded.ordem, atualizado_em = now();

update painel.manual_de_bordo set
  conta = 'kaggle-1 e kaggle-2 (vagas)',
  limites = 'Docs do Kaggle (visto 03/11/2026): GPU e TPU v3-8 grátis, "disponibilidade limitada" com fila nos horários cheios; o notebook inteiro tem de terminar em 12 h (9 h no TPU) para salvar; até 20 GB de saída em /kaggle/working; internet liga nas configurações. A cota semanal NÃO está nessa página: terceiros falam em cerca de 30 h de GPU por semana, zerando no sábado, e em telefone verificado para ligar GPU (não confirmado). Colab Pro dá 15 h extras por semana no Kaggle (só quem já paga).',
  atualizado_em = now()
 where slug = 'kaggle';
update painel.manual_de_bordo set
  conta = 'lightning-1 e lightning-2 (vagas)', custo = 'gratuito para começar; créditos, não horas fixas',
  limites = 'Página de preço (lightning.ai/pricing, visto 03/11/2026): plano Free com "até 30 créditos" e "até 80 horas de GPU para começar" (T4: 75 h; L4: 31 h; L40S: 5 h; A100: 10 h); 1 Studio ativo grátis 24 h por dia com reinício a cada 4 h; até 2 GPUs simultâneas; 200 GB; sem cartão para o Studio grátis. Um relato de terceiros diz que os 30 créditos são 5 no cadastro e 25 só depois de pôr cartão: NÃO fazer a parte do cartão; o que vale é o que a conta mostrar sem cartão.',
  atualizado_em = now()
 where slug = 'lightning-ai';
update painel.manual_de_bordo set
  conta = 'codespaces-1 (a conta do GitHub da Sintetica) e codespaces-2 (vaga: outra pessoa real)',
  limites = 'Docs do GitHub (visto 03/11/2026): contas pessoais do GitHub Free têm 15 GB-mês de disco e 120 horas-núcleo por mês (máquina de 2 núcleos: cerca de 60 h; de 4: 30 h); contas de organização não têm cota grátis. Termos do GitHub (visto 03/11/2026): "uma pessoa ou entidade pode manter no máximo uma conta grátis" (mais uma conta de máquina): a segunda conta tem de ser de outra pessoa real.',
  atualizado_em = now()
 where slug = 'codespaces';
update painel.manual_de_bordo set
  conta = 'modal-1 e modal-2 (vagas)',
  limites = 'Terceiros (não confirmado): plano Starter US$ 0 com US$ 30 de crédito por mês, 100 contêineres e 10 GPUs simultâneas (cerca de 27 h de T4). Fontes divergem se o cadastro pede cartão: se pedir, fica fora (nenhuma compra).',
  atualizado_em = now()
 where slug = 'modal';

-- ---------------------------------------------------------------- 3. vagas de conta (sem credencial)
-- Padrão do rótulo: <serviço>-<n>. Estado `pending_login` = vaga aguardando login ou chave (o mesmo estado da seção Contas); fica fora do rodízio até o Gabriel ativar.
-- failover_order continua a ordem de cada provedor (contas que já existem ficam à frente).
insert into painel.ai_accounts (provider, label, tier, state, failover_order, notes) values
-- Workers que já existiam
('deepseek', 'deepseek-2', 'gratuito', 'pending_login', 4, '[VAGA] DeepSeek da Sintetica (Google gabrielsilva@sinteticasolutions.com.br; cofre: deepseek-sintetica-reserva), hoje deslogada: religar no perfil "Your Chrome" ("Continue with Google"). A DeepSeek aceita uma sessão por perfil do Chrome.'),
('deepseek', 'deepseek-3', 'gratuito', 'pending_login', 5, '[VAGA] DeepSeek: falta o Gabriel criar a terceira conta (Google do sócio ou outra conta Google real) e logar num perfil do Chrome próprio.'),
('gemini', 'gemini-1', 'Google AI Pro', 'active', 1, 'Gemini da conta Google da Sintetica (cofre: google-sintetica), em uso pelo Grok Machine segundo a lista de logins. Registrada em 03/11/2026 a partir dela; não retestei.'),
('gemini', 'gemini-2', 'gratuito', 'pending_login', 2, '[VAGA] Gemini: falta logar gemini.google.com com o Google pessoal (cofre: google-pessoal) em perfil próprio do Chrome.'),
('gemini', 'gemini-3', 'gratuito', 'pending_login', 3, '[VAGA] Gemini: falta uma conta Google de outro sócio (Fernando ou Bruno) logada em perfil próprio.'),
('gpt', 'gpt-free-2', 'gratuito', 'pending_login', 2, '[VAGA] ChatGPT grátis: falta criar a conta (não é a gpt-pessoal) e logar em perfil próprio do Chrome. Sem plano pago.'),
('gpt', 'gpt-free-3', 'gratuito', 'pending_login', 3, '[VAGA] ChatGPT grátis: falta criar a terceira conta e logar. Sem plano pago.'),
('grok', 'grok-3', 'gratuito', 'pending_login', 3, '[VAGA] Grok na web: falta a terceira conta (nível gratuito) em perfil próprio do Chrome. Não vira conta de Grok Bot.'),
('claude', 'claude-web-1', 'gratuito', 'pending_login', 5, '[VAGA] Claude na web (chat de Worker): falta criar conta gratuita em claude.ai e logar em perfil próprio. As contas claude-max-* são do Claude Code.'),
('claude', 'claude-web-2', 'gratuito', 'pending_login', 6, '[VAGA] Claude na web (chat de Worker): falta criar a segunda conta gratuita e logar.'),
('cursor', 'cursor-3', 'gratuito', 'pending_login', 3, '[VAGA] Cursor/Origin: falta uma terceira conta e confirmar o que o nível gratuito dá no Origin (não pesquisei). Sem plano pago.'),
-- Workers novos (3 vagas nos de chat)
('kimi', 'kimi-1', 'gratuito', 'pending_login', 1, '[VAGA] Kimi (kimi.com): falta entrar com o Google da Sintetica. O chat abre sem login; o cadastro dá o plano Free.'),
('kimi', 'kimi-2', 'gratuito', 'pending_login', 2, '[VAGA] Kimi: falta entrar com o Google pessoal.'),
('kimi', 'kimi-3', 'gratuito', 'pending_login', 3, '[VAGA] Kimi: falta entrar com uma conta Google de sócio.'),
('qwen', 'qwen-1', 'gratuito', 'pending_login', 1, '[VAGA] Qwen Chat (chat.qwen.ai): falta entrar com o Google da Sintetica.'),
('qwen', 'qwen-2', 'gratuito', 'pending_login', 2, '[VAGA] Qwen Chat: falta entrar com o Google pessoal.'),
('qwen', 'qwen-3', 'gratuito', 'pending_login', 3, '[VAGA] Qwen Chat: falta entrar com uma conta Google de sócio.'),
('glm', 'glm-1', 'gratuito', 'pending_login', 1, '[VAGA] Z.ai (chat.z.ai): falta o cadastro com o Google da Sintetica.'),
('glm', 'glm-2', 'gratuito', 'pending_login', 2, '[VAGA] Z.ai: falta o cadastro com o Google pessoal.'),
('glm', 'glm-3', 'gratuito', 'pending_login', 3, '[VAGA] Z.ai: falta o cadastro com uma conta Google de sócio.'),
('doubao', 'dola-1', 'gratuito', 'pending_login', 1, '[VAGA] Dola (dola.com, o Doubao internacional): falta entrar com o Google da Sintetica. doubao.com bloqueia por região.'),
('doubao', 'dola-2', 'gratuito', 'pending_login', 2, '[VAGA] Dola: falta entrar com o Google pessoal.'),
('doubao', 'dola-3', 'gratuito', 'pending_login', 3, '[VAGA] Dola: falta entrar com uma conta Google de sócio.'),
('mistral', 'mistral-1', 'gratuito', 'pending_login', 1, '[VAGA] Mistral (Le Chat e La Plateforme, mesma conta): falta o cadastro com o Google da Sintetica. A API pode pedir telefone e aceitar treino (conferir na tela).'),
('mistral', 'mistral-2', 'gratuito', 'pending_login', 2, '[VAGA] Mistral: falta o cadastro com o Google pessoal.'),
('perplexity', 'perplexity-1', 'gratuito', 'pending_login', 1, '[VAGA] Perplexity: falta entrar com o Google da Sintetica.'),
('perplexity', 'perplexity-2', 'gratuito', 'pending_login', 2, '[VAGA] Perplexity: falta entrar com o Google pessoal.'),
('copilot', 'copilot-1', 'gratuito', 'pending_login', 1, '[VAGA] Microsoft Copilot (copilot.com): falta criar a conta Microsoft com o e-mail da Sintetica. Sem plano pago.'),
('copilot', 'copilot-2', 'gratuito', 'pending_login', 2, '[VAGA] Microsoft Copilot: falta a segunda conta Microsoft (outro e-mail real).'),
('meta', 'meta-1', 'gratuito', 'pending_login', 1, '[VAGA] Meta AI: precisa de conta Meta (Facebook ou Instagram); disponibilidade no Brasil não confirmada. Decisão do Gabriel se vale criar.'),
('meta', 'meta-2', 'gratuito', 'pending_login', 2, '[VAGA] Meta AI: segunda conta Meta, só se a primeira funcionar no Brasil.'),
('google', 'notebooklm-1', 'gratuito', 'pending_login', 10, '[VAGA] NotebookLM (Gemini Notebook): conta Google da Sintetica. O navegador do app já abriu a tela de cadernos de alguma conta Google (observado 03/11); conferir qual é.'),
('google', 'notebooklm-2', 'gratuito', 'pending_login', 11, '[VAGA] NotebookLM (Gemini Notebook): segunda conta Google (pessoal ou de sócio).'),
-- APIs gratuitas
('jina', 'jina-1', 'gratuito', 'pending_login', 1, '[VAGA] Jina: falta pegar a chave grátis em jina.ai (cofre: jina-1).'),
('jina', 'jina-2', 'gratuito', 'pending_login', 2, '[VAGA] Jina: segunda chave, de outro e-mail real.'),
('groq', 'groq-1', 'gratuito', 'pending_login', 1, '[VAGA] Groq: falta o cadastro em console.groq.com com o Google da Sintetica e criar a chave. Limite é por organização.'),
('groq', 'groq-2', 'gratuito', 'pending_login', 2, '[VAGA] Groq: segunda organização, de outra conta Google real.'),
('openrouter', 'openrouter-1', 'gratuito', 'pending_login', 1, '[VAGA] OpenRouter: falta o cadastro e a chave. NÃO comprar crédito.'),
('openrouter', 'openrouter-2', 'gratuito', 'pending_login', 2, '[VAGA] OpenRouter: segunda conta (limite é por conta, não por chave). NÃO comprar crédito.'),
('cloudflare', 'cloudflare-1', 'gratuito', 'pending_login', 1, '[VAGA] Cloudflare (Workers AI): falta a conta grátis e o token de API. Não adicionar cartão.'),
('cloudflare', 'cloudflare-2', 'gratuito', 'pending_login', 2, '[VAGA] Cloudflare: segunda conta. Não adicionar cartão.'),
('nvidia', 'nvidia-1', 'gratuito', 'pending_login', 1, '[VAGA] NVIDIA (build.nvidia.com): falta a conta de desenvolvedor e a chave nvapi.'),
('nvidia', 'nvidia-2', 'gratuito', 'pending_login', 2, '[VAGA] NVIDIA: segunda conta de desenvolvedor.'),
-- VMs e GPUs (2 por serviço que ainda não está cadastrado)
('kaggle', 'kaggle-1', 'gratuito', 'pending_login', 1, '[VAGA] Kaggle: falta o cadastro com o Google da Sintetica e verificar o telefone (para ligar GPU).'),
('kaggle', 'kaggle-2', 'gratuito', 'pending_login', 2, '[VAGA] Kaggle: segunda conta; não consegui confirmar nos termos se o Kaggle aceita mais de uma conta por pessoa: usar a de outro sócio com o próprio telefone.'),
('lightning', 'lightning-1', 'gratuito', 'pending_login', 1, '[VAGA] Lightning AI: falta o cadastro com o Google da Sintetica, sem cartão.'),
('lightning', 'lightning-2', 'gratuito', 'pending_login', 2, '[VAGA] Lightning AI: segunda conta, sem cartão.'),
('modal', 'modal-1', 'gratuito', 'pending_login', 1, '[VAGA] Modal: falta o cadastro (GitHub ou Google); se pedir cartão, fica fora.'),
('modal', 'modal-2', 'gratuito', 'pending_login', 2, '[VAGA] Modal: segunda conta; se pedir cartão, fica fora.'),
('github', 'codespaces-1', 'gratuito', 'pending_login', 1, '[VAGA] Codespaces: a conta é gabrielsilva-sintetica (cofre: github-sintetica); falta conferir que o Codespaces abre e quantas horas restam em github.com/settings/billing. Não testei.'),
('github', 'codespaces-2', 'gratuito', 'pending_login', 2, '[VAGA] Codespaces: os termos do GitHub permitem uma conta grátis por pessoa: criar só na conta de outra pessoa real (Fernando ou Bruno).'),
('huggingface', 'huggingface-1', 'gratuito', 'pending_login', 1, '[VAGA] Hugging Face: falta o cadastro com o e-mail da Sintetica e o token de leitura; conta com e-mail verificado dá mais cota de ZeroGPU que sem login.'),
('huggingface', 'huggingface-2', 'gratuito', 'pending_login', 2, '[VAGA] Hugging Face: segunda conta de outro sócio.')
on conflict (label) do nothing;

-- ---------------------------------------------------------------- 4. rastreio de cada conta (pedido do Gabriel, 03/11/2026)
-- Campos para acompanhar cada conta da criação ao uso. NENHUM guarda senha, token ou chave: isso fica no cofre (painel.acessos,
-- rótulo = `acesso_rotulo`). `login_email` é só o endereço usado no cadastro.
alter table painel.ai_accounts add column if not exists etapa                  text;         -- vaga | criada | verificada | logada | homologada | em_uso | suspensa
alter table painel.ai_accounts add column if not exists login_email            text;
alter table painel.ai_accounts add column if not exists pessoa                 text;         -- dono real: sintetica | gabriel | fernando | bruno
alter table painel.ai_accounts add column if not exists cadastro_url           text;
alter table painel.ai_accounts add column if not exists acesso_rotulo           text;
alter table painel.ai_accounts add column if not exists perfil_chrome          text;
alter table painel.ai_accounts add column if not exists maquina_padrao         text;         -- grok | vps | gerentes (rodízio, catálogo seção 5)
alter table painel.ai_accounts add column if not exists criada_em              timestamptz;
alter table painel.ai_accounts add column if not exists verificada_em          timestamptz;
alter table painel.ai_accounts add column if not exists ultimo_login_ok_em     timestamptz;
alter table painel.ai_accounts add column if not exists ultimo_teste_em        timestamptz;
alter table painel.ai_accounts add column if not exists ultimo_teste_resultado text;
alter table painel.ai_accounts add column if not exists limite_visto           text;         -- o que a tela da conta mostrou (cota, créditos), com a data
alter table painel.ai_accounts add column if not exists metadata               jsonb not null default '{}'::jsonb;
alter table painel.ai_accounts drop constraint if exists ai_accounts_etapa_check;
alter table painel.ai_accounts add constraint ai_accounts_etapa_check check (etapa is null or etapa in
  ('vaga','criada','verificada','logada','homologada','em_uso','suspensa'));
alter table painel.ai_accounts drop constraint if exists ai_accounts_maquina_padrao_check;
alter table painel.ai_accounts add constraint ai_accounts_maquina_padrao_check check (maquina_padrao is null or maquina_padrao in ('grok','vps','gerentes'));

update painel.ai_accounts set etapa = 'vaga' where etapa is null and notes like '[VAGA]%';
update painel.ai_accounts set etapa = 'em_uso' where etapa is null and state = 'active';
update painel.ai_accounts set acesso_rotulo = label where acesso_rotulo is null and notes like '[VAGA]%';
update painel.ai_accounts a set cadastro_url = v.url
  from (values
    ('kimi','https://www.kimi.com'),('qwen','https://chat.qwen.ai'),('glm','https://chat.z.ai'),('doubao','https://www.dola.com'),
    ('mistral','https://chat.mistral.ai'),('perplexity','https://www.perplexity.ai'),('copilot','https://copilot.com'),('meta','https://www.meta.ai'),
    ('groq','https://console.groq.com'),('openrouter','https://openrouter.ai'),('cloudflare','https://dash.cloudflare.com/sign-up'),
    ('nvidia','https://build.nvidia.com'),('jina','https://jina.ai'),('kaggle','https://www.kaggle.com/account/login'),
    ('lightning','https://lightning.ai'),('modal','https://modal.com'),('huggingface','https://huggingface.co/join')
  ) as v(provider, url)
 where a.provider = v.provider and a.cadastro_url is null and a.notes like '[VAGA]%';

-- histórico de mudança de etapa e estado de cada conta
create table if not exists painel.ai_accounts_historico (
  id          bigint generated always as identity primary key,
  account_id  uuid not null references painel.ai_accounts(id) on delete cascade,
  label       text not null,
  etapa_de    text, etapa_para text,
  state_de    text, state_para text,
  por         text not null default 'sistema',
  quando      timestamptz not null default now()
);
create index if not exists ai_accounts_historico_conta_idx on painel.ai_accounts_historico (account_id, quando desc);
alter table painel.ai_accounts_historico enable row level security;
revoke all on painel.ai_accounts_historico from public, anon, authenticated, service_role;

create or replace function painel._ai_accounts_historico() returns trigger
language plpgsql set search_path = painel, public as $fn$
begin
  if tg_op = 'INSERT' or new.etapa is distinct from old.etapa or new.state is distinct from old.state then
    insert into painel.ai_accounts_historico (account_id, label, etapa_de, etapa_para, state_de, state_para, por)
    values (new.id, new.label, case when tg_op = 'UPDATE' then old.etapa end, new.etapa,
            case when tg_op = 'UPDATE' then old.state end, new.state, coalesce(nullif(current_setting('painel.por', true), ''), 'sistema'));
  end if;
  return new;
end $fn$;
drop trigger if exists trg_ai_accounts_historico on painel.ai_accounts;
create trigger trg_ai_accounts_historico after insert or update on painel.ai_accounts
  for each row execute function painel._ai_accounts_historico();

-- grava o rastro de uma conta por rótulo (só campos de rastreio; recusa qualquer chave que pareça credencial)
-- p: label (obrigatório) + etapa, state, login_email, pessoa, cadastro_url, acesso_rotulo, perfil_chrome, maquina_padrao, tier,
--    criada_em, verificada_em, ultimo_login_ok_em, ultimo_teste_em, ultimo_teste_resultado, limite_visto, limit_resets_at, notes, metadata, por
create or replace function painel.conta_rastro_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare k text; a painel.ai_accounts;
begin
  perform painel._need_object(p);
  if nullif(btrim(p->>'label'), '') is null then raise exception 'label_obrigatorio' using errcode = '22023'; end if;
  for k in select jsonb_object_keys(p) loop
    if k ~* '(senha|password|passwd|secret|token|api_?key|chave|credencial|2fa|totp|cookie)' then
      raise exception 'credencial_nao_vai_aqui: "%" fica no cofre (a2a acesso gravar)', k using errcode = '22023';
    end if;
  end loop;
  select * into a from painel.ai_accounts where label = p->>'label';
  if a.id is null then raise exception 'conta_desconhecida: %', p->>'label' using errcode = '22023'; end if;
  perform set_config('painel.por', coalesce(nullif(p->>'por', ''), 'sistema'), true);
  update painel.ai_accounts set
    etapa = coalesce(nullif(p->>'etapa', ''), etapa),
    state = coalesce(nullif(p->>'state', ''), state),
    tier = coalesce(nullif(p->>'tier', ''), tier),
    login_email = coalesce(nullif(p->>'login_email', ''), login_email),
    pessoa = coalesce(nullif(p->>'pessoa', ''), pessoa),
    cadastro_url = coalesce(nullif(p->>'cadastro_url', ''), cadastro_url),
    acesso_rotulo = coalesce(nullif(p->>'acesso_rotulo', ''), acesso_rotulo),
    perfil_chrome = coalesce(nullif(p->>'perfil_chrome', ''), perfil_chrome),
    maquina_padrao = coalesce(nullif(p->>'maquina_padrao', ''), maquina_padrao),
    criada_em = coalesce(nullif(p->>'criada_em', '')::timestamptz, criada_em),
    verificada_em = coalesce(nullif(p->>'verificada_em', '')::timestamptz, verificada_em),
    ultimo_login_ok_em = coalesce(nullif(p->>'ultimo_login_ok_em', '')::timestamptz, ultimo_login_ok_em),
    ultimo_teste_em = coalesce(nullif(p->>'ultimo_teste_em', '')::timestamptz, ultimo_teste_em),
    ultimo_teste_resultado = coalesce(nullif(p->>'ultimo_teste_resultado', ''), ultimo_teste_resultado),
    limite_visto = coalesce(nullif(p->>'limite_visto', ''), limite_visto),
    limit_resets_at = coalesce(nullif(p->>'limit_resets_at', '')::timestamptz, limit_resets_at),
    notes = coalesce(nullif(p->>'notes', ''), notes),
    metadata = case when jsonb_typeof(p->'metadata') = 'object' then metadata || (p->'metadata') else metadata end,
    updated_at = now()
   where id = a.id
  returning * into a;
  return jsonb_build_object('label', a.label, 'etapa', a.etapa, 'state', a.state);
end $fn$;
revoke all on function painel.conta_rastro_gravar(jsonb) from public, anon, authenticated;
grant execute on function painel.conta_rastro_gravar(jsonb) to service_role;

-- lista o rastro (filtros: provider, etapa, label); nenhum campo de credencial existe para listar
create or replace function painel.contas_rastro_listar(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.provider, x.failover_order, x.label), '[]'::jsonb) from (
    select a.provider, a.label, a.tier, a.state, a.etapa, a.failover_order, a.login_email, a.pessoa, a.cadastro_url, a.acesso_rotulo,
           a.perfil_chrome, a.maquina_padrao, a.criada_em, a.verificada_em, a.ultimo_login_ok_em, a.ultimo_teste_em,
           a.ultimo_teste_resultado, a.limite_visto, a.limit_resets_at, a.notes, a.updated_at
      from painel.ai_accounts a
     where (nullif(p->>'provider', '') is null or a.provider = p->>'provider')
       and (nullif(p->>'etapa', '') is null or a.etapa = p->>'etapa')
       and (nullif(p->>'label', '') is null or a.label = p->>'label')
  ) x;
$fn$;
revoke all on function painel.contas_rastro_listar(jsonb) from public, anon, authenticated;
grant execute on function painel.contas_rastro_listar(jsonb) to service_role;

-- tipo e serviço das vagas (mesmo vocabulário da seção Contas)
update painel.ai_accounts set
  tipo = case
           when provider in ('kaggle','lightning','modal','huggingface') or label like 'codespaces-%' then 'vm'
           when provider in ('groq','openrouter','cloudflare','nvidia','jina') then 'api_modelo'
           else 'worker_navegador' end,
  servico = coalesce(servico, regexp_replace(label, '-[0-9]+$', ''))
 where etapa = 'vaga' and tipo is null;
