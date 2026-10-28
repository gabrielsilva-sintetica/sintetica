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

test('B5-2: Packet sem acceptance verificável é recusado antes de qualquer delegação', () => {
  // Teste com fixture que só tem 'manual' sem comando/expected
  const invalidPacket = loadFixture('packet_invalid_no_acceptance.json');
  
  const validation = validatePacketForCursor(invalidPacket);
  assert.equal(validation.valid, false, 'Packet com apenas acceptance manual deveria ser inválido');
  assert.ok(
    validation.errors.some(e => e.includes('Packet sem acceptance verificável é recusado antes de qualquer delegação')),
    'Erro esperado sobre ausência de acceptance verificável não encontrado'
  );

  // Chamada direta a packetToPrompt deve lançar exceção
  assert.throws(() => {
    packetToPrompt(invalidPacket);
  }, /Packet sem acceptance verificável é recusado/);

  // Teste com acceptance vazio []
  const emptyAcceptancePacket = { ...invalidPacket, acceptance: [] };
  assert.throws(() => {
    packetToPrompt(emptyAcceptancePacket);
  }, /Packet sem acceptance verificável é recusado/);

  // Teste com acceptance ausente
  const nullAcceptancePacket = { ...invalidPacket, acceptance: null };
  assert.throws(() => {
    packetToPrompt(nullAcceptancePacket);
  }, /Packet sem acceptance verificável é recusado/);
});

test('Segurança: tentativa de delegar com branch main é bloqueada', () => {
  const packet = loadFixture('packet_crud_endpoints.json');
  packet.branch = 'main';

  const validation = validatePacketForCursor(packet);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some(e => e.includes('nunca pode trabalhar diretamente na branch')));

  assert.throws(() => {
    packetToPrompt(packet);
  }, /nunca pode trabalhar diretamente na branch/);
});

test('Segurança: tentativa de touch na raiz ou contratos centrais é bloqueada', () => {
  const packet = loadFixture('packet_crud_endpoints.json');
  packet.touch = ['painel/contratos/03_comando.schema.json'];

  const validation = validatePacketForCursor(packet);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some(e => e.includes('não tem permissão para tocar em arquivos centrais')));
});
