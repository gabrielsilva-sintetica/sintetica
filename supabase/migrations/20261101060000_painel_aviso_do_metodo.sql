-- O método do leitor e as regras do Gabriel como TEXTO NO BANCO, acompanhando todo envio (pedido do Gabriel, 01/11/2026).
-- Frase dele: "Eu quero até na porra do Supabase, que tenha um Prompt com TODAS AS REGRAS salvo como texto em TODO envio
-- das tables, para garantir 100% que o tempo inteiro os agentes vão seguir tudo perfeitamente".
-- Fonte única no repositório: processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md e docs/integracoes/aviso-do-metodo.txt;
-- regras na íntegra: processo/06 e processo/07 (copiadas sem edição; nenhuma regra nova, R13).
--
--  * `painel.avisos_do_metodo`: versionada; uma linha ativa. Atualiza-se por `painel.aviso_gravar` (um lugar só).
--  * `painel.aviso_do_metodo(p)`: devolve o texto ativo (`{"completo": true}` junta as regras 06 e 07 na íntegra).
--  * `painel._com_aviso(jsonb)`: objeto ganha a chave `aviso_do_metodo`; lista de objetos, a chave em cada item.
--  * As funções que entregam trabalho e contexto aos agentes são embrulhadas: a original vira `_<nome>_base` (mesmo
--    corpo) e a de sempre, com a mesma assinatura, chama a base e acrescenta o campo. Quem não lê o campo não quebra.
--  * `comment on` do schema e das tabelas leva o ponteiro.
-- Aditiva e idempotente. Sem trava e sem filtro.

set search_path = painel, public;

create table if not exists painel.avisos_do_metodo (
  id             bigint generated always as identity primary key,
  versao         int not null unique,
  texto          text not null check (length(btrim(texto)) > 0),
  regras_06      text,
  orientacoes_07 text,
  origem         text not null,
  ativo          boolean not null default true,
  criado_em      timestamptz not null default now()
);
create unique index if not exists avisos_do_metodo_um_ativo on painel.avisos_do_metodo (ativo) where ativo;
alter table painel.avisos_do_metodo enable row level security;
revoke all on painel.avisos_do_metodo from public, anon, authenticated, service_role;

create or replace function painel.aviso_do_metodo(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce((
    select jsonb_build_object('versao', a.versao, 'texto', a.texto,
             'fonte', 'processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md; regras na íntegra: processo/06 e processo/07',
             'atualizado_em', a.criado_em)
           || case when coalesce((p->>'completo')::boolean, false)
                   then jsonb_build_object('regras_06', a.regras_06, 'orientacoes_07', a.orientacoes_07) else '{}'::jsonb end
      from painel.avisos_do_metodo a where a.ativo), '{}'::jsonb);
$fn$;

create or replace function painel.aviso_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_ant painel.avisos_do_metodo; v_nova int;
begin
  if nullif(btrim(p->>'texto'), '') is null then raise exception 'texto_obrigatorio' using errcode = '22023'; end if;
  select * into v_ant from painel.avisos_do_metodo where ativo;
  v_nova := coalesce((select max(versao) from painel.avisos_do_metodo), 0) + 1;
  update painel.avisos_do_metodo set ativo = false where ativo;
  insert into painel.avisos_do_metodo (versao, texto, regras_06, orientacoes_07, origem)
  values (v_nova, p->>'texto', coalesce(p->>'regras_06', v_ant.regras_06), coalesce(p->>'orientacoes_07', v_ant.orientacoes_07),
          coalesce(nullif(p->>'origem', ''), 'aviso_gravar'));
  return painel.aviso_do_metodo('{}'::jsonb);
end $fn$;

create or replace function painel._com_aviso(j jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_av jsonb;
begin
  select to_jsonb(a.texto) into v_av from painel.avisos_do_metodo a where a.ativo;
  if v_av is null then return j; end if;
  if jsonb_typeof(j) = 'object' then
    return j || jsonb_build_object('aviso_do_metodo', v_av);
  elsif jsonb_typeof(j) = 'array' then
    return coalesce((select jsonb_agg(case when jsonb_typeof(x) = 'object' then x || jsonb_build_object('aviso_do_metodo', v_av) else x end order by o)
                       from jsonb_array_elements(j) with ordinality t(x, o)), '[]'::jsonb);
  end if;
  return j;
end $fn$;

revoke all on function painel.aviso_do_metodo(jsonb), painel.aviso_gravar(jsonb), painel._com_aviso(jsonb) from public, anon, authenticated;
grant execute on function painel.aviso_do_metodo(jsonb), painel.aviso_gravar(jsonb) to service_role;

-- Embrulho das funções que entregam trabalho e contexto aos agentes (mesma assinatura, mesma permissão).
do $embrulho$
declare
  r record;
begin
  for r in select * from (values
    ('pull_commands',        'p_agent text, p_after_seq bigint default 0, p_limit int default 20', 'p_agent, p_after_seq, p_limit', 'text,bigint,int', 'volatile'),
    ('peek_commands',        'p jsonb default ''{}''::jsonb', 'p', 'jsonb', 'stable'),
    ('list_agent_messages',  'p jsonb default ''{}''::jsonb', 'p', 'jsonb', 'stable'),
    ('list_system_notices',  'p jsonb default ''{}''::jsonb', 'p', 'jsonb', 'stable'),
    ('list_manual_de_bordo', 'p jsonb default ''{}''::jsonb', 'p', 'jsonb', 'stable'),
    ('despachar_sugestao',   'p jsonb', 'p', 'jsonb', 'volatile'),
    ('memoria_buscar',       'p jsonb', 'p', 'jsonb', 'volatile'),
    ('memoria_indice',       'p jsonb default ''{}''::jsonb', 'p', 'jsonb', 'stable'),
    ('claim_packet',         'p_code text, p_agent text', 'p_code, p_agent', 'text,text', 'volatile')
  ) as t(nome, args_decl, args_call, tipos, vol)
  loop
    -- a base só nasce uma vez: reaplicar a migration não embrulha de novo
    if to_regprocedure(format('painel.%I(%s)', '_' || r.nome || '_base', r.tipos)) is null
       and to_regprocedure(format('painel.%I(%s)', r.nome, r.tipos)) is not null then
      execute format('alter function painel.%I(%s) rename to %I', r.nome, r.tipos, '_' || r.nome || '_base');
      execute format('create or replace function painel.%I(%s) returns jsonb language sql %s security definer set search_path = painel, public as $b$ select painel._com_aviso(painel.%I(%s)) $b$',
                     r.nome, r.args_decl, r.vol, '_' || r.nome || '_base', r.args_call);
      execute format('revoke all on function painel.%I(%s) from public, anon, authenticated, service_role', '_' || r.nome || '_base', r.tipos);
      execute format('revoke all on function painel.%I(%s) from public, anon, authenticated', r.nome, r.tipos);
      execute format('grant execute on function painel.%I(%s) to service_role', r.nome, r.tipos);
    end if;
  end loop;
end $embrulho$;

-- Ponteiro em comentário no schema e em toda tabela do painel (acrescenta uma vez).
do $comentarios$
declare r record; v_ptr constant text := ' | MÉTODO DO GABRIEL: leia processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md (regras na íntegra: processo/06 e 07); o texto vivo está em painel.aviso_do_metodo() e acompanha toda leitura dos agentes.';
begin
  execute format('comment on schema painel is %L', coalesce(obj_description('painel'::regnamespace, 'pg_namespace'), 'Schema do painel A2A da Sintetica') || case when coalesce(obj_description('painel'::regnamespace, 'pg_namespace'), '') like '%MÉTODO DO GABRIEL%' then '' else v_ptr end);
  for r in select c.oid, c.relname from pg_class c where c.relnamespace = 'painel'::regnamespace and c.relkind = 'r' loop
    if coalesce(obj_description(r.oid, 'pg_class'), '') not like '%MÉTODO DO GABRIEL%' then
      execute format('comment on table painel.%I is %L', r.relname, coalesce(obj_description(r.oid, 'pg_class'), r.relname) || v_ptr);
    end if;
  end loop;
end $comentarios$;

-- Versão 1: textos copiados sem edição de docs/integracoes/aviso-do-metodo.txt e de processo/06 e 07 (01/11/2026).
insert into painel.avisos_do_metodo (versao, texto, regras_06, orientacoes_07, origem)
select 1, $aviso$MÉTODO DO GABRIEL (leia sempre; fonte: processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md; regras na íntegra: processo/06 e 07)
1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
4. Código antes de IA; terceirizar com a frota (L6); repositório pelo Cloud Cursor/Origin (L8); teste de fluxo sem modelo (L7).
5. Modelos: Vega e Edwin Haiku 5.5 médio; Distilla Sonnet 5.5 médio; Spider Sonnet 5.5 baixo; consultar_opus Opus 5.5 baixo; scout e worker Haiku baixo.
6. Nunca criar regra que o Gabriel não falou (R13). Seguir isto em toda tarefa, sempre.$aviso$, $r$# As regras do Gabriel, na íntegra

```
Projeto:     Sintetica (estrutura multi-agêntica / A2A)
Família:     Execução (fonte primária)
Origem:      texto do Gabriel Silva, enviado de novo em 2026-10-30, copiado sem edição
Precedência: vale mais do que qualquer resumo (`01` a `05`), qualquer prompt, qualquer guia e qualquer memória de agente
```

> **Estas são as regras do Gabriel, e só dele.** Nenhum agente cria regra, proibição, trava ou portão de OK que ele não tenha falado (R13). Achado técnico é fato, não proibição. Os artigos `01` a `04` organizam estas regras por assunto; **em caso de diferença, vale o texto abaixo**. Abaixo do texto dele há só um mapa de onde cada ritual detalhado mora.

## Texto do Gabriel (30/10/2026), sem edição

#REGRAS TODAS QUE USO

* Ritual de Sessão
* Version Comparison Daily
* Critical Debugs
* Primeiras Ações do Dia

* Relatório de Execuções Detalhado e Resumido
* Relatório de Modificações Detalhado e Resumido (modificações estruturais, críticas ou criações de novas pastas na raíz, novas integrações, etc, em comparação à versão anterior)
* Relatório de Features/Correções (prático, focado no negócio, nos clientes finais, na prática, menos técnico)
* Higiene de Pastas: após merge de branches e testes tanto aqui no ambiente, como testes manuais da minha parte, você deve me perguntar se está tudo ok (e me avisar de erros encontrados ou se está tudo bem) e então, higienizar as pastas criadas, excluindo o que não precisa mais e colocando tudo na pasta Main. Haverão situações onde faz sentido manter as pastas das Branches, mas no geral, após merge, é importante limpar o excesso de pastas.

* Todo repositório deve ser feito de forma melindrosamente organizada em subpastas para possibilitar edição de diversas features concomitantes sem afetar demais partes do repositório
* Conexões de API devem ser muito bem pensadas, desenhadas e organizadas, com documentos próprios de MD em todas as pastas, para evitar edições indesejadas e erros de referências
* Cada pasta deve ter um MD explicativo de todos os arquivos e caminhos dela; assim como todas as conexões que ela tem com as demais pastas do repositório. Isso impede também edições acidentais de uma pasta, numa feature nova por exemplo, que derrube outra pasta ou cause erros de referência, de arquivos essenciais, etc.
* Tudo que envolve o backend ou servidores deve ser explícito e ser modificado com cuidado; deve haver MD explicativo do que foi modificado e o porquê;
* Deve haver um MD atualizado constantemente, que explica cada environment table que foi criada e toda variável, entrada, etc etc de supabase, postgres, google cloud, etc, explicando para que serve, como funciona, o que afeta, se pode ou não mudar, etc
* Registrar toda modificação ou cadastro ou criação de chaves, envrionment tables, registros de DNS, etc para garantir controle dessas edições críticas. JAMAIS editar registros DNS ou dados de servidores sem absoluta necessidade.
* Se você pode você mesmo fazer uma execução, faça; se não conseguir, ME AVISE IMEDIATAMENTE e me dê o código e onde executar e para que serve.
* Modificações de migrations, registros, env, etc, NUNCA podem não ir pro Push; isso pode derrubar sites, plataformas, etc; sempre , SEMPRE ABSOLUTAMENTE SEMPRE, faça push de toda modificação que fez, NÃO FAZ NENHUM SENTIDO JAMAIS você não fazer push de algo tão essencial (como em toda exceção de regra, a não ser que o usuário EXPLICITAMENTE PEÇA o contrário)
* É importante rodar os testes de execução no backend e integração e etc; mas se for pedido pra fazer push, não há permissão pra não fazer push de algo que foi pedido só porque não testou no servidor do backend, no docker, no fly, seja o que for; afinal, o nosso método de trabalho sempre testa tudo localmente pós merge para depois fazer commit completo; então mesmo que sim, APENAS NO FINAL DE EXECUÇÕES, devemos fazer os testes todos (pós merge) para depois commitar e fazer push, se eu te pedi push, você não deverá ter o direito de simplesmente decidir não fazer push do que acha que não testou.

* Sempre divida tudo em branches e subtópicos de execução (concomitantes quando possível)
* Sempre que uma tarefa se tornar árdua em análise, divida em mais passos (sempre que possível concomitantes) para agentes separados delegarem tarefas diferentes
* Tudo deve ser segmentado ao máximo, sempre, para focalizar um agente em cada sub entrega
* Sempre que eu pedir uma execução exata e direta, fizer uma pergunta simples ou pedir uma informação já dizendo onde procurar, NÃO EXECUTE MAIS NADA ALÉM DO QUE PEDI. Não analise, diffs, commits, etc. Você está realizando uma quantidade obscena de leituras e releituras em cada execução.
* Se existe um arquivo, documento ou informação minha que já respondem com certeza alguma dúvida sua, NÃO REALIZE RELEITURA DO REPOSITÓRIO. Por exemplo, a EXATA RAZÃO de eu ter criado um método com escrita de tantos relatórios e MDs constantes, é para NÃO PRECISAR LER O REPOSITÓRIO TODA HORA. De que porra adianta você ter os MDs, ignorar eles e reler o repositório a cada mini execução ?
* Typecheck, lint, suíte, isso deve rodar ao final de cada execução do branch (ou, se uma branch for grande, ao final de grandes tópicos e rodadas). Você NÃO DEVE RODAR testes infinitos em cada escrita de código! Até porque isso não garante nada, já que pedaços de código sem contexto, quando testados, não garantem funcionalidade de um bloco total de modificações (por exemplo, não é porque um script que escreveu, em tese, executou sem erro, que quer dizer que quando modificar migrations e documentos do repositório, que vai continuar funcionando). Você deve testar features, conceitos, debuggs inteiros; e não cada script que escreve; e não rodar um lint inteiro em cada escrita que faz. SEJA EFICIENTE.
* Ao invés de rodar testes incessantes em partes desnecessárias do processo, a cada parte da execução, preencha o que foi feito num MD. Ou seja, faça a criação de um MD de execução logo no início da sessão de uma branch; para cada parágrafo de código que cria função completa, cada modificação de arquivos, tudo que significa a finalização de um tópico de execução da Branch: atualize o arquivo MD. Esse arquivo poderá ser usado a qualquer momento para transferir a execução para outro agente; ou também para mudanças no meio da execução sem perder o caminho e sem realizar erros de contexto. E aí, quando terminei um pedaço grande da execução ou a Branch inteira (DE PREFERÊNCIA A BRANCH INTEIRA) você pode testar retroativamente de acordo com esse MD que registrou cada segmento de execução, e de acordo também com o MD de relatório de execução que você faz no final.
* Branches com objetivo de "revisar, testar e melhorar" (que não sejam debugs pré-definidos e sim busca de melhorias) NUNCA devem ser executados no meio dos outros. De que adianta executar isso antes das branches todas finalizarem ? Não fez NENHUM sentido isso ser executado concomitantemente aos demais agentes e branches. Deveria ser a execução final, fazendo revisão, teste e melhoria de TODAS AS BRANCHES já após o merge. E mais: isso só deve ser feito após merge e commit.
* Não realize commit de cada edição de código o tempo inteiro. Os commits devem ser enviados em chunks funcionais; esse excesso de lints, commits, leituras de repositório, criam consumo desenfreado de tokens e o pior: tiram o foco da execução e muitas vezes, no final da execução, não entregam o que foi pedido porque o agente ficou prolixo de tanto realizar tarefas desnecessárias.
* Todo documento executivo de branches deve dizer EXATAMENTE quais pastas, arquivos e MDs devem ser lidos e analisados para possibilitar a execução; entregar contexto suficiente da execução; entregar a prioridade exata de execução para impedir uma sessão prolixa; focar em criar features que funcionam e são commitadas e não, criar preciosismo. A fase de melhorias, perfeccionismo, é SEMPRE DEPOIS DE EXECUTAR, CRIAR FEATURE COMMITADA E TESTAR E DEBUGAR.
* SE EXISTE UM CAMINHO FÁCIL DE SIMPLESMENTE FAZER WINGET, PORQUE DIABOS VOCÊ USARIA O JEITO MAIS DIFÍCIL ? Entendeu ? Você pode simplesmente me pedir pra baixar o que precisar de plugins, não complica ! Sempre pense assim, nessa rota de ação! Ou seja, fora apenas desse exemplo: sempre que houver uma solução simples que depende de uma tarefa manual, como fazer um winget, baixar uma extensão, modificar uma variável de Vercel, etc… nada que for crítico, NÃO INVENTE TURNAROUNDS, simplesmente me diga o que fazer antes de você continuar.
* NUNCA reescreva um arquivo para depois ler ele, nunca faça transcrição de arquivo que já consegue ler, nunca reescreva arquivos em vários lugares para depois cruzar; tome conclusões de arquivos e o que é útil em cada, não copie sem parar, lendo, relendo, reescrevendo, isso é um desperdício obsceno de tokens
* Sempre leia MDs de execução (e demais MDs dos rituais de sessão), DEPOIS leia logs SE NECESSÁRIO e só depois, leia os repositórios, arquivos, etc. Você lê no repositório o que PRECISA LER, você não varre e procura tudo zero em cada execução! Eu não te mando escrever logs e MDs e fazer rituais de sessão atoa! 
* Evite o uso de subagentes numa tarefa; o mais inteligente é separar as tarefas em branches e executar em agentes separados, pois o uso de subagentes demanda um micromanagement que não vai dar certo na execução, resultando não só em perdas de informação, mas também em desperdícios obscenos de processamento e tempo.

* Nenhum commit deve ser realizado antes de finalizar finalizar features, análises, escritas, etc e execução completa. Não serve de literalmente NADA realizar commit de pedaço por pedaço de execução, é simplesmente ridículo. Cada branch simplesmente confirma finalização da tarefa; no fim, eu realizo merge e commit num agente só, de todas as branches. Esquece esse tipo de execução de ficar fazendo mil commits em cada etapa. Temos repositório local não é atoa poxa, é pra poder fazer tudo aqui, testar NO FINAL de execuções e aí se der tudo certo, realizar merge e commit; pra que ficar fazendo commit de tudo se vamos ter que editar arquivo local do mesmo jeito ? Faz sentido nenhum! Só deve fazer commit em pedaços de algo que REALMENTE precise, como alguma modificação de servidor, modificação de environment table do Vercel, etc etc, coisas que afetam a próxima execução mesmo local; se não afeta, SÓ FAZ COMMIT APÓS MERGE, num agente separado. Tudo fica sendo executado localmente até o merge. Até porque , não adianta de porra nenhuma commitar pedaços de código sem merge!
* Nenhum commit de MD de plano executivo de Branches deve ser feito, nem lint, nem typecheck, nem nenhum teste, nem nada do tipo, antes de executar de fato o plano. É COMPLETAMENTE INÚTIL realizar commit de plano de branches ou planos executivos, para que isso estaria no GitHub se esses arquivos só servem para a execução dos agentes ? Isso serve para colocar no github APÓS a execução completa e commit (para servir como log do que foi feito principalmente para resolução de bugs e demais modificações posteriores). A mesma lógica se aplica a testes de lint, typecheck, etc. Isso se aplica tanto à criação dos documentos das branches, como à execução de cada agente de cada branch
* A branch não deve pedir aprovação de plano de execução, deve executar imediatamente, afinal, já foi criado plano de execução para ela antes no MD!
* Rodar git status antes de dizer que terminou, sempre que a tarefa tiver tocado migration, .env, script de banco ou configuração — não confiar na memória do que editou apenas, sempre realizar o commit de qualquer modificação em servidor, em banco, em registro, em environment table, etc etc.
* Começar toda resposta de fechamento pelo estado do Git, em vez de enterrar isso no meio do relatório.
* Uma Branch NUNCA edita um arquivo geral do raíz, pois outra pode estar fazendo o mesmo; elas lêem arquivos que precisam; se percebe ser necessário editar um arquivo, ela cria cópia (afinal, se ela já criou branch separada, pra que diabos editar no arquivo geral da raíz ? se for assim, não tem nem porque existir branch). Você crie tudo que precisa dentro da sua branch separada; e SÓ NO FINAL, você realiza merge e soma o que for necessário nos arquivos da main (copiando pra ela arquivos completamente novos ou somando as linhas/edições/etc nos arquivos que você editou na sua branch). A edição na main, SEMPRE ACONTECE NO FINAL, nunca durante a execução da tarefa. NOVAMENTE: o objetivo da Branch é permitir execução fácil, concomitante, eficiente e segura de multi-agentes; se ela edita a main, cria conflitos entre agentes, cria releituras, faz commits, faz incessantes testes,qualquer coisa do tipo: ela se torna problema ao invés de solução.
* Logs de execução de branches, precisam ser enviados para a main antes da higienização das worktrees e branches; a ideia é que sempre haja alguma forma de rastrear o que aconteceu em sessões, em erros possíveis, rastrear arquivos, rastrear edições, etc assim como o que foi feito na branch e porque. Por isso, é preciso haver um histórico de execução na main onde são salvos logs, MDs, etc. E arquivos importantes que foram modificados nas branches devem sempre ir para a main no final da execução (nunca durante), com referências, links, conexões e citações corrigidas de acordo com o caminho principal.

## Texto do Gabriel (31/10/2026), sem edição

* TODAS as buscas de repositório, leituras, reorganizações, merge, commits, pushes.... tudo que envolve repositório (inclusive a própria leitura que o Distilla tem que fazer sempre do Repo de frontend, que o Edwin precisa fazer de vários para absorver contexto, que o VEGA faz constatemente de dados gigantescos de repositórios, que todos os gerentes e diretores precisam muitas vezes fazer para se contextualizar..). TUDO isso daqui pra frente será através do Cloud Cursor e do Origin, SEMPRE que possível ... Cloud Cursor quando quiser por CLI (que é o mais ideal acima de tudo para os agentes do painel), Origin quando estiver num fluxo natural de navegador. ... Isso é REGRA! Vai baratear muito todos os custos e vai deixar tudo mais rápido.

## Mapa: onde cada coisa dele é operada (só ponteiros; o texto acima não é alterado)
| O que o Gabriel nomeou | Onde está o detalhe |
|---|---|
| Ritual de Sessão | `04_RITUAL_DE_SESSAO.md` e, na base v2, `base_standard_rituals_v2/02.4_RITUAL_DE_SESSAO.md` (completo) e `02.5_RITUAL_DE_SESSAO_RESUMO.md` |
| Version Comparison Daily | `base_standard_rituals_v2/02.8_VERSION_COMPARISON_DAILY.md` e `02.9_VERSION_COMPARISON_RESUMO.md` |
| Critical Debugs | `base_standard_rituals_v2/02.10_CRITICAL_DEBUGS.md` |
| Primeiras Ações do Dia | `base_standard_rituals_v2/02.11_PRIMEIRAS_ACOES_DO_DIA.md` |
| Relatórios (execuções, modificações, features e correções) | `base_standard_rituals_v2/13_RELATORIOS.md` e `04_RITUAL_DE_SESSAO.md` §4 |
| Higiene de Pastas | `04_RITUAL_DE_SESSAO.md` §5 e `base_standard_rituals_v2/08_HIGIENE_DE_PASTAS.md` |
| Organização em subpastas, MD por pasta, conexões de API, backend e servidores, environment table, registro de chaves e DNS, "faça ou avise", push de migration/env, push pedido, testes no final | `01_REGRAS_DE_EXECUCAO.md` (R1 a R9) e `base_standard_rituals_v2/09_ORGANIZACAO_DE_REPOSITORIO.md`, `10_API_AMBIENTE_E_INFRA.md` |
| Segmentação, pedido exato, sem releitura, testes no chunk, MD de execução, branch de melhoria por último, commits em chunks, documento executivo, winget, sem reescrever para ler, ordem de leitura, sem subagentes | `02_EFFICIENCY_RULES.md` (E1 a E12) |
| Commits só no fim, plano de branch não se commita, sem aprovação de plano, git status, Git primeiro no fechamento, branch não edita a raiz, logs para a main | `03_BRANCHES_E_COMMITS.md` (B1 a B6) |
| Nunca criar regra que ele não falou | `01_REGRAS_DE_EXECUCAO.md` (R13) |
| Repositório pelo Cloud Cursor e pelo Origin (31/10) | `05_METODO_DE_EFICIENCIA.md` (L8), `docs/integracoes/cursor.md` §7, orientação `repositorio-pelo-cloud-cursor` (`07`) |$r$, $r$# Orientações do Gabriel (documento vivo)

> Gerado do banco (`painel.orientacoes`, `a2a orientacao md`). Cada orientação traz as **palavras do Gabriel**, sem edição, e a origem; nenhuma é regra criada por agente (R13). O Spider soma o que ele fala, lembra os agentes em cada comando e audita se estão seguindo.

## Gerente não faz requisição ao Vega
- **Palavras do Gabriel:** «Não faz sentido um Gerente Claude gerar requisição no VEGA, isso vira referência cíclica infinita e não executa quase nada só de tanto bugar»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Gerente (Claude Code e os outros) não faz requisição ao Vega: vira referência cíclica infinita e não executa nada.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider varre mensagens, comandos e eventos atrás de chamadas de Gerente ao Vega e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum Gerente (Claude Code, Antigravity, Codex, Cursor CLI) fez requisição ao Vega (chamada ao chat, /v1/chat, pedir algo ao Vega) nas últimas 24 h?

## Elementos de Worker: link de compartilhamento, baixar sem pedir e limpar depois
- **Palavras do Gabriel:** «Toda hora eu falo pros chats dos gerentes baixando coisas dos workers usarem o método de download de compartilhamento, criando um link de compartilhamento e baixando na máquina sem me pedir permissão e depois de usar os elementos, excluir limpando minha máquina (ou a máquina sendo usada em questão), mas eles nunca seguem»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Elementos de Workers: crie link de compartilhamento, baixe na máquina SEM pedir permissão ao Gabriel e, depois de usar, exclua e limpe a máquina.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura pedidos de permissão para baixar e pergunta ao Grok Machine, uma vez por dia, se houve download sem limpeza
- **Pergunta de auditoria:** Algum Gerente baixou elementos de Workers nas últimas 24 h sem usar o link de compartilhamento, pedindo permissão ao Gabriel, ou deixou os arquivos na máquina depois de usar?

## Todo prompt segue o método do Prompt-Lens
- **Palavras do Gabriel:** «Não faz sentido usar prompts de bosta no Distilla se tem o MD do estilo do prompt-lens para todo prompt melhorar! Não tem porque em qualquer execução de repositório de frontend, geração de elementos, etc etc isso não ser seguido e usado!»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Todo prompt (Distilla, front-end, geração de elementos) segue o método do Prompt-Lens (continuidade/multi_agent_continuity/02_PROMPT_LENS.md).
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura comandos de geração sem o fecho "o que evitar" do método e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum prompt de imagem, elemento ou front-end (Distilla incluído) foi enviado nas últimas 24 h sem seguir o método do Prompt-Lens (blocos, do geral ao particular, fecha com o que evitar)?

## Só pedir ao Gabriel o que realmente não dá para fazer sozinho
- **Palavras do Gabriel:** «Se um serviço simplesmente precisa de confirmação minha pra login ou algo do tipo, ou envio no terminal , etc etc, e REALMENTE o agente em questão não consegue fazer, é só me avisar pra eu fazer, não tem porque não entregar e falar que acabou a tarefa com aquilo faltante! E tem que pensar se REALMENTE não tem como executar sozinho»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Se REALMENTE não der para fazer sozinho (login, confirmação, envio no terminal), avise o Gabriel na hora; não diga que terminou com algo faltando. Antes, pense se não dá para executar sozinho.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura resultados "concluídos" que citam pendência de login ou confirmação e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum agente deu a tarefa como concluída nas últimas 24 h deixando algo faltando por depender de login, confirmação ou envio no terminal, em vez de avisar o Gabriel?

## Repositório pelo Cloud Cursor e pelo Origin
- **Palavras do Gabriel:** «TODAS as buscas de repositório, leituras, reorganizações, merge, commits, pushes.... tudo que envolve repositório (inclusive a própria leitura que o Distilla tem que fazer sempre do Repo de frontend, que o Edwin precisa fazer de vários para absorver contexto, que o VEGA faz constatemente de dados gigantescos de repositórios, que todos os gerentes e diretores precisam muitas vezes fazer para se contextualizar..). TUDO isso daqui pra frente será através do Cloud Cursor e do Origin, SEMPRE que possível ... Cloud Cursor quando quiser por CLI (que é o mais ideal acima de tudo para os agentes do painel), Origin quando estiver num fluxo natural de navegador. ... Isso é REGRA! Vai baratear muito todos os custos e vai deixar tudo mais rápido.»
- **Origem:** Gabriel, pedido ao chat de controle do painel, repassado ao chat "Repositório via Cloud Cursor e Origin", 2026-10-31
- **Lembrete que vai em cada comando:** Repositório (busca, leitura de contexto, reorganização, merge, commit, push) vai pelo Cloud Cursor (API ou CLI agent; contas cursor-2 e depois cursor-1) ou pelo Origin no navegador, sempre que possível. No painel: repo_pelo_cursor.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Vega, o Distilla e o Edwin têm repo_pelo_cursor no núcleo; o Spider conta as leituras diretas do Vega (checagem repo-pelo-cursor), varre mensagens e eventos atrás de clone e varredura fora do Cloud Cursor e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum agente (Vega, Distilla, Edwin, Diretor ou Gerente) buscou, leu, reorganizou, fez merge, commit ou push de repositório nas últimas 24 h sem passar pelo Cloud Cursor ou pelo Origin, quando dava para usar?

## Nenhum agente abre o Vega
- **Palavras do Gabriel:** «NUNCA JAMAIS, algum modelo vai abrir o VEGA, isso é o proibido. Nenhum agente usa o agente de novo, isso é referência circular e num caso sério, pode matar todos os créditos de API de uma vez!!!!! Isso é crítico, resolve pra todos os agentes, nenhum pode fazer isso!»
- **Origem:** Chat de controle do Claude Code, 31/10/2026 ~18h
- **Lembrete que vai em cada comando:** Agente, rotina, Spider, Edwin e bot trabalham pelos próprios caminhos (fila da VPS, Claude Code, Antigravity, Cursor Cloud, VMs, Workers); só uma pessoa na tela abre conversa do Vega.

## Haiku no dia a dia; Distilla no Sonnet alto; Spider Sonnet mínimo
- **Palavras do Gabriel:** «[31/10] Ok, e lembrando de usar os modelos de forma lógica, não tem necessidade nenhuma de por exemplo fazer leitura de dados e informações (mesmo após o Cloud Cursor ou Origin entregar, um worker entregar, etc) usando Opus por exemplo, sempre Haiku, depois Sonnet para 90% das tarefas de execução e Opus apenas naquilo que realmente requer dificuldade, inteligência intensiva, etc. [01/11] Percebo que até o modelo Sonnet é demais para as tarefas cotidianas, para tudo que é reenvio de tarefas , conexões do VEGA, 90% de tudo, pode deixar o Haiku, as tarefas são muito simples, não faz sentido o custo. O Edwin, como ele vai redirecionar as tarefas para outras IAs, para Workers, etc , Haiku também. Só o Distilla que realmente faz sentido para fazer estratégia de alto nível, assim como o Spider para debugging, mas todos eles com baixo nível de esforço (o esforço mínimo possível, pois eles não precisam ser rápidos, e até o Spider que em tese poderia ser rápido, executa pacotes de informação sempre tão pequenos por vez que o esforço baixo não diminui tanto a velocidade dentro do que precisamos). [01/11, ajuste] NÃO NÃO NÃO, Distilla no Sonnet também, Sonnet alto, entendeu ? De resto, isso aí mesmo»
- **Origem:** Gabriel, mensagens ao chat "Repositório via Cloud Cursor e Origin", 2026-10-31 e 2026-11-01
- **Lembrete que vai em cada comando:** Haiku em esforço mínimo para o dia a dia (Vega, Edwin, reenvio de tarefas, conexões, leitura e redação). Distilla no Sonnet em esforço alto; Spider no Sonnet em esforço mínimo; Opus em esforço mínimo só no que for difícil de verdade.
- **Como o Spider ajuda a evitar:** camadas do agente e executor da VPS com esses modelos e esforços; o Spider soma o gasto por modelo (checagem modelos-por-tarefa: chat fora do Haiku, Opus lendo, Opus pesando no dia)
- **Pergunta de auditoria:** Algum agente usou modelo acima do combinado nas últimas 24 h (Sonnet ou Opus no dia a dia, Opus no Distilla) ou esforço acima do mínimo fora do Distilla?


---
Atualizar: `a2a orientacao md --saida processo/07_ORIENTACOES_DO_GABRIEL.md`. Cadastrar orientação nova: `a2a orientacao gravar` (exige a frase dele e a origem). O Spider soma o que o Gabriel fala (`painel.orientacao_candidatas` na revisão diária), acrescenta os lembretes em todo comando para os agentes, varre mensagens, comandos, resultados e eventos atrás de desvios e pergunta ao Grok Machine uma vez por dia. Detalhe: `docs/integracoes/spider.md` §12.$r$, 'migration 20261101060000: copia literal dos MDs do repositório'
where not exists (select 1 from painel.avisos_do_metodo);
