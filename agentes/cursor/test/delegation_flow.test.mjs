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
    assert.ok(completedEvent.summary.includes('aprovado em todos os critérios de aceite'));

    console.log('--- Evidência do fluxo B5-3 ---');
    console.log(`Eventos gerados (${receivedEvents.length}):`, eventTypes.join(' -> '));
    console.log('Resumo do evento final:', completedEvent.summary);
  } finally {
    await mockServer.close();
  }
});

test('Fluxo delegate_cursor com falha no teste de aceite emite packet_failed', async () => {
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

    assert.equal(result.success, false);
    const eventTypes = receivedEvents.map(e => e.type);
    assert.ok(eventTypes.includes('cursor_run'));
    assert.ok(eventTypes.includes('packet_failed'));

    const failEvent = receivedEvents.find(e => e.type === 'packet_failed');
    assert.equal(failEvent.severity, 'error');
    assert.ok(failEvent.summary.includes('rejeitado: falha no aceite'));
  } finally {
    await mockServer.close();
  }
});

test('Packet sem acceptance verificável: AVISO no log e a delegação segue até o fim', async () => {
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
    const aviso = eventos.find(e => e.type === 'note' && e.severity === 'warning');
    assert.ok(aviso, 'o aviso vai para o log como evento note/warning');
    assert.ok(aviso.summary.includes('AVISO') && aviso.data.warnings.length > 0);
    assert.ok(!eventos.some(e => e.type === 'packet_failed'), 'nenhum packet_failed');
    assert.ok(eventos.some(e => e.type === 'packet_completed'));
  } finally {
    await mockServer.close();
  }
});
