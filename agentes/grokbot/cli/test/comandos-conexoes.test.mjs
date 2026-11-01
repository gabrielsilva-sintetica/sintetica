// a2a conexoes mapa: imprime o Mapa das conexões, uma seção por slug, e lista os slugs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { executarConexoes, secoesDoMapa } from '../src/comandos-conexoes.js';

test('secoesDoMapa corta por ### e para antes do próximo ##', () => {
  const s = secoesDoMapa('# T\n## 3\n### a\nx\n### b\ny\n## 4\nz\n');
  assert.deepEqual(s.map((x) => x.slug), ['a', 'b']);
  assert.equal(s[1].texto, '### b\ny');
});

test('mapa --lista traz os slugs reais; slug traz a seção; slug desconhecido falha', () => {
  const l = executarConexoes(['conexoes', 'mapa'], { lista: true });
  assert.equal(l.exit, 0);
  assert.ok(l.texto.split('\n').includes('anthropic-vega'));
  const s = executarConexoes(['conexoes', 'mapa', 'supabase'], {});
  assert.match(s.texto, /^### supabase/);
  assert.equal(executarConexoes(['conexoes', 'mapa', 'nada'], {}).exit, 1);
  assert.equal(executarConexoes(['conexoes', 'outro'], {}).exit, 2);
});
