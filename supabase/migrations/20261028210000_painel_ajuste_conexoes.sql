-- Ajuste dos endereços de checagem: o Fly responde com o token em /machines; a API do painel é checada pelo /readyz sem token.
update painel.connections set base_url = 'https://api.fly.io' where slug = 'fly';
update painel.connections set base_url = 'https://sintetica-painel.fly.dev/readyz', secret_name = null where slug = 'painel-api';
