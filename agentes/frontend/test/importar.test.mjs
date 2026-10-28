// Teste sem rede do importador do mapa de design (contrato 11 §5). Rodar: node --test agentes/frontend/test/importar.test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { COLECAO, planejar, registrosDoGrafo } from '../importar_mapa_de_design.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const GRAFO = path.join(aqui, 'grafo-exemplo.json');
const grafo = JSON.parse(readFileSync(GRAFO, 'utf8'));

describe('importar mapa de design', () => {
  it('gera uma linha por família e por conceito, com chave estável e o repositório', () => {
    const r = registrosDoGrafo(grafo);
    assert.deepEqual(r.map((x) => x.key), ['familia:grafico', 'familia:ux', 'conceito:enfase-e-ponto-focal', 'conceito:contraste']);
    const enfase = r.find((x) => x.key === 'conceito:enfase-e-ponto-focal');
    assert.equal(enfase.data.caminho, 'design/conceitos/08-enfase-e-ponto-focal.md');
    assert.deepEqual(enfase.data.artefatos, ['topicos/11-hero.md']);
    assert.deepEqual(enfase.data.ligacoes, ['contraste']);
    assert.equal(enfase.data.repo, 'gabrielsilva-sintetica/aprendizado-frontend');
    assert.deepEqual(enfase.tags, ['conceito', 'grafico', 'pronto']);
    assert.equal(COLECAO, 'conhecimento-frontend');
  });

  it('reimportar o mesmo grafo não muda nada', () => {
    const r = registrosDoGrafo(grafo);
    // como o banco devolve: chaves do `data` em outra ordem e tags em outra ordem
    const doBanco = r.map((x) => ({ ...x, tags: [...x.tags].reverse(), data: Object.fromEntries(Object.entries(x.data).reverse()) }));
    const plano = planejar(r, doBanco);
    assert.deepEqual([plano.criar.length, plano.atualizar.length, plano.iguais.length, plano.remover.length], [0, 0, 4, 0]);
  });

  it('conceito novo é criado, mudado é atualizado e o que saiu do grafo é marcado removido', () => {
    const r = registrosDoGrafo(grafo);
    const existentes = [
      { ...r[2], data: { ...r[2].data, titulo: 'Ênfase (antigo)' } },
      { key: 'conceito:saiu', tags: ['conceito'], data: { tipo: 'conceito', slug: 'saiu', removido: false } },
      { key: 'conceito:ja-removido', tags: ['conceito', 'removido'], data: { tipo: 'conceito', slug: 'ja-removido', removido: true } },
    ];
    const plano = planejar(r, existentes);
    assert.deepEqual(plano.atualizar.map((x) => x.key), ['conceito:enfase-e-ponto-focal']);
    assert.equal(plano.criar.length, 3);
    assert.deepEqual(plano.remover.map((x) => x.key), ['conceito:saiu']);
    assert.equal(plano.remover[0].data.removido, true);
    assert.ok(plano.remover[0].tags.includes('removido'));
  });

  it('recusa grafo sem conceitos', () => {
    assert.throws(() => registrosDoGrafo({ familias: {} }), /grafo inválido/);
  });

  it('--previa sem credenciais só conta o que seria gravado e não chama a rede', () => {
    const vazio = path.join(tmpdir(), 'a2a-sem-config');
    const saida = execFileSync(process.execPath, [path.join(aqui, '..', 'importar_mapa_de_design.mjs'), '--grafo', GRAFO, '--previa'], {
      env: { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, A2A_CONFIG_DIR: vazio, HOME: vazio, USERPROFILE: vazio },
      encoding: 'utf8',
    });
    const r = JSON.parse(saida);
    assert.equal(r.sem_credenciais, true);
    assert.equal(r.a_gravar, 4);
  });
});
