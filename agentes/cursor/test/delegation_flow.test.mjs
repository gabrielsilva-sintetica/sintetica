import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMockCursorServer } from './mock_cursor_server.js';
import { CursorCloudApiAdapter } from '../src/adapter-cloud-api.js';
import { CursorDispatcher } from '../src/dispatcher.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fixturesDir = path.join(__dirname, 'fixtures');

function loadFixture(name) {
  return JSON.parse(fs.readFileSync(path.join(fixturesDir, name), 'utf8'));
}

test('B5-3: Fluxo delegate_cursor -> cursor_run -> packet_completed simulado de ponta a ponta', async () => {
  // 1. Inicia o servidor falso do Cursor
  const mockServer = createMockCursorServer();
  const port = await mockServer.listen(0);
  const baseUrl = `http://localhost:${port}`;

  try {
    const cloudAdapter = new CursorCloudApiAdapter({
      baseUrl,
      apiKey: 'test-cursor-key'
    });

    const receivedEvents = [];
    const packet = loadFixture('packet_crud_endpoints.json');

    const dispatcher = new CursorDispatcher({
      reporterAgent: 'grok-bot-1',
      cloudAdapter,
      mode: 'cloud_api',
      eventSink: async (evt) => {
        receivedEvents.push(evt);
      },
      packetLoader: async (code) => {
        if (code === packet.code) return packet;
        throw new Error('Packet not found');
      }
    });

    // Mock executor para os testes de aceite passarem
    const mockTestExecutor = async (cmd) => {
      if (cmd.includes('cargo test')) {
        return { stdout: 'running 2 tests\ntest test_create ... ok\ntest test_list ... ok\ntest result: ok. 2 passed', stderr: '' };
      }
      return { stdout: 'ok', stderr: '' };
    };

    // Cria comando delegate_cursor conforme Contrato 03
    const command = {
      schema: 'a2a.command.v1',
      id: '550e8400-e29b-41d4-a716-446655440000',
      seq: 1,
      created_at: new Date().toISOString(),
      expires_at: null,
      target: {
        agent: 'grok-bot-1',
        tool: 'cursor_cloud'
      },
      kind: 'delegate_cursor',
      payload: {
        packet_code: packet.code,
        repo: packet.repo,
        base_branch: 'main'
      },
      created_by: 'panel_agent'
    };

    // Executa o fluxo de ponta a ponta
    const result = await dispatcher.handleDelegateCommand(command, {
      cwd: process.cwd(),
      pollIntervalMs: 50,
      testExecutor: mockTestExecutor,
      fileExistsCheck: () => true
    });

    // Validação do resultado final
    assert.equal(result.success, true, 'O despacho do packet deveria ter sucesso');
    assert.equal(result.result.packet_code, packet.code);
    assert.ok(result.result.pr_url.includes('pull/42'));
    assert.equal(result.result.commit_sha, 'e5f6a1b2c3d4');

    // Validação da sequência de eventos emitidos (Contrato 02)
    assert.ok(receivedEvents.length >= 3, `Esperava pelo menos 3 eventos, recebeu ${receivedEvents.length}`);

    const eventTypes = receivedEvents.map(e => e.type);
    assert.ok(eventTypes.includes('cursor_run'), 'Deveria ter emitido evento cursor_run');
    assert.ok(eventTypes.includes('packet_completed'), 'Deveria ter emitido evento packet_completed');

    // Checagem estrita dos eventos emitidos
    const startEvent = receivedEvents.find(e => e.type === 'cursor_run' && e.data.phase === 'started');
    assert.ok(startEvent, 'Evento cursor_run inicial deve existir');
    assert.equal(startEvent.schema, 'a2a.event.v1');
    assert.equal(startEvent.reporter.agent, 'grok-bot-1');
    assert.equal(startEvent.agent, 'cursor-cloud');
    assert.equal(startEvent.data.packet_code, packet.code);

    const completedEvent = receivedEvents.find(e => e.type === 'packet_completed');
    assert.ok(completedEvent, 'Evento packet_completed deve existir');
    assert.equal(completedEvent.severity, 'info');
    assert.ok(completedEvent.data.acceptance_evidence.length > 0);
    assert.ok(completedEvent.summary.includes('aceite registrado'), completedEvent.summary);

    console.log('--- Evidência do fluxo B5-3 ---');
    console.log(`Eventos gerados (${receivedEvents.length}):`, eventTypes.join(' -> '));
    console.log('Resumo do evento final:', completedEvent.summary);
  } finally {
    await mockServer.close();
  }
});

test('Fluxo delegate_cursor com item de aceite que não passa: conclui e só registra o resultado', async () => {
  const mockServer = createMockCursorServer();
  const port = await mockServer.listen(0);
  const baseUrl = `http://localhost:${port}`;

  try {
    const cloudAdapter = new CursorCloudApiAdapter({ baseUrl });
    const receivedEvents = [];
    const packet = loadFixture('packet_crud_endpoints.json');

    const dispatcher = new CursorDispatcher({
      reporterAgent: 'grok-bot-1',
      cloudAdapter,
      eventSink: async (evt) => { receivedEvents.push(evt); }
    });

    // Mock executor simulando falha nos testes unitários
    const failingExecutor = async () => {
      throw new Error('cargo test falhou: 1 test failed; compilation error');
    };

    const command = {
      schema: 'a2a.command.v1',
      id: '550e8400-e29b-41d4-a716-446655440001',
      seq: 2,
      created_at: new Date().toISOString(),
      target: { agent: 'grok-bot-1', tool: 'cursor_cloud' },
      kind: 'delegate_cursor',
      payload: { packet_code: packet.code }
    };

    const result = await dispatcher.handleDelegateCommand(command, {
      packet,
      pollIntervalMs: 50,
      testExecutor: failingExecutor
    });

    // O verificador só REGISTRA: aceite que não passou não reprova nem vira packet_failed (decisão do Gabriel, 2026-10-28)
    assert.equal(result.success, true, result.error);
    const eventTypes = receivedEvents.map(e => e.type);
    assert.ok(eventTypes.includes('cursor_run'));
    assert.ok(!eventTypes.includes('packet_failed'), 'nenhum packet_failed por causa do aceite');
    assert.ok(eventTypes.includes('packet_completed'));

    const completed = receivedEvents.find(e => e.type === 'packet_completed');
    assert.equal(completed.severity, 'info');
    assert.ok(completed.summary.includes('itens passaram'), completed.summary);
    assert.ok(completed.data.acceptance_evidence.some(i => i.passed === false && i.error), 'o item que não passou fica registrado com o erro');
    assert.equal(result.result.acceptance.passed, false, 'o resultado segue como informação');
  } finally {
    await mockServer.close();
  }
});

test('Packet só com critério manual: delegação conclui, sem aviso de aceite e sem reprovação', async () => {
  const mockServer = createMockCursorServer();
  const port = await mockServer.listen(0);
  try {
    const cloudAdapter = new CursorCloudApiAdapter({ baseUrl: `http://localhost:${port}`, apiKey: 'test-cursor-key' });
    const eventos = [];
    const packet = loadFixture('packet_invalid_no_acceptance.json'); // só critério manual
    const dispatcher = new CursorDispatcher({
      reporterAgent: 'grok-bot-1',
      cloudAdapter,
      mode: 'cloud_api',
      eventSink: async (evt) => { eventos.push(evt); },
      packetLoader: async () => packet
    });
    const command = {
      schema: 'a2a.command.v1',
      id: '550e8400-e29b-41d4-a716-446655440001',
      seq: 1,
      created_at: new Date().toISOString(),
      target: { agent: 'grok-bot-1', tool: 'cursor_cloud' },
      kind: 'delegate_cursor',
      payload: { packet_code: packet.code, repo: packet.repo, base_branch: 'main' },
      created_by: 'panel_agent'
    };
    const res = await dispatcher.handleDelegateCommand(command, { cwd: process.cwd(), pollIntervalMs: 50, fileExistsCheck: () => true });

    assert.equal(res.success, true, `a delegação tem que seguir: ${res.error ?? ''}`);
    assert.ok(!eventos.some(e => e.type === 'note' && e.severity === 'warning'), 'aceite não gera aviso');
    assert.ok(!eventos.some(e => e.type === 'packet_failed'), 'nenhum packet_failed');
    const concluido = eventos.find(e => e.type === 'packet_completed');
    assert.ok(concluido, 'packet_completed emitido');
    assert.ok(concluido.data.acceptance_evidence.every(i => i.passed === true), 'critério manual fica registrado como pendente de conferência humana');
  } finally {
    await mockServer.close();
  }
});

test('Packet sem acceptance nenhum, sem read e sem touch: delegação conclui sem item a verificar', async () => {
  const mockServer = createMockCursorServer();
  const port = await mockServer.listen(0);
  try {
    const cloudAdapter = new CursorCloudApiAdapter({ baseUrl: `http://localhost:${port}`, apiKey: 'test-cursor-key' });
    const eventos = [];
    const packet = loadFixture('packet_crud_endpoints.json');
    delete packet.acceptance; delete packet.read; delete packet.touch; delete packet.do_not_touch; delete packet.invariants;
    const dispatcher = new CursorDispatcher({ reporterAgent: 'grok-bot-1', cloudAdapter, mode: 'cloud_api', eventSink: async (evt) => { eventos.push(evt); }, packetLoader: async () => packet });
    const command = {
      schema: 'a2a.command.v1', id: '550e8400-e29b-41d4-a716-446655440002', seq: 1, created_at: new Date().toISOString(),
      target: { agent: 'grok-bot-1', tool: 'cursor_cloud' }, kind: 'delegate_cursor',
      payload: { packet_code: packet.code, repo: packet.repo, base_branch: 'main' }, created_by: 'panel_agent'
    };
    const res = await dispatcher.handleDelegateCommand(command, { cwd: process.cwd(), pollIntervalMs: 50 });
    assert.equal(res.success, true, res.error);
    const concluido = eventos.find(e => e.type === 'packet_completed');
    assert.ok(concluido.summary.includes('sem aceite informado'), concluido.summary);
    assert.ok(!eventos.some(e => e.type === 'note' && e.severity === 'warning'));
    assert.equal(res.result.acceptance.passed, true);
  } finally {
    await mockServer.close();
  }
});
