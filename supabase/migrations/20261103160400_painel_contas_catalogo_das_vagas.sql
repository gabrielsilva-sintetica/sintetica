-- Contas: o catálogo do assistente passa a cobrir as vagas do catálogo de Workers e VMs (migration 20261103170000, outra sessão): o
-- `servico` de cada vaga é o slug do catálogo e o `label` é `<servico>-<n>`, então `conta_nomes({label})` acha serviço e nome e os
-- botões "Testar de novo", "Colar chave" e "Login feito" da tela valem para todas. Troca também os serviços de Worker do primeiro
-- desenho (chatgpt-web, gemini-web, grok-web, deepseek-web, claude-web) pelos slugs reais das contas. Workers e VMs novos NÃO mexem em
-- `contas_ativas` (camada nula): a conta que vale em cada camada continua sendo decisão da troca de contas. Só nomes e URLs públicas.
-- Aditiva e idempotente.
set search_path = painel, public;

delete from painel.contas_catalogo where slug in ('chatgpt-web', 'gemini-web', 'grok-web', 'deepseek-web', 'claude-web')
  and not exists (select 1 from painel.ai_accounts a where a.servico = contas_catalogo.slug and a.label not like contas_catalogo.prefixo_label || '-%');

-- Workers de navegador: login e senha (ou chave) no cofre; sem prova automática, a vaga espera "Login feito"
insert into painel.contas_catalogo (slug, nome, tipo, provider, camada, prefixo_label, segredo_rotulo, segredo_obrigatorio, url_login, instrucoes, usado_para, campos, ordem)
select v.slug, v.nome, 'worker_navegador', v.provider, null, v.slug, 'Senha', false, v.url,
       'Login em janela do navegador (Worker). Cole a senha só se ela ainda não estiver no cofre; quem entra de fato é o Gabriel ou o Grok Machine, num perfil próprio do Chrome. Fica como vaga pendente até o botão Login feito.',
       array['worker ' || v.slug], '[{"id":"login","rotulo":"E-mail ou usuário","tipo":"email","obrigatorio":false}]'::jsonb, v.ordem
  from (values
    ('gpt-free', 'ChatGPT grátis (navegador)', 'gpt', 'https://chatgpt.com', 50),
    ('gemini', 'Gemini (navegador)', 'gemini', 'https://gemini.google.com', 51),
    ('grok', 'Grok na web (navegador)', 'grok', 'https://grok.com', 52),
    ('deepseek', 'DeepSeek (navegador)', 'deepseek', 'https://chat.deepseek.com', 53),
    ('claude-web', 'Claude na web (navegador)', 'claude', 'https://claude.ai', 54),
    ('copilot', 'Microsoft Copilot (navegador)', 'copilot', 'https://copilot.com', 55),
    ('dola', 'Dola / Doubao (navegador)', 'doubao', 'https://www.dola.com', 56),
    ('glm', 'Z.ai GLM (navegador)', 'glm', 'https://chat.z.ai', 57),
    ('kimi', 'Kimi (navegador)', 'kimi', 'https://www.kimi.com', 58),
    ('meta', 'Meta AI (navegador)', 'meta', 'https://www.meta.ai', 59),
    ('mistral', 'Le Chat (Mistral)', 'mistral', 'https://chat.mistral.ai', 60),
    ('perplexity', 'Perplexity (navegador)', 'perplexity', 'https://www.perplexity.ai', 61),
    ('qwen', 'Qwen Chat (navegador)', 'qwen', 'https://chat.qwen.ai', 62),
    ('notebooklm', 'NotebookLM (navegador)', 'google', 'https://notebooklm.google.com', 63),
    ('cursor', 'Cursor/Origin grátis (navegador)', 'cursor', 'https://cursor.com', 64)
  ) as v(slug, nome, provider, url, ordem)
on conflict (slug) do update set nome = excluded.nome, tipo = excluded.tipo, provider = excluded.provider, camada = excluded.camada,
  prefixo_label = excluded.prefixo_label, segredo_rotulo = excluded.segredo_rotulo, segredo_obrigatorio = excluded.segredo_obrigatorio,
  url_login = excluded.url_login, instrucoes = excluded.instrucoes, usado_para = excluded.usado_para, campos = excluded.campos, ordem = excluded.ordem;

-- APIs gratuitas (chave): prova com uma chamada de leitura quando o serviço tem uma barata; sem ela, a vaga espera "Marcar como ativa"
insert into painel.contas_catalogo (slug, nome, tipo, provider, camada, prefixo_label, env_prefixo, base_url, teste, campos, segredo_rotulo, segredo_obrigatorio, url_login, instrucoes, usado_para, ordem) values
 ('groq', 'Groq (API gratuita)', 'api_modelo', 'groq', null, 'groq', 'GROQ_API_KEY_', 'https://api.groq.com',
  '{"url":"https://api.groq.com/openai/v1/models","auth":"bearer"}', '[]', 'Chave da API da Groq', true, 'https://console.groq.com/keys', 'Crie a chave no console da Groq e cole. Prova: lista de modelos. Plano gratuito, sem cartão.', array['geração rápida'], 70),
 ('openrouter', 'OpenRouter (modelos gratuitos)', 'api_modelo', 'openrouter', null, 'openrouter', 'OPENROUTER_API_KEY_', 'https://openrouter.ai',
  '{"url":"https://openrouter.ai/api/v1/auth/key","auth":"bearer"}', '[]', 'Chave da API do OpenRouter', true, 'https://openrouter.ai/keys', 'Crie a chave e cole. Prova: /auth/key. Não comprar crédito.', array['modelos gratuitos'], 71),
 ('nvidia', 'NVIDIA build (API gratuita)', 'api_modelo', 'nvidia', null, 'nvidia', 'NVIDIA_API_KEY_', 'https://integrate.api.nvidia.com',
  '{"url":"https://integrate.api.nvidia.com/v1/models","auth":"bearer"}', '[]', 'Chave nvapi-...', true, 'https://build.nvidia.com', 'Crie a chave de desenvolvedor e cole. Prova: lista de modelos.', array['modelos gratuitos'], 72),
 ('jina', 'Jina (API gratuita)', 'api_modelo', 'jina', null, 'jina', 'JINA_API_KEY_', 'https://api.jina.ai',
  null, '[]', 'Chave da API da Jina', true, 'https://jina.ai', 'Pegue a chave grátis e cole. Sem prova automática barata: depois de colar, use Marcar como ativa.', array['leitura de páginas e embeddings'], 73),
 ('cloudflare', 'Cloudflare Workers AI', 'api_modelo', 'cloudflare', null, 'cloudflare', 'CLOUDFLARE_API_TOKEN_', 'https://api.cloudflare.com',
  '{"url":"https://api.cloudflare.com/client/v4/user/tokens/verify","auth":"bearer"}', '[]', 'Token de API da Cloudflare', true, 'https://dash.cloudflare.com/profile/api-tokens', 'Crie o token (conta grátis, sem cartão) e cole. Prova: /user/tokens/verify.', array['Workers AI'], 74)
on conflict (slug) do update set nome = excluded.nome, tipo = excluded.tipo, provider = excluded.provider, camada = excluded.camada,
  prefixo_label = excluded.prefixo_label, env_prefixo = excluded.env_prefixo, base_url = excluded.base_url, teste = excluded.teste, campos = excluded.campos,
  segredo_rotulo = excluded.segredo_rotulo, segredo_obrigatorio = excluded.segredo_obrigatorio, url_login = excluded.url_login,
  instrucoes = excluded.instrucoes, usado_para = excluded.usado_para, ordem = excluded.ordem;

-- VMs e nuvens gratuitas
insert into painel.contas_catalogo (slug, nome, tipo, provider, camada, prefixo_label, base_url, teste, campos, segredo_rotulo, segredo_obrigatorio, url_login, instrucoes, usado_para, ordem) values
 ('kaggle', 'Kaggle (notebooks com GPU)', 'vm', 'kaggle', null, 'kaggle', null, null, '[{"id":"login","rotulo":"E-mail ou usuário","tipo":"email","obrigatorio":false}]', 'Senha', false, 'https://www.kaggle.com/account/login', 'Conta do Kaggle (GPU exige telefone verificado). Vaga pendente até o botão Login feito.', array['VM gratuita'], 80),
 ('lightning', 'Lightning AI', 'vm', 'lightning', null, 'lightning', null, null, '[{"id":"login","rotulo":"E-mail ou usuário","tipo":"email","obrigatorio":false}]', 'Senha', false, 'https://lightning.ai', 'Conta sem cartão. Vaga pendente até o botão Login feito.', array['VM gratuita'], 81),
 ('modal', 'Modal', 'vm', 'modal', null, 'modal', null, null, '[{"id":"login","rotulo":"E-mail ou usuário","tipo":"email","obrigatorio":false}]', 'Senha', false, 'https://modal.com', 'Se pedir cartão, fica fora. Vaga pendente até o botão Login feito.', array['VM gratuita'], 82),
 ('codespaces', 'GitHub Codespaces', 'vm', 'github', null, 'codespaces', null, null, '[{"id":"login","rotulo":"Usuário do GitHub","tipo":"texto","obrigatorio":false}]', 'Senha', false, 'https://github.com/codespaces', 'Uma conta grátis por pessoa. Vaga pendente até o botão Login feito.', array['VM gratuita'], 83),
 ('huggingface', 'Hugging Face', 'vm', 'huggingface', null, 'huggingface', 'https://huggingface.co',
  '{"url":"https://huggingface.co/api/whoami-v2","auth":"bearer"}', '[]', 'Token de acesso (hf_...)', true, 'https://huggingface.co/settings/tokens', 'Crie o token de leitura e cole. Prova: whoami.', array['ZeroGPU', 'modelos'], 84)
on conflict (slug) do update set nome = excluded.nome, tipo = excluded.tipo, provider = excluded.provider, camada = excluded.camada,
  prefixo_label = excluded.prefixo_label, base_url = excluded.base_url, teste = excluded.teste, campos = excluded.campos,
  segredo_rotulo = excluded.segredo_rotulo, segredo_obrigatorio = excluded.segredo_obrigatorio, url_login = excluded.url_login,
  instrucoes = excluded.instrucoes, usado_para = excluded.usado_para, ordem = excluded.ordem;
