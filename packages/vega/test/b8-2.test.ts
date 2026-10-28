// Testes de lógica do B8-2: geometria do monograma (B8-12), mapa A2A (B8-15), máscara (B8-13), abas e favicon (B8-16).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  SEGMENTS,
  poseNascimento,
  POSES_GARRA,
  PORTAS_MONOGRAMA,
  espessuraOptica,
} from '../src/geometria-marca.ts';
import { DADOS_DEMO_NOS } from '../src/mapa-dados.ts';
import { FERRAMENTAS } from '../src/tipos.ts';
import { formatarTituloVega, corDoEstado } from '../src/aba.ts';

const EMBLEM_PATH = path.resolve(import.meta.dirname, '..', '..', 'ui', 'src', 'components', 'canvas', 'Emblem.tsx');

describe('geometria oficial do monograma (B8-12)', () => {
  it('reproduz com exatidão as poses k0 e k2 do Emblem oficial', () => {
    const emblemSrc = readFileSync(EMBLEM_PATH, 'utf8');

    for (const seg of SEGMENTS) {
      // Confere se o ID e as poses k0 e k2 existem no arquivo original do Emblem
      assert.ok(emblemSrc.includes(`id: '${seg.id}'`), `ID ${seg.id} não encontrado no Emblem`);
      assert.ok(emblemSrc.includes(`cx: ${seg.k0.cx}`), `cx k0 ${seg.k0.cx} não encontrado`);
      assert.ok(emblemSrc.includes(`cy: ${seg.k0.cy}`), `cy k0 ${seg.k0.cy} não encontrado`);
      assert.ok(emblemSrc.includes(`len: ${seg.k0.len}`), `len k0 ${seg.k0.len} não encontrado`);
      assert.ok(emblemSrc.includes(`cx: ${seg.k2.cx}`), `cx k2 ${seg.k2.cx} não encontrado`);
      assert.ok(emblemSrc.includes(`cy: ${seg.k2.cy}`), `cy k2 ${seg.k2.cy} não encontrado`);
      assert.ok(emblemSrc.includes(`len: ${seg.k2.len}`), `len k2 ${seg.k2.len} não encontrado`);
    }
  });

  it('interpolação do nascimento começa em k0 e termina exatamente em k2', () => {
    for (const seg of SEGMENTS) {
      const p0 = poseNascimento(seg, 0);
      assert.deepEqual(p0, seg.k0);

      const p1 = poseNascimento(seg, 1);
      assert.ok(Math.abs(p1.cx - seg.k2.cx) < 0.001);
      assert.ok(Math.abs(p1.cy - seg.k2.cy) < 0.001);
      assert.ok(Math.abs(p1.angle - seg.k2.angle) < 0.001);
      assert.ok(Math.abs(p1.len - seg.k2.len) < 0.001);
    }
  });

  it('a garra recolhe a barra superior e alinha pernas e haste a 118 graus', () => {
    assert.equal(POSES_GARRA.top.len, 0);
    assert.equal(POSES_GARRA['mid-left'].angle, 118);
    assert.equal(POSES_GARRA['mid-right'].angle, 118);
    assert.equal(POSES_GARRA['low-left'].angle, 118);
  });

  it('espessura óptica compensa em tamanhos pequenos', () => {
    assert.ok(espessuraOptica(16) > espessuraOptica(32));
    assert.ok(espessuraOptica(32) > espessuraOptica(96));
    assert.equal(espessuraOptica(96), 42);
  });

  it('possui as 5 portas de saída do monograma mapeadas', () => {
    assert.ok(PORTAS_MONOGRAMA.infra);
    assert.ok(PORTAS_MONOGRAMA.humano);
    assert.ok(PORTAS_MONOGRAMA.executorA);
    assert.ok(PORTAS_MONOGRAMA.executorB);
    assert.ok(PORTAS_MONOGRAMA.grok);
  });
});

describe('mapa de conexões A2A (B8-15)', () => {
  it('contém todas as ferramentas do contrato 02 mais infraestrutura (API, Supabase e Grok)', () => {
    const ids = new Set(DADOS_DEMO_NOS.map((n) => n.id));
    assert.ok(ids.has('vega'));
    assert.ok(ids.has('painel_api'));
    assert.ok(ids.has('supabase'));
    assert.ok(ids.has('grok_bot'));
    assert.ok(ids.has('claude_code'));
    assert.ok(ids.has('antigravity'));
    assert.ok(ids.has('cursor_cloud'));
    assert.ok(ids.has('colab'));
    assert.ok(ids.has('github'));
    assert.ok(ids.has('drive'));
  });

  it('cada nó possui conta ativa, último batimento e estado válido', () => {
    for (const no of DADOS_DEMO_NOS) {
      assert.ok(no.nome.length > 0);
      assert.ok(no.ultimoBatimento.length > 0);
      assert.ok(['working', 'waiting', 'blocked', 'idle', 'limit_reached', 'error'].includes(no.estado));
    }
  });
});

describe('aba do navegador e título (B8-16)', () => {
  it('formata o título com a aba e pendências', () => {
    assert.equal(formatarTituloVega('Visão', 0), 'Vega · Visão');
    assert.equal(formatarTituloVega('Conexões', 0), 'Vega · Conexões');
    assert.equal(formatarTituloVega('Garra', 3), '(3) Vega espera você · Vega · Garra');
  });

  it('cor do estado responde com a paleta da marca', () => {
    assert.equal(corDoEstado('erro'), '#f87171');
    assert.equal(corDoEstado('esperando_voce'), '#c9a38a');
    assert.equal(corDoEstado('repouso'), '#B1AAE4');
  });
});
