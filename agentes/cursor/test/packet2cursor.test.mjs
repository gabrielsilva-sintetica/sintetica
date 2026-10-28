import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  packetToPrompt,
  packetToCursorApiPayload,
  validatePacketForCursor
} from '../src/packet2cursor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fixturesDir = path.join(__dirname, 'fixtures');

function loadFixture(name) {
  const content = fs.readFileSync(path.join(fixturesDir, name), 'utf8');
  return JSON.parse(content);
}

test('B5-1: packet2cursor gera prompt válido para 3 packets de exemplo com campos obrigatórios', () => {
  const fixtures = [
    'packet_crud_endpoints.json',
    'packet_dto_models.json',
    'packet_unit_tests.json'
  ];

  for (const fixName of fixtures) {
    const packet = loadFixture(fixName);
    
    // Validação estrita
    const validation = validatePacketForCursor(packet);
    assert.equal(validation.valid, true, `Validação falhou para ${fixName}: ${validation.errors.join(', ')}`);

    // Geração do prompt formatado
    const prompt = packetToPrompt(packet);
    assert.ok(typeof prompt === 'string' && prompt.length > 200, `Prompt gerado vazio para ${fixName}`);

    // Checagem de seções obrigatórias no prompt
    assert.ok(prompt.includes(packet.code), `Prompt deve conter código ${packet.code}`);
    assert.ok(prompt.includes(packet.title), `Prompt deve conter título ${packet.title}`);
    assert.ok(prompt.includes(packet.branch), `Prompt deve conter branch ${packet.branch}`);
    assert.ok(prompt.includes('INSTRUÇÕES DE LEITURA OBRIGATÓRIA'), `Prompt deve conter seção de leitura`);
    assert.ok(prompt.includes('ESCOPO DE TRABALHO'), `Prompt deve conter escopo de trabalho`);
    assert.ok(prompt.includes('CRITÉRIOS DE ACEITE'), `Prompt deve conter critérios de aceite`);
    assert.ok(prompt.includes('NUNCA realize commits diretamente na `main`'), `Prompt deve conter regra de ouro de branch`);

    // Geração do payload da API oficial do Cursor
    const payload = packetToCursorApiPayload(packet);
    assert.ok(payload.prompt && typeof payload.prompt.text === 'string');
    assert.ok(Array.isArray(payload.repos) && payload.repos.length === 1);
    assert.equal(payload.repos[0].startingRef, packet.ref_commit);
    assert.equal(payload.autoCreatePR, true);
    assert.equal(payload.workOnCurrentBranch, false);
  }
});

test('Aceite é só dado: ausente, vazio, em texto livre ou só manual vale, sem aviso e sem recusa', () => {
  // Fixture que só tem critério 'manual' sem comando/expected
  const semVerificavel = loadFixture('packet_invalid_no_acceptance.json');

  const validation = validatePacketForCursor(semVerificavel);
  assert.equal(validation.valid, true, 'Aceite não verificável não recusa mais');
  assert.deepEqual(validation.errors, []);
  assert.deepEqual(validation.warnings, [], 'aceite não gera aviso');

  // O prompt é gerado normalmente
  assert.ok(packetToPrompt(semVerificavel).includes('TAREFA DELEGADA'));

  // acceptance vazio [], ausente/null: também geram o prompt, sem aviso
  for (const acceptance of [[], null, undefined]) {
    const p = { ...semVerificavel, acceptance };
    const v = validatePacketForCursor(p);
    assert.equal(v.valid, true);
    assert.deepEqual(v.warnings, [], String(acceptance));
    assert.ok(packetToPrompt(p).includes('nenhum critério de aceite informado'));
  }
  // texto livre e lista de qualquer forma entram no prompt como informação
  assert.ok(packetToPrompt({ ...semVerificavel, acceptance: 'Pronto quando o Gabriel gostar' }).includes('Pronto quando o Gabriel gostar'));
  assert.ok(packetToPrompt({ ...semVerificavel, acceptance: ['uma frase solta', { check: 'item livre' }] }).includes('uma frase solta'));
  // read, touch, do_not_touch e invariants também são opcionais
  const { read: _r, touch: _t, do_not_touch: _d, invariants: _i, ...enxuto } = semVerificavel;
  const venx = validatePacketForCursor(enxuto);
  assert.equal(venx.valid, true, venx.errors.join(', '));
  assert.ok(packetToPrompt(enxuto).includes('TAREFA DELEGADA'));
});

test('Formato quebrado continua sendo erro normal (campo obrigatório ausente)', () => {
  const packet = loadFixture('packet_crud_endpoints.json');
  delete packet.objective_md;
  const validation = validatePacketForCursor(packet);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some(e => e.includes("'objective_md'")));
  assert.throws(() => packetToPrompt(packet), /Campo obrigatório ausente/);
  assert.equal(validatePacketForCursor(null).valid, false);
});

test('Branch main vira aviso (não recusa)', () => {
  const packet = loadFixture('packet_crud_endpoints.json');
  packet.branch = 'main';

  const validation = validatePacketForCursor(packet);
  assert.equal(validation.valid, true);
  assert.ok(validation.warnings.some(w => w.includes("trabalhar direto na branch 'main'")));
  assert.ok(packetToPrompt(packet).includes('TAREFA DELEGADA'));
});

test('Touch na raiz ou em contratos centrais vira aviso (não recusa)', () => {
  const packet = loadFixture('packet_crud_endpoints.json');
  packet.touch = ['painel/contratos/03_comando.schema.json', '.'];

  const validation = validatePacketForCursor(packet);
  assert.equal(validation.valid, true);
  assert.ok(validation.warnings.some(w => w.includes('arquivo central')));
  assert.ok(validation.warnings.some(w => w.includes('raiz do repositório')));
});
