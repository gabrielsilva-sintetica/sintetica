set search_path = painel, public;
-- O timer das skills da plataforma (scripts/camadas/atualizar-skills.mjs, a cada 10 min na VPS) entra na frota do painel como os
-- outros timers: o batimento-da-vps lê o systemd pela metadata.unidade e atualiza o estado.
insert into painel.agents (slug, kind, display_name, host, status, role, surface, description, metadata)
values ('vps-timer-skills-das-camadas', 'other', 'Timer: skills da Claude Platform', 'srv2113244', 'offline', 'hosted', 'cli',
        'Reenvia como versão nova as skills dos agentes gerenciados quando os MDs do repositório mudam (por hash, 10 min); os agentes usam a versão latest.',
        jsonb_build_object('camada', 'agente', 'unidade', 'skills-das-camadas', 'escopo', 'user', 'tipo', 'timer', 'pai_slug', 'vps-sintetica'))
on conflict (slug) do update set display_name = excluded.display_name, description = excluded.description,
  metadata = painel.agents.metadata || excluded.metadata, updated_at = now();
update painel.agents c set parent_agent_id = p.id
  from painel.agents p
 where c.slug = 'vps-timer-skills-das-camadas' and p.slug = 'vps-sintetica' and c.parent_agent_id is distinct from p.id;
