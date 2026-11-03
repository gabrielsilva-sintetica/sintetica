// Teste na PRODUÇÃO (REST do Supabase, as RPCs que o Atlas e a a2a usam) do registro de tarefas e da troca de contas,
// com os agentes novos: atlas, vega-gerenciado, edwin-gerenciado. Grava de verdade e APAGA o que criou.
// Uso, na VPS (lê A2A_SUPABASE_URL e A2A_SUPABASE_KEY do ambiente; nunca imprime):
//   set -a; . ~/.sintetica/painel-prod.env; set +a; node registro_tarefas_rest_remoto.mjs
// Cuidados: não escreve em agents.external_ref dos agentes reais; a troca de conta roda numa camada de teste ("teste"),
// com marcar_antiga=false, para não mexer na conta real do Grok.
const URL_ = process.env.A2A_SUPABASE_URL, KEY = process.env.A2A_SUPABASE_KEY;
if (!URL_ || !KEY) { console.error('faltam A2A_SUPABASE_URL/A2A_SUPABASE_KEY'); process.exit(2); }
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', 'Content-Profile': 'painel', 'Accept-Profile': 'painel' };
let ok = 0, falhas = 0;
const rpc = async (nome, p) => {
  const r = await fetch(`${URL_}/rest/v1/rpc/${nome}`, { method: 'POST', headers: H, body: JSON.stringify(p === undefined ? {} : { p }) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  return { status: r.status, j };
};
const rpcSemP = async (nome) => { const r = await fetch(`${URL_}/rest/v1/rpc/${nome}`, { method: 'POST', headers: H, body: '{}' }); const t = await r.text(); return { status: r.status, j: t ? JSON.parse(t) : null }; };
const conf = (nome, cond, extra = '') => { if (cond) { ok++; console.log(`ok   ${nome}`); } else { falhas++; console.log(`FALHA ${nome} ${extra}`); } };
const T = Date.now().toString(36), ids = { atlas: `teste-rt-${T}-atlas`, vega: `teste-rt-${T}-vega`, edwin: `teste-rt-${T}-edwin`, colab: `teste-rt-${T}-colab` };

// 0. o que já existe (a limpeza só pode apagar o que for do teste)
const antes = await rpc('registro_tarefas_listar', { estado: 'finalizada' });
const alheias = antes.j.filter((x) => !x.id.startsWith('teste-rt-')).length;
console.log(`finalizadas alheias já no registro: ${alheias}`);

// 1. contas ativas: todas as camadas semeadas
const contas = await rpc('conta_ativa_ler', {});
conf('conta_ativa_ler 200 e 7 camadas/providers', contas.status === 200 && contas.j.length >= 7, JSON.stringify(contas.j).slice(0, 200));
const grok = contas.j.find((c) => c.provider === 'grok');
conf('grok: conta_ativa grok-2 grupo secundaria (grok-1 sem crédito)', grok?.conta_ativa === 'grok-2' && grok?.grupo_ativo === 'secundaria');

// 2. um registro por agente novo, com todos os campos do contrato
const vm = await rpc('upsert_colab_job', { session_name: `teste-rt-${T}`, state: 'running', runtime: 'gpu-teste' });
const colabId = vm.j?.id ?? vm.j?.job?.id ?? vm.j?.colab_job_id;
conf('upsert_colab_job cria a VM de teste', vm.status === 200 && !!colabId, JSON.stringify(vm.j).slice(0, 200));
const base = { projeto: 'teste-registro', repo: 'sintetica', branch: 'teste/registro', md_continuidade: 'continuidade/teste.md', maquina: 'vps', conta_label: 'claude-api-vega' };
const a = await rpc('registro_tarefa_gravar', { ...base, id: ids.atlas, titulo: 'Atlas: troca de conta', camada: 'gerente', agente_slug: 'atlas', ultimo_ponto: 'detectou limite', metadata: { origem: 'teste' } });
const v = await rpc('registro_tarefa_gravar', { ...base, id: ids.vega, titulo: 'Vega gerenciado: plano', camada: 'diretor', agente_slug: 'vega-gerenciado', estado: 'em_andamento' });
const e = await rpc('registro_tarefa_gravar', { ...base, id: ids.edwin, titulo: 'Edwin gerenciado: proposta', camada: 'worker', agente_slug: 'edwin-gerenciado', estado: 'parada', ultimo_ponto: 'esperando OK' });
const c = await rpc('registro_tarefa_gravar', { ...base, id: ids.colab, titulo: 'VM do Colab ligada', camada: 'industria', agente_slug: 'atlas', colab_job_id: colabId, grupo: 'secundaria' });
conf('gravar x4 (200, criado)', [a, v, e, c].every((x) => x.status === 200 && x.j.criado === true), JSON.stringify([a, v, e, c].map((x) => x.status)));
conf('campos do contrato presentes', ['id', 'task_id', 'projeto', 'titulo', 'estado', 'camada', 'agente_slug', 'maquina', 'conta_label', 'grupo', 'run_id', 'colab_job_id', 'repo', 'branch', 'md_continuidade', 'worker_links', 'ultimo_ponto', 'criado_em', 'atualizado_em', 'finalizada_em', 'metadata'].every((k) => k in c.j));
conf('colab_job_id ligado', c.j.colab_job_id === colabId);
const a2 = await rpc('registro_tarefa_gravar', { id: ids.atlas, ultimo_ponto: 'trocou para grok-2' });
conf('upsert idempotente preserva campos', a2.j.criado === false && a2.j.titulo === 'Atlas: troca de conta' && a2.j.metadata.origem === 'teste' && a2.j.ultimo_ponto === 'trocou para grok-2');

// 3. links de Workers
const l1 = await rpc('registro_tarefa_worker_link', { id: ids.vega, worker: 'deepseek_web', url: 'https://chat.deepseek.com/a/teste', titulo: 'chat 1', maquina: 'vps', conta_label: 'deepseek-1' });
const l2 = await rpc('registro_tarefa_worker_link', { id: ids.vega, worker: 'grok_web', url: 'https://grok.com/chat/teste' });
const l3 = await rpc('registro_tarefa_worker_link', { id: ids.vega, worker: 'deepseek_web', url: 'https://chat.deepseek.com/a/teste', titulo: 'chat 1 novo' });
conf('worker_links: 2 links, sem duplicar, atualiza o título', l3.j.worker_links.length === 2 && l3.j.worker_links.some((x) => x.titulo === 'chat 1 novo'), JSON.stringify(l3.j.worker_links));

// 4. leituras
const ab = await rpc('registro_tarefas_abertas_por_projeto', {});
const proj = ab.j.find((x) => x.projeto === 'teste-registro');
conf('abertas por projeto: 3 em andamento e 1 parada', proj?.em_andamento === 3 && proj?.paradas === 1, JSON.stringify(proj && { e: proj.em_andamento, p: proj.paradas }));
const li = await rpc('registro_tarefas_listar', { agente_slug: 'edwin-gerenciado', estado: 'parada' });
conf('listar por agente novo e estado', li.j.some((x) => x.id === ids.edwin));
const lv = await rpc('registro_tarefas_listar', { projeto: 'teste-registro' });
conf('listar traz worker_links e colab_job_id', lv.j.find((x) => x.id === ids.vega)?.worker_links.length === 2 && lv.j.find((x) => x.id === ids.colab)?.colab_job_id === colabId);

// 5. estados e limpeza
for (const id of [ids.atlas, ids.edwin, ids.colab]) await rpc('registro_tarefa_estado', { id, estado: 'finalizada', ultimo_ponto: 'fim do teste' });
const fin = await rpc('registro_tarefa_estado', { id: ids.vega, estado: 'parada', ultimo_ponto: 'parou' });
conf('estado parada mantém finalizada_em nulo', fin.j.finalizada_em === null);
const ruim = await rpc('registro_tarefa_estado', { id: ids.vega, estado: 'xis' });
conf('estado inválido recusado (400, mensagem PT-BR)', ruim.status === 400 && /estado_invalido/.test(JSON.stringify(ruim.j)), JSON.stringify(ruim.j));
let limpeza = null;
if (alheias === 0) {
  limpeza = await rpcSemP('atlas_limpar_finalizadas');
  conf('limpeza apagou as 3 finalizadas do teste', limpeza.j.registros === 3 && limpeza.j.projetos.includes('teste-registro'), JSON.stringify(limpeza.j));
  const depois = await rpc('registro_tarefas_listar', { projeto: 'teste-registro' });
  conf('ficou só a parada (vega)', depois.j.length === 1 && depois.j[0].id === ids.vega);
} else console.log('PULADA: limpeza (há finalizadas alheias; a rotina das 23:50 cuida delas)');

// 6. troca de conta numa camada de teste (nunca na real)
const t1 = await rpc('trocar_conta', { camada: 'teste', provider: 'grok', conta_ativa: 'grok-2', grupo_ativo: 'secundaria', motivo: 'teste-rt', por: 'teste-rt', marcar_antiga: false });
const t2 = await rpc('trocar_conta', { camada: 'teste', provider: 'grok', conta_ativa: 'grok-1', grupo_ativo: 'principal', motivo: 'teste-rt volta', por: 'teste-rt', marcar_antiga: false });
conf('trocar_conta 2x devolve antes e depois', t1.status === 200 && t2.j.anterior.conta_ativa === 'grok-2' && t2.j.atual.conta_ativa === 'grok-1', JSON.stringify(t2.j));
const lt = await rpc('conta_ativa_ler', { camada: 'teste' });
conf('conta_ativa_ler da camada de teste', lt.j.length === 1 && lt.j[0].conta_ativa === 'grok-1');
const gk = (await rpc('conta_ativa_ler', { provider: 'grok', camada: 'diretor' })).j[0];
conf('camada real do grok intocada', gk.conta_ativa === 'grok-2' && gk.grupo_ativo === 'secundaria');
const estrangeira = await rpc('trocar_conta', { camada: 'teste', provider: 'grok', conta_ativa: 'claude-max-1' });
conf('conta de outro provider recusada', estrangeira.status === 400, JSON.stringify(estrangeira.j));

// 7. auditoria
const aud = await rpc('atlas_auditar', { ator: 'teste-rt', acao: 'registro', alvo: 'teste-rt', registros: 4, projetos: ['teste-registro'], detalhes: { teste: T } });
conf('atlas_auditar grava', aud.status === 200 && aud.j.id > 0);
console.log(`\nresumo: ${ok} ok, ${falhas} falhas; ids de teste: ${Object.values(ids).join(' ')} colab=${colabId}`);
console.log(`LIMPAR: registro ${ids.vega}; colab ${colabId}; contas_ativas camada 'teste'; auditoria ator 'teste-rt' e detalhes teste-rt`);
process.exit(falhas ? 1 : 0);
