import { test, describe } from 'node:test';
import assert from 'node:assert';
import { validateEvent, validateCommand, validateContinuity } from '../src/validator.js';

describe('Validador de Schemas JSON', () => {
  test('Evento válido de progresso passa na validação', () => {
    const validEvent = {
      schema: 'a2a.event.v1',
      idempotency_key: 'grok-bot-1:run-123:progress:2026-10-28T04:00',
      occurred_at: '2026-10-28T04:00:00Z',
      reporter: {
        agent: 'grok-bot-1',
        host: 'vm-grok'
      },
      agent: 'claude-code-a',
      project: 'painel-a2a',
      type: 'progress',
      severity: 'info',
      summary: 'Execução do T1 em andamento',
      data: {
        state: 'working',
        tool: 'claude_code',
        percent: 45,
        current_step: 'Compilando testes unitários',
        done: ['Setup do projeto'],
        next: ['Execução dos testes'],
        audit: {
          verdict: 'ok',
          notes: ['Respeita regras comuns']
        }
      }
    };

    const res = validateEvent(validEvent);
    assert.strictEqual(res.valid, true);
  });

  test('Evento inválido é rejeitado com mensagem clara (campos ausentes)', () => {
    const invalidEvent = {
      schema: 'a2a.event.v1',
      // idempotency_key ausente
      occurred_at: '2026-10-28T04:00:00Z',
      reporter: { agent: 'grok-bot-1' },
      type: 'progress',
      // summary ausente
      data: {
        state: 'working',
        tool: 'grok_bot',
        current_step: 'Etapa teste'
      }
    };

    const res = validateEvent(invalidEvent);
    assert.strictEqual(res.valid, false);
    assert.ok(res.error.includes('Campo obrigatório ausente'));
  });

  test('Evento inválido com percentual > 100 ou estado inválido é rejeitado', () => {
    const invalidEvent = {
      schema: 'a2a.event.v1',
      idempotency_key: 'grok-bot-1:run-123:progress:2026-10-28T04:00',
      occurred_at: '2026-10-28T04:00:00Z',
      reporter: { agent: 'grok-bot-1' },
      type: 'progress',
      summary: 'Progresso fora da escala',
      data: {
        state: 'invalido_estado',
        tool: 'grok_bot',
        current_step: 'Passo inválido',
        percent: 150
      }
    };

    const res = validateEvent(invalidEvent);
    assert.strictEqual(res.valid, false);
    assert.ok(res.error.includes('Valor excede o limite') || res.error.includes('Valor inválido'));
  });

  test('Comando válido passa na validação', () => {
    const validCmd = {
      schema: 'a2a.command.v1',
      id: '550e8400-e29b-41d4-a716-446655440000',
      seq: 1,
      created_at: '2026-10-28T04:00:00Z',
      target: {
        agent: 'grok-bot-1',
        tool: 'claude_code'
      },
      kind: 'start_task',
      payload: {
        packet_code: 'A7'
      },
      created_by: 'human'
    };

    const res = validateCommand(validCmd);
    assert.strictEqual(res.valid, true);
  });

  test('Documento de continuidade válido passa na validação', () => {
    const validDoc = {
      schema: 'a2a.continuity.v1',
      project: 'painel-a2a',
      repo: 'gabrielsilva-sintetica/sintetica',
      path: 'docs/diario/execucoes/A7-grokbot-kit--MD_EXECUCAO.md',
      kind: 'execution_md',
      content_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      saved_by: 'grok-bot-1',
      content_md: '# Sessão\nContinuidade',
      structured: {
        summary: 'Resumo da sessão',
        done: ['T1 concluído'],
        next_act: 'Iniciar T2'
      }
    };

    const res = validateContinuity(validDoc);
    assert.strictEqual(res.valid, true);
  });
});
