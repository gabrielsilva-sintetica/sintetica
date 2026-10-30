-- Indústrias e Especialistas (pedido do Gabriel, 2026-10-30, pelo chat de controle):
-- * As VMs passam a se chamar Indústrias: a camada `fabrica` (o slug fica igual) aparece como "Indústrias", e todo
--   texto do Manual de Bordo que dizia "Fábrica" diz "Indústria".
-- * Os Especialistas (Distilla, Veluna, Zombee, Prompt-Lens) ficam fora da hierarquia: cada um tem estação própria
--   ligada direto ao Vega. A camada `agente` (slug igual) aparece como "Especialistas", com `fora_da_hierarquia` e
--   `ligado_a: sol`; as outras camadas trazem `fora_da_hierarquia: false`.
-- Idempotente.

set search_path = painel, public;

create or replace function painel.list_manual_de_bordo(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select jsonb_build_object(
    'camadas', jsonb_build_array(
      jsonb_build_object('camada', 'sol', 'nome', 'Sol', 'fora_da_hierarquia', false,
                         'narrativa', 'O Vega: decide, conversa com o Gabriel e despacha.'),
      jsonb_build_object('camada', 'diretor', 'nome', 'Diretores', 'fora_da_hierarquia', false, 'ligado_a', 'sol',
                         'narrativa', 'Estações de comando: os Grok Bots que orquestram, criam e operam os outros, 24 h por rotina.'),
      jsonb_build_object('camada', 'gerente', 'nome', 'Gerentes', 'fora_da_hierarquia', false, 'ligado_a', 'diretor',
                         'narrativa', 'Cruzadores: os coders de desktop que tocam o trabalho de código com contexto e repositório.'),
      jsonb_build_object('camada', 'fabrica', 'nome', 'Indústrias', 'fora_da_hierarquia', false, 'ligado_a', 'diretor',
                         'narrativa', 'As VMs: estaleiros e fundições que sobem, executam um trabalho inteiro e somem (Cursor Cloud, Colab, máquina do Grok).'),
      jsonb_build_object('camada', 'worker', 'nome', 'Workers', 'fora_da_hierarquia', false, 'ligado_a', 'diretor',
                         'narrativa', 'Drones: chats de navegador para tarefas curtas e baratas (DeepSeek, Gemini, ChatGPT, Grok, Claude, Origin).'),
      jsonb_build_object('camada', 'agente', 'nome', 'Especialistas', 'fora_da_hierarquia', true, 'ligado_a', 'sol',
                         'narrativa', 'Fora da hierarquia: cada especialista tem estação própria, ligada direto ao Vega (Distilla, Veluna, Zombee, Prompt-Lens).')),
    'itens', coalesce((select jsonb_agg(to_jsonb(m) - 'atualizado_em' || jsonb_build_object('atualizado_em', m.atualizado_em)
                                        order by array_position(array['sol','diretor','gerente','fabrica','worker','agente'], m.camada), m.ordem, m.nome)
                         from painel.manual_de_bordo m
                        where (nullif(p->>'camada', '') is null or m.camada = p->>'camada')
                          and (nullif(p->>'status', '') is null or m.status = p->>'status')), '[]'::jsonb))
$fn$;
revoke all on function painel.list_manual_de_bordo(jsonb) from public, anon, authenticated;
grant execute on function painel.list_manual_de_bordo(jsonb) to service_role;

-- "Fábrica" vira "Indústria" em todo texto das fichas
create or replace function pg_temp.industria(t text) returns text language sql immutable as
$$ select replace(replace(t, 'Fábrica', 'Indústria'), 'fábrica', 'indústria') $$;

update painel.manual_de_bordo set
  nome = pg_temp.industria(nome), narrativa = pg_temp.industria(narrativa), onde = pg_temp.industria(onde),
  conta = pg_temp.industria(conta), custo = pg_temp.industria(custo), como_chamar = pg_temp.industria(como_chamar),
  limites = pg_temp.industria(limites),
  para_que = (select coalesce(array_agg(pg_temp.industria(x) order by i), '{}') from unnest(para_que) with ordinality u(x, i)),
  nao_usar = (select coalesce(array_agg(pg_temp.industria(x) order by i), '{}') from unnest(nao_usar) with ordinality u(x, i)),
  atualizado_em = now()
 where concat_ws(' ', nome, narrativa, onde, conta, custo, como_chamar, limites, array_to_string(para_que, ' '), array_to_string(nao_usar, ' '))
       ilike '%ábrica%';

-- Especialistas: a narrativa diz que a estação é própria e ligada ao Vega
update painel.manual_de_bordo set
  narrativa = narrativa || ' (estação própria, ligada ao Vega)',
  atualizado_em = now()
 where camada = 'agente' and narrativa not like '%ligada ao Vega%';
