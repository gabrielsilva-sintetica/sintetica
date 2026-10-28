// Mapeadores puros: formato real da painel-api -> formato das telas. Campo ausente vira null/vazio, nunca dado inventado.
import { describe, expect, it } from 'vitest';
import { lerRespostaDeMover, mapearAceite, mapearTarefas } from '../../features/tarefas/api';
import { calcularAgregados, mapearProjetos } from '../../features/projetos/api';
import { mapearAgentes } from '../../features/agentes/api';
import { mapearArtefatos, mapearColab, resumirColab } from '../../features/colab/api';
import { mapearConexao } from '../../features/conexoes/api';
import { mapearContinuidade } from '../../features/continuidade/api';
import { createPacketFromContinuityDoc, proximoNumeroDoDia, validarPacket } from '../../features/continuidade/packet-generator';
import { intervaloDoPeriodo, mapearUso, montarCustos, percentualDeCache } from '../../features/custos/api';
import { montarCentro } from '../../features/comando/api';
import { numero } from '../../lib/valores';
import { AGENTE, COLAB_JOB, COMANDO_PENDENTE, CONEXAO, DEMANDA, DOC, DOC_ANTERIOR, PACKET, PROJETO, RUN, TAREFA, USO_POR_DIA } from './helpers/dados';

describe('lib/valores', () => {
  it('numero aceita número e número em texto (numeric do Postgres), rejeita o resto', () => {
    expect(numero(12.5)).toBe(12.5);
    expect(numero('12.40')).toBe(12.4);
    expect(numero('')).toBeNull();
    expect(numero('abc')).toBeNull();
    expect(numero(null)).toBeNull();
    expect(numero(Number.NaN)).toBeNull();
  });
});

describe('tarefas', () => {
  it('lista da API traz poucos campos: o resto fica vazio, não inventado', () => {
    const { tasks } = mapearTarefas({ tasks: [TAREFA], runs: [], agents: [], packets: [] });
    expect(tasks[0]).toMatchObject({
      id: 't-1',
      title: 'Tarefa da API falsa',
      status: 'ready',
      assignee_agent_slug: null,
      tags: [],
      acceptance: [],
      description_md: null,
      source: null,
      packet_code: null,
      active_run_id: null,
      current_step: null,
    });
  });

  it('a execução ativa mais nova define o passo e a execução encerrada só define o responsável', () => {
    const encerrada = { ...RUN, id: 'r-0', state: 'finished', ended_at: '2026-10-27T10:00:00Z', started_at: '2026-10-27T09:00:00Z', summary: 'antiga' };
    const { tasks } = mapearTarefas({ tasks: [TAREFA], runs: [encerrada, RUN], agents: [AGENTE], packets: [PACKET] });
    expect(tasks[0]).toMatchObject({ active_run_id: 'r-1', current_step: 'Rodando os testes', assignee_agent_slug: 'claude-code-a', packet_code: 'PKT-20261028-001' });
    const sem = mapearTarefas({ tasks: [TAREFA], runs: [encerrada], agents: [AGENTE], packets: [] }).tasks[0];
    expect(sem).toMatchObject({ active_run_id: null, current_step: null, assignee_agent_slug: 'claude-code-a' });
  });

  it('status desconhecido cai em backlog e critérios de aceite usam "check"', () => {
    expect(mapearTarefas({ tasks: [{ ...TAREFA, status: 'estranho' }], runs: [], agents: [], packets: [] }).tasks[0].status).toBe('backlog');
    expect(mapearAceite([{ id: 'A1', check: 'Faz X', verify: 'manual' }, { text: 'Y', done: true }])).toEqual([
      { id: 'A1', text: 'Faz X', done: undefined },
      { id: 'item-2', text: 'Y', done: true },
    ]);
  });

  describe('resposta de mover', () => {
    it('sem confirmação: aplica', () => {
      expect(lerRespostaDeMover({ id: 't', status: 'running', demand_id: 'd', priority: 2 })).toMatchObject({ status: 'running', confirmacao: null, priority: 2 });
    });
    it('reconhece os formatos de confirmação pendente', () => {
      expect(lerRespostaDeMover({ pending_action: { id: 'pa', summary: 'X' } }).confirmacao).toEqual({ tipo: 'pending_action', id: 'pa', mensagem: 'X' });
      expect(lerRespostaDeMover({ confirmation: { id: 'c1', kind: 'command', message: 'Y' } }).confirmacao).toEqual({ tipo: 'command', id: 'c1', mensagem: 'Y' });
      expect(lerRespostaDeMover({ status: 'awaiting_confirmation', command_id: 'c2' }).confirmacao).toMatchObject({ tipo: 'command', id: 'c2' });
      expect(lerRespostaDeMover({ requires_confirmation: true, command_id: 'c3' }).confirmacao).toMatchObject({ id: 'c3' });
    });
    it('"requires_confirmation" sem id de comando não inventa confirmação', () => {
      expect(lerRespostaDeMover({ requires_confirmation: true }).confirmacao).toBeNull();
      expect(lerRespostaDeMover(null).confirmacao).toBeNull();
    });
  });
});

describe('projetos', () => {
  it('projeto sem tarefas: progresso 0 e saudável; tarefas canceladas não contam', () => {
    const { projects, demands, tasks } = mapearProjetos({ projects: [PROJETO], demands: [DEMANDA], tasks: [{ ...TAREFA, status: 'canceled', progress: 90 }] });
    const r = calcularAgregados(projects, demands, tasks);
    expect(r.projects[0]).toMatchObject({ progress: 0, health: 'healthy', blocked_tasks_count: 0, total_demands: 1, completed_demands: 0 });
    expect(r.demands[0]).toMatchObject({ total_tasks: 1, completed_tasks: 0 });
  });
});

describe('agentes', () => {
  it('status desconhecido vira offline; execução encerrada não conta como ativa', () => {
    const r = mapearAgentes({ agents: [{ ...AGENTE, status: 'xyz' }], accounts: [], runs: [{ ...RUN, state: 'finished', ended_at: '2026-10-28T13:00:00Z' }], tasks: [TAREFA] });
    expect(r.agents[0]).toMatchObject({ status: 'offline', active_run_id: null, progress_percent: null });
    expect(r.execucoes).toEqual({});
  });
});

describe('colab', () => {
  it('cu_used em texto vira número e o resumo soma só o que veio', () => {
    const { jobs, summary } = mapearColab({ jobs: [COLAB_JOB, { ...COLAB_JOB, id: 'j-2', state: 'failed', cu_used: null }], projects: [PROJETO], tasks: [TAREFA] });
    expect(jobs[0]).toMatchObject({ cu_used: 12.4, project_name: 'Painel A2A de Teste', task_title: 'Tarefa da API falsa', requested_by_agent: undefined });
    expect(jobs[1].cu_used).toBeNull();
    expect(summary).toMatchObject({ total_cu_used: 12.4, active_jobs_count: 1, failed_jobs_count: 1, cu_budget_monthly: null });
    expect(resumirColab([]).total_cu_used).toBe(0);
  });
  it('artefatos aceitam objeto e texto; link só quando é URL', () => {
    expect(mapearArtefatos([{ id: 'a', name: 'x.pdf', url: 'https://d/x' }, 'https://d/y', 'id-solto', 5])).toEqual([
      { id: 'a', name: 'x.pdf', drive_url: 'https://d/x', size_bytes: undefined, mime_type: undefined },
      { id: 'art-2', name: 'https://d/y', drive_url: 'https://d/y' },
      { id: 'art-3', name: 'id-solto', drive_url: undefined },
    ]);
  });
});

describe('conexões', () => {
  it('mostra o que a API devolveu: nome do segredo, estado e resultado bruto', () => {
    const c = mapearConexao({ ...CONEXAO, status: 'down', last_check_at: '2026-10-28T15:00:00Z', last_check_result: { status_code: 500, latency_ms: 12, qualquer: 'coisa' } });
    expect(c).toMatchObject({ secret_name: 'CHAVE_DE_TESTE', status: 'down', has_vault_secret: undefined });
    expect(c.last_check_result).toMatchObject({ status_code: 500, latency_ms: 12 });
    expect(c.last_check_result?.raw).toEqual({ status_code: 500, latency_ms: 12, qualquer: 'coisa' });
  });
  it('sem resultado ainda: undefined; estado fora da lista vira unknown', () => {
    const c = mapearConexao({ ...CONEXAO, status: 'qualquer' });
    expect(c.status).toBe('unknown');
    expect(c.last_check_result).toBeUndefined();
  });
});

describe('continuidade', () => {
  it('liga cada documento ao anterior do mesmo arquivo e numera as versões', () => {
    const { docs, projetos } = mapearContinuidade({ docs: [DOC_ANTERIOR, DOC], projects: [PROJETO] });
    const novo = docs.find((d) => d.id === 'doc-2')!;
    const velho = docs.find((d) => d.id === 'doc-1')!;
    expect(novo).toMatchObject({ version: 2, previous_id: 'doc-1' });
    expect(velho).toMatchObject({ version: 1, previous_id: undefined });
    expect(projetos).toEqual([{ id: 'p-1', slug: 'painel-a2a', name: 'Painel A2A de Teste' }]);
    expect(novo.structured.next_act).toBe('Ligar as telas à API');
  });

  describe('rascunho de packet', () => {
    const doc = mapearContinuidade({ docs: [DOC], projects: [] }).docs[0];
    it('próximo número do dia olha só os códigos de hoje', () => {
      const hoje = new Date('2026-10-28T12:00:00Z');
      expect(proximoNumeroDoDia([], hoje)).toBe(1);
      expect(proximoNumeroDoDia(['PKT-20261028-001', 'PKT-20261028-004', 'PKT-20261027-009', 'lixo'], hoje)).toBe(5);
    });
    it('packet válido com projeto, commit do documento e branch do padrão', () => {
      const p = createPacketFromContinuityDoc(doc, { tool: 'antigravity', project: 'painel-a2a', packetSeq: 3, now: new Date('2026-10-28T12:00:00Z') });
      expect(p).toMatchObject({ schema: 'a2a.packet.v1', code: 'PKT-20261028-003', project: 'painel-a2a', ref_commit: 'abc1234', repo: 'dono/repositorio', branch: 'feat/retomada-painel-a2a' });
      expect(validarPacket(p)).toEqual([]);
    });
    it('sem commit nem projeto aponta o que falta (não inventa commit)', () => {
      const semCommit = { ...doc, commit_sha: undefined };
      const p = createPacketFromContinuityDoc(semCommit, { tool: 'gpt', project: '', packetSeq: 1 });
      expect(p.ref_commit).toBe('');
      const erros = validarPacket(p);
      expect(erros.join(' ')).toMatch(/projeto/);
      expect(erros.join(' ')).toMatch(/commit/);
    });
    it('respeita os limites do schema', () => {
      const longo = { ...doc, structured: { ...doc.structured, next_act: 'x'.repeat(5000), summary: 'y'.repeat(5000) } };
      const p = createPacketFromContinuityDoc(longo, { tool: 'colab', project: 'p', packetSeq: 1 });
      expect(p.title.length).toBeLessThanOrEqual(140);
      expect(p.objective_md.length).toBeLessThanOrEqual(4000);
    });
  });
});

describe('custos', () => {
  it('formato agrupado: total, grupos ordenados e hoje no fuso de São Paulo', () => {
    const r = mapearUso(USO_POR_DIA);
    expect(r.total.cost_usd).toBe(12.34);
    expect(r.groups).toHaveLength(2);
    const c = montarCustos(r, mapearUso({ ...USO_POR_DIA, groups: [{ key: 'a', cost_usd: 1 }, { key: 'b', cost_usd: 9 }] }), mapearUso({ group: 'model', total: {}, groups: [] }), 7, new Date('2026-10-28T15:00:00Z'));
    expect(c.hoje.cost_usd).toBe(7.34);
    expect(c.by_layer.map((g) => g.key)).toEqual(['b', 'a']);
    expect(c.agrupamentos).toEqual({ day: true, layer: true, model: true });
  });
  it('formato antigo (só total): sem grupos, avisa em agrupamentos', () => {
    const r = mapearUso({ total_cost_usd: '3.50', input_tokens: 10, output_tokens: 5, cache_read_tokens: 2 });
    expect(r.groups).toBeNull();
    expect(r.total).toMatchObject({ cost_usd: 3.5, input_tokens: 10, cache_read_tokens: 2 });
    expect(montarCustos(r, r, r, 7).agrupamentos).toEqual({ day: false, layer: false, model: false });
  });
  it('percentual de cache e intervalo do período', () => {
    expect(percentualDeCache({ cost_usd: 0, input_tokens: 100, output_tokens: 9, cache_write_tokens: 0, cache_read_tokens: 300, calls: 1 })).toBe(75);
    expect(percentualDeCache(mapearUso({}).total)).toBe(0);
    expect(intervaloDoPeriodo(7, new Date('2026-10-28T15:00:00Z'))).toEqual({ from: '2026-10-22', to: '2026-10-28' });
  });
});

describe('centro de comando', () => {
  it('só comandos aguardando confirmação viram pendentes, com o nome do agente', () => {
    const c = montarCentro({ agents: [AGENTE], runs: [RUN], commands: [COMANDO_PENDENTE, { ...COMANDO_PENDENTE, id: 'x', status: 'done' }], tasks: [TAREFA], uso: USO_POR_DIA });
    expect(c.pendentes).toEqual([{ id: 'cmd-1', agente: 'claude-code-a', acao: 'Parar execução', descricao: 'Parar a execução do teste', criadoEm: COMANDO_PENDENTE.created_at }]);
    expect(c.execucoes[0]).toMatchObject({ titulo: 'Tarefa da API falsa', agente: 'claude-code-a', progresso: 40 });
    expect(c.agentes[0]).toMatchObject({ status: 'running', progresso: 40 });
  });
});

void PACKET;
