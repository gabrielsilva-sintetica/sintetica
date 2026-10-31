// Trilha da plataforma e ambiente da galáxia: a fila não repete a faixa que acabou e passa por todas; os arquivos das
// faixas existem; o ambiente só soa com algo trabalhando e sobe com a proximidade.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CORTE_ABERTO_HZ, CORTE_FECHADO_HZ, escolherProxima, frequenciaDoFiltro, JANELA_SEM_REPETIR_MS, nivelDaBatida, TEMA_DA_GALAXIA, TODAS_AS_FAIXAS, TRILHAS, type Faixa } from '../../lib/trilha';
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

describe('filtro da aproximação (música que respira com o Universo)', () => {
  it('abre em 0, fecha em 1 e desce sem voltar a subir no caminho', () => {
    expect(frequenciaDoFiltro(0)).toBe(CORTE_ABERTO_HZ);
    expect(frequenciaDoFiltro(1)).toBeCloseTo(CORTE_FECHADO_HZ, 5);
    let antes = Infinity;
    for (let p = 0; p <= 1.0001; p += 0.05) {
      const f = frequenciaDoFiltro(p);
      expect(f).toBeLessThanOrEqual(antes);
      antes = f;
    }
  });

  it('valores fora de 0–1 ou inválidos ficam presos nos extremos', () => {
    expect(frequenciaDoFiltro(-3)).toBe(CORTE_ABERTO_HZ);
    expect(frequenciaDoFiltro(9)).toBeCloseTo(CORTE_FECHADO_HZ, 5);
    expect(frequenciaDoFiltro(NaN)).toBe(CORTE_ABERTO_HZ);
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

describe('batida da trilha', () => {
  it('silêncio dá 0; o nível fica entre 0 e 1 e se adapta ao volume', () => {
    expect(nivelDaBatida(new Uint8Array(128), 0.3).nivel).toBe(0);
    expect(nivelDaBatida([], 0.3).nivel).toBe(0);
    const baixo = nivelDaBatida(new Uint8Array(128).fill(30), 0.12);
    expect(baixo.nivel).toBeGreaterThan(0.9);
    const forte = nivelDaBatida(new Uint8Array(128).fill(255), 0.5);
    expect(forte.nivel).toBe(1);
    expect(forte.pico).toBe(1);
    const meio = nivelDaBatida(new Uint8Array(128).fill(128), forte.pico);
    expect(meio.nivel).toBeGreaterThan(0.4);
    expect(meio.nivel).toBeLessThan(0.6);
  });
});

describe('pílula da trilha por código (SVG + CSS)', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../../components/sons/trilha.module.css'), 'utf8');
  const tsx = fs.readFileSync(path.resolve(__dirname, '../../components/sons/Trilha.tsx'), 'utf8');

  it('cápsula de vidro em SVG inline, sem imagem raster e sem texto', () => {
    expect(css).not.toContain('/painel/som/pilula');
    const svg = tsx.split('<svg className={s.vidro}')[1]?.split('</svg>')[0] ?? '';
    expect(svg.length).toBeGreaterThan(0);
    expect(svg).not.toContain('<text');
  });

  it('5 barras no equalizador, altura por --batida e tom por --cor-da-area em todas as áreas', () => {
    const blocoOndas = tsx.split('className={s.ondas}')[1]?.split('</span>')[0] ?? '';
    expect((blocoOndas.match(/<i\s*\/>/g) ?? []).length).toBe(5);
    expect(css).toContain('var(--batida, 0)');
    expect(css).toContain('.ondas i:nth-child(5)');
    expect(css).toContain('--cor-da-area');
    for (const area of AREAS_DA_TRILHA) expect(css).toContain(`data-area='${area.nome}'`);
  });

  it('movimento reduzido desliga a animação e a transição das barras', () => {
    const reduzido = css.split('@media (prefers-reduced-motion: reduce)')[1] ?? '';
    expect(reduzido).toMatch(/\.ondas i \{[^}]*animation: none/);
    expect(reduzido).toMatch(/\.ondas i \{[^}]*transition: none/);
  });
});
