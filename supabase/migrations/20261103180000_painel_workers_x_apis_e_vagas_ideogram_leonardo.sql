-- Separa, no Manual de Bordo, Worker de navegador (chat) de API de modelo (pedido do Gabriel, 03/11/2026: "separe claramente o que são os
-- workers e o que são as APIs de modelo; primeiro vamos focar nos workers") e completa as vagas dos workers de imagem que ficaram sem conta
-- numerada (Ideogram e Leonardo, 2 vagas cada). Aditiva e idempotente. Sem credencial.
set search_path = painel, public;

-- as APIs de modelo deixam de se chamar "Drone" (drone = worker de navegador); a camada continua `worker` (o check de camada não muda)
update painel.manual_de_bordo set narrativa = regexp_replace(narrativa, '^Drone · ', 'API de modelo · '), atualizado_em = now()
 where slug in ('mistral-api','jina-reader','gemini-api-gratis','groq-api','openrouter-free','cloudflare-workers-ai','nvidia-nim','github-models','cerebras-api')
   and narrativa like 'Drone · %';

alter table painel.ai_accounts drop constraint if exists ai_accounts_provider_check;
alter table painel.ai_accounts add constraint ai_accounts_provider_check check (provider in (
  'claude','antigravity','gpt','cursor','grok','colab','gemini','deepseek','github','google','vercel','supabase','fly','other',
  'claude_api','gemini_api','xai_api','openai_api',
  'kimi','qwen','glm','doubao','mistral','perplexity','copilot','meta','groq','openrouter','cloudflare','nvidia','jina',
  'kaggle','lightning','modal','huggingface','ideogram','leonardo'));

insert into painel.ai_accounts (provider, label, tier, state, failover_order, notes, etapa, tipo, servico, acesso_rotulo, cadastro_url, metadata) values
('ideogram', 'ideogram-1', 'gratuito', 'pending_login', 1, '[VAGA] Ideogram: falta o cadastro com o Google da Sintetica. Limite do grátis só na tela da conta (terceiros: cerca de 10 prompts por dia).', 'vaga', 'worker_navegador', 'ideogram', 'ideogram-1', 'https://ideogram.ai', '{"email_planejado":"gabrielsilva@sinteticasolutions.com.br"}'),
('ideogram', 'ideogram-2', 'gratuito', 'pending_login', 2, '[VAGA] Ideogram: falta o cadastro com o Google pessoal.', 'vaga', 'worker_navegador', 'ideogram', 'ideogram-2', 'https://ideogram.ai', '{"email_planejado":"silva.gab.music539@gmail.com"}'),
('leonardo', 'leonardo-1', 'gratuito', 'pending_login', 1, '[VAGA] Leonardo: falta o cadastro com o Google da Sintetica. Limite do grátis só na tela da conta (terceiros: cerca de 150 créditos por dia).', 'vaga', 'worker_navegador', 'leonardo', 'leonardo-1', 'https://leonardo.ai', '{"email_planejado":"gabrielsilva@sinteticasolutions.com.br"}'),
('leonardo', 'leonardo-2', 'gratuito', 'pending_login', 2, '[VAGA] Leonardo: falta o cadastro com o Google pessoal.', 'vaga', 'worker_navegador', 'leonardo', 'leonardo-2', 'https://leonardo.ai', '{"email_planejado":"silva.gab.music539@gmail.com"}')
on conflict (label) do nothing;

update painel.manual_de_bordo set conta = 'ideogram-1 e ideogram-2 (vagas)', atualizado_em = now() where slug = 'ideogram-web';
update painel.manual_de_bordo set conta = 'leonardo-1 e leonardo-2 (vagas)', atualizado_em = now() where slug = 'leonardo-web';
