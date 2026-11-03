// node --test scripts/worker/pacote.test.mjs  (sem rede e sem modelo)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { comContextoDoProjeto, lerContexto, montarPacote, semAviso } from './pacote.mjs';

const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'pacote-'));
const dir = path.join(raiz, 'contexto', 'projetos', 'demo');
fs.mkdirSync(dir, { recursive: true });
const AV = '<!-- aviso-do-metodo -->\n> MÉTODO DO GABRIEL\n<!-- /aviso-do-metodo -->\n';
fs.writeFileSync(path.join(dir, 'contexto-da-empresa.md'), `# Empresa\n\n${AV}\nEmpresa Demo faz X.`);
fs.writeFileSync(path.join(dir, 'contexto-do-projeto.md'), '# Projeto\n\nProjeto Demo resolve Y.');

test('lerContexto: lê os 2 MDs sem o aviso e lista o que falta', () => {
  const c = lerContexto('demo', raiz);
  assert.match(c.empresa, /Empresa Demo/);
  assert.ok(!c.empresa.includes('MÉTODO DO GABRIEL'));
  assert.deepEqual(lerContexto('outro', raiz).faltam, ['contexto-da-empresa.md', 'contexto-do-projeto.md']);
});

test('lerContexto: slug com caminho é recusado', () => {
  assert.throws(() => lerContexto('../x', raiz), /inválido/);
  assert.throws(() => lerContexto('A/B', raiz), /inválido/);
});

test('montarPacote: seis seções na ordem, retorno por nome e ausência dita sem inventar', () => {
  const t = montarPacote({ projeto: 'demo', extrair: 'Extraia os prazos do PDF.', retorno: 'indice', fonte: 'anexo.pdf' }, raiz);
  const ordem = ['## 1. CONTEXTO DA EMPRESA', '## 2. CONTEXTO DO PROJETO', '## 3. O QUE EXTRAIR', '## 4. FONTE', '## 5. FORMATO DE RETORNO', '## 6. ONDE ENTREGAR'].map((s) => t.indexOf(s));
  assert.ok(ordem.every((n, i) => n >= 0 && (i === 0 || n > ordem[i - 1])), 'seções fora de ordem');
  assert.match(t, /ÍNDICE DETALHADO E CONTEXTUAL/);
  assert.match(t, /Projeto Demo resolve Y/);
  const sem = montarPacote({ projeto: 'nada', extrair: 'x' }, raiz);
  assert.match(sem, /arquivo ausente: contexto\/projetos\/nada\/contexto-da-empresa\.md/);
  assert.throws(() => montarPacote({ projeto: 'demo', extrair: '  ' }, raiz), /falta o que extrair/);
});

test('comContextoDoProjeto: só com ref.projeto, uma vez só, e slug ruim não derruba o pedido', () => {
  assert.equal(comContextoDoProjeto('oi', {}, raiz), 'oi');
  const p = comContextoDoProjeto('Leia o PDF.', { projeto: 'demo', retorno: 'arquivo' }, raiz);
  assert.match(p, /PACOTE DE PEDIDO AO WORKER/);
  assert.match(p, /ARQUIVO PRONTO/);
  assert.equal(comContextoDoProjeto(p, { projeto: 'demo' }, raiz), p);
  assert.equal(comContextoDoProjeto('Leia.', { projeto: '../x' }, raiz), 'Leia.');
});

test('semAviso tira o bloco do método', () => {
  assert.equal(semAviso(`a\n${AV}b`), 'a\nb');
});
