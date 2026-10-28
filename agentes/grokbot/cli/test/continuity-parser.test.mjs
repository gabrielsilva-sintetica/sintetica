import { test, describe } from 'node:test';
import assert from 'node:assert';
import path from 'node:path';
import { parseContinuityMd } from '../src/continuity-parser.js';
import { validateContinuity } from '../src/validator.js';

describe('Parser de Continuidade Markdown', () => {
  test('Lê arquivo de execução real e gera documento de continuidade válido', () => {
    // Path to our actual execution MD
    const mdPath = path.resolve(import.meta.dirname, '../../../../docs/diario/execucoes/A7-grokbot-kit--MD_EXECUCAO.md');
    const doc = parseContinuityMd(mdPath, {
      project: 'painel-a2a',
      savedBy: 'grok-bot-1'
    });

    assert.strictEqual(doc.schema, 'a2a.continuity.v1');
    assert.strictEqual(doc.project, 'painel-a2a');
    assert.ok(doc.content_hash);
    assert.ok(doc.structured.summary);
    assert.ok(doc.structured.next_act);

    const validation = validateContinuity(doc);
    assert.strictEqual(validation.valid, true, `Validação falhou: ${validation.error}`);
  });
});
