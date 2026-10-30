-- O projeto "Aprendizado de front" é o Distilla, o subagente de front-end do Vega (Gabriel, 2026-10-30): o repositório
-- aprendizado-frontend virou a base dele. Só o nome e o resumo mudam; o slug fica (agentes, tarefas e links usam).
update painel.projects
   set name = 'Distilla',
       summary = 'Distilla: subagente de front-end do Vega (design, geração de mídia e componentes), com a base de conhecimento do repositório aprendizado-frontend.',
       updated_at = now()
 where slug = 'aprendizado-frontend';
