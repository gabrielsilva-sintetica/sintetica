// Trilha da plataforma e ambiente da galáxia: a fila não repete a faixa que acabou e passa por todas; os arquivos das
// faixas existem; o ambiente só soa com algo trabalhando e sobe com a proximidade.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { escolherProxima, JANELA_SEM_REPETIR_MS, TEMA_DA_GALAXIA, TODAS_AS_FAIXAS, TRILHAS, type Faixa } from '../../lib/trilha';
import { AREAS_DA_TRILHA, AREA_GERAL, areaDaRota, familiaDaFaixa } from '../../lib/trilha-areas';
import { mistura } from '../../lib/ambiente-da-galaxia';

const PUBLICO = path.resolve(__dirname, '../../public');

describe('trilha da plataforma', () => {
  it('as faixas locais e o tema da galáxia existem em public/; as geradas vêm do Storage', () => {
    for (const f of [...TRILHAS, TEMA_DA_GALAXIA].filter((t) => t.arquivo.startsWith('/'))) {
      expect(fs.existsSync(path.join(PUBLICO, f.arquivo))).toBe(true);
    }
    for (const f of TRILHAS.filter((t) => !t.arquivo.startsWith('/'))) expect(f.arquivo).toMatch(/^https:\/\/.+\/storage\/v1\/object\/public\/trilhas\//);
  });

  it('nunca repete uma faixa em menos de 4 horas', () => {
    const faixas: Faixa[] = Array.from({ length: 60 }, (_, i) => ({ id: `f${i}`, nome: `F${i}`, arquivo: `/f${i}.m4a` }));
    const historico: Record<string, number> = {};
    let agora = 0;
    let atual: string | null = null;
    const tocouEm = new Map<string, number>();
    for (let i = 0; i < 300; i++) {
      const id = escolherProxima(historico, atual, agora, Math.random, faixas);
      const antes = tocouEm.get(id);
      if (antes !== undefined) expect(agora - antes).toBeGreaterThanOrEqual(JANELA_SEM_REPETIR_MS);
      tocouEm.set(id, agora);
      historico[id] = agora;
      atual = id;
      agora += 5 * 60 * 1000; // faixas de 5 min: 60 faixas = 5 horas
    }
  });

  it('a janela vale pelo menos as 2 horas pedidas (Gabriel, 31/10)', () => {
    expect(JANELA_SEM_REPETIR_MS).toBeGreaterThanOrEqual(2 * 60 * 60 * 1000);
  });

  it('com as famílias de cada área, nunca repete em menos de 2 horas, nem trocando de área toda hora', () => {
    const casa = ['galaxia', 'spider', 'universo', 'comercial', 'comando', 'vega', 'conversa', 'frota', 'ledger', 'turno'];
    const historico: Record<string, number> = {};
    const tocouEm = new Map<string, number>();
    let atual: string | null = null;
    let agora = 0;
    for (let i = 0; i < 400; i++) {
      const area = AREAS_DA_TRILHA.find((a) => a.familias[0] === casa[i % casa.length])!;
      const id = escolherProxima(historico, atual, agora, Math.random, TODAS_AS_FAIXAS, area.familias);
      const antes = tocouEm.get(id);
      if (antes !== undefined) expect(agora - antes).toBeGreaterThanOrEqual(2 * 60 * 60 * 1000);
      tocouEm.set(id, agora);
      historico[id] = agora;
      atual = id;
      agora += 5 * 60 * 1000;
    }
  });

  it('prefere as famílias da área e cai para qualquer livre quando as dela estão na janela', () => {
    const faixas: Faixa[] = ['spider-a', 'spider-b', 'cantina-a', 'bossa-a'].map((id) => ({ id, nome: id, arquivo: `/${id}` }));
    for (let i = 0; i < 20; i++) expect(escolherProxima({}, null, 1000, Math.random, faixas, ['spider'])).toMatch(/^spider-/);
    const historico = { 'spider-a': 900, 'spider-b': 900 };
    for (let i = 0; i < 20; i++) expect(escolherProxima(historico, null, 1000, Math.random, faixas, ['spider'])).toMatch(/^(cantina|bossa)-/);
  });

  it('se todas tocaram na janela, volta a que tocou há mais tempo (e nunca a que acabou)', () => {
    const faixas: Faixa[] = [
      { id: 'a', nome: 'A', arquivo: '/a' },
      { id: 'b', nome: 'B', arquivo: '/b' },
      { id: 'c', nome: 'C', arquivo: '/c' },
    ];
    expect(escolherProxima({ a: 100, b: 50, c: 200 }, 'b', 300, () => 0, faixas)).toBe('a');
  });

  it('com as geradas, a plataforma soma mais de 4 horas de música', async () => {
    const geradas = (await import('../../lib/trilhas-geradas.json')).default as { duracao: number }[];
    const minutos = geradas.reduce((s, g) => s + g.duracao, 0) / 60 + 5 * 2.5;
    expect(minutos).toBeGreaterThanOrEqual(240);
  });
});

describe('mapa rota → área da trilha', () => {
  it('toda família do mapa tem faixas no repertório, e o repertório passa de 8 horas (o dobro da janela)', async () => {
    const familias = new Set(TODAS_AS_FAIXAS.map((f) => familiaDaFaixa(f.id)));
    for (const area of AREAS_DA_TRILHA) for (const fam of area.familias) expect(familias.has(fam), `${area.nome}: família ${fam}`).toBe(true);
    for (const fam of AREA_GERAL.familias) expect(familias.has(fam), `geral: família ${fam}`).toBe(true);
    const geradas = (await import('../../lib/trilhas-geradas.json')).default as { duracao: number }[];
    expect(geradas.reduce((t, g) => t + g.duracao, 0) / 3600).toBeGreaterThanOrEqual(8);
  });

  it('cada rota cai na área certa (a mais específica ganha) e o resto no repertório geral', () => {
    expect(areaDaRota('/').nome).toBe('galaxia');
    expect(areaDaRota('/spider').nome).toBe('spider');
    expect(areaDaRota('/universo').nome).toBe('universo');
    expect(areaDaRota('/clientes/comercial').nome).toBe('comercial');
    expect(areaDaRota('/comando/').nome).toBe('comando');
    expect(areaDaRota('/chat/abc').nome).toBe('conversa');
    expect(areaDaRota('/login')).toBe(AREA_GERAL);
  });

  it('a família é o começo do id e o tema da galáxia é da família galaxia', () => {
    expect(familiaDaFaixa('spider-a')).toBe('spider');
    expect(familiaDaFaixa(TEMA_DA_GALAXIA.id)).toBe('galaxia');
  });
});

describe('ambiente da galáxia', () => {
  it('sem nada trabalhando, silêncio', () => {
    expect(mistura({ zoom: 2.5, focado: true, estacoes: 0, workers: 0, trafego: 0 })).toEqual({ zumbido: 0, oficina: 0, ronco: 0, radio: 0 });
  });

  it('de perto se ouve mais as estações e os workers; o ronco das rotas é de longe', () => {
    const longe = mistura({ zoom: 1, focado: false, estacoes: 2, workers: 2, trafego: 2 });
    const perto = mistura({ zoom: 2.2, focado: true, estacoes: 2, workers: 2, trafego: 2 });
    expect(perto.zumbido).toBeGreaterThan(longe.zumbido);
    expect(perto.oficina).toBeGreaterThan(longe.oficina);
    expect(longe.ronco).toBeGreaterThan(perto.ronco);
  });
});

describe('peça da pílula da trilha (public/painel/som/pilula)', () => {
  const PASTA_PILULA = path.join(PUBLICO, 'painel/som/pilula');

  it('existe em 512×128 com alfa real (PNG RGBA e WebP VP8X com bit de alfa) + @2x e máscara de luz', () => {
    for (const arq of ['pilula.webp', 'pilula.png', 'pilula-2x.webp', 'pilula-luz.webp']) {
      const p = path.join(PASTA_PILULA, arq);
      expect(fs.existsSync(p), `faltando ${arq}`).toBe(true);
      expect(fs.statSync(p).size).toBeGreaterThan(4000);
    }

    // PNG IHDR: bytes 16..20 = width (512), 20..24 = height (128), byte 25 = colorType (6 = RGBA)
    const png = fs.readFileSync(path.join(PASTA_PILULA, 'pilula.png'));
    expect(png.readUInt32BE(16)).toBe(512);
    expect(png.readUInt32BE(20)).toBe(128);
    expect(png[25]).toBe(6);

    // WebP VP8X: byte 20 tem o bit 4 (0x10) de alfa ligado e dimensões 512×128 nos bytes 24..29
    const webp = fs.readFileSync(path.join(PASTA_PILULA, 'pilula.webp'));
    expect(webp.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(webp.subarray(8, 16).toString('ascii')).toBe('WEBPVP8X');
    expect(webp[20] & 0x10).toBe(0x10);
    const w = 1 + webp.readUIntLE(24, 3);
    const h = 1 + webp.readUIntLE(27, 3);
    expect([w, h]).toEqual([512, 128]);
  });

  it('está aplicada em trilha.module.css com --cor-da-area por área e 5 barras no equalizador', () => {
    const css = fs.readFileSync(path.resolve(__dirname, '../../components/sons/trilha.module.css'), 'utf8');
    expect(css).toContain('/painel/som/pilula/pilula.webp');
    expect(css).toContain('/painel/som/pilula/pilula-luz.webp');
    expect(css).toContain('--cor-da-area');
    expect(css).toContain('.ondas i:nth-child(5)');
    for (const area of AREAS_DA_TRILHA) {
      expect(css).toContain(`data-area='${area.nome}'`);
    }

    const tsx = fs.readFileSync(path.resolve(__dirname, '../../components/sons/Trilha.tsx'), 'utf8');
    const blocoOndas = tsx.split('className={s.ondas}')[1]?.split('</span>')[0] ?? '';
    expect((blocoOndas.match(/<i\s*\/>/g) ?? []).length).toBe(5);
  });
});
