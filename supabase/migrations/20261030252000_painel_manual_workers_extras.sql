-- Manual de Bordo: workers e fábricas gratuitos extras (pedido do Gabriel, 2026-10-30: "todas as opções gratuitas ...
-- usar essas IAs onde for possível ... elementos gráficos básicos, análise de documentos, pesquisas, escrita de código
-- simples, edições de JSONs, debuggings secundários, desenvolvimento de artefatos, buscas de dados ... o tempo inteiro
-- como Workers extras"). Ficam como candidatos até o Grok Machine ter a conta e o teste passar; aí viram homologados.
-- Também amplia o "para que" dos workers que já existem. Idempotente.

set search_path = painel, public;

insert into painel.manual_de_bordo (slug, camada, nome, narrativa, tipo, provedor, onde, conta, custo, para_que, nao_usar, como_chamar, limites, status, ordem) values
('kimi-web', 'worker', 'Kimi no navegador', 'Drone · Leitor de documentos', 'other', 'moonshot', 'kimi.com', 'google-sintetica (a criar)', 'gratuito com limite',
 array['análise de documentos longos e PDFs','pesquisa com muitas fontes','resumo e extração de dados','código simples e edição de JSON'], array['imagem de alto nível'],
 'a2a worker upsert --tipo other --provedor moonshot', 'agente: cerca de 6 tarefas por mês no gratuito; chat comum mais folgado', 'candidato', 58),
('qwen-web', 'worker', 'Qwen Chat', 'Drone · Multiuso', 'other', 'alibaba', 'chat.qwen.ai', 'google-sintetica (a criar)', 'gratuito',
 array['imagem e elementos gráficos básicos','análise de imagem e documento','código simples, JSON e debugging secundário','artefatos (HTML e componentes simples)'], array['peça de altíssimo nível'],
 'a2a worker upsert --tipo other --provedor alibaba', 'a conferir', 'candidato', 59),
('glm-web', 'worker', 'GLM no navegador (z.ai)', 'Drone · Código e artefatos', 'other', 'zhipu', 'chat.z.ai', 'google-sintetica (a criar)', 'gratuito',
 array['código simples e artefatos','debugging secundário','pesquisa'], array['dado sensível de cliente'],
 'a2a worker upsert --tipo other --provedor zhipu', 'a conferir', 'candidato', 60),
('doubao-web', 'worker', 'Doubao no navegador', 'Drone · Imagem rápida', 'other', 'bytedance', 'doubao.com', 'google-sintetica (a criar)', 'gratuito',
 array['imagem e elementos gráficos básicos em volume','texto curto e tradução'], array['peça de altíssimo nível'],
 'a2a worker upsert --tipo other --provedor bytedance', 'a conferir', 'candidato', 61),
('lightning-ai', 'fabrica', 'Lightning AI Studios', 'Fundição (candidata)', 'cloud_vm', 'lightning', 'lightning.ai', 'google-sintetica (a criar)', 'crédito gratuito mensal (a conferir)',
 array['GPU de reserva e notebooks persistentes'], array['usar antes de homologar'], 'a homologar pelo Grok Machine', 'a conferir', 'candidato', 50),
('modal', 'fabrica', 'Modal', 'Fundição (candidata)', 'cloud_vm', 'modal', 'modal.com', 'google-sintetica (a criar)', 'US$ 30 de crédito por mês (a conferir se pede cartão; se pedir, fica fora)',
 array['execução serverless de scripts e GPU por minuto'], array['usar antes de homologar'], 'a homologar pelo Grok Machine', 'a conferir', 'candidato', 51)
on conflict (slug) do update set
  camada = excluded.camada, nome = excluded.nome, narrativa = excluded.narrativa, tipo = excluded.tipo, provedor = excluded.provedor,
  onde = excluded.onde, conta = excluded.conta, custo = excluded.custo, para_que = excluded.para_que, nao_usar = excluded.nao_usar,
  como_chamar = excluded.como_chamar, limites = excluded.limites, status = excluded.status, ordem = excluded.ordem, atualizado_em = now();

-- os workers que já existem também fazem esses trabalhos de apoio
update painel.manual_de_bordo set
  para_que = array['primeiro destino de texto: pesquisa, raciocínio longo, revisão, resumo, tradução','análise de documentos e busca de dados',
                   'código simples, edição de JSON e debugging secundário','artefatos de texto e código'],
  atualizado_em = now()
 where slug = 'deepseek';
update painel.manual_de_bordo set
  para_que = array['imagem 4K e animação complexa','elementos gráficos básicos','análise de documentos e pesquisa com o Google'],
  atualizado_em = now()
 where slug = 'gemini-web';
update painel.manual_de_bordo set
  para_que = array['volume de imagem e vídeo','elementos gráficos básicos','notícias, X e busca de dados'],
  atualizado_em = now()
 where slug = 'grok-web';
