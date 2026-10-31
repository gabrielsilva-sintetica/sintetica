// Polimento da galáxia (2026-10-30): céu em vetor, mais espaço entre os corpos, busca e a caixa do mundo.
import { describe, expect, it, vi } from 'vitest';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import { buscarNaGalaxia, corposDoSistema } from '../../features/agentes/frota/busca-galaxia';
import { ceuEmSvg, gerarCeu, gerador } from '../../features/agentes/frota/ceu';
import { caixaDoSistema, ESPACO, geometria, montarGalaxia } from '../../features/agentes/frota/galaxia';

const frota = () =>
  mapearFrota({
    items: [
      { slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', status: 'online' },
      { slug: 'grok-vega-retro', kind: 'grok_bot', name: 'VEGA Retro', role: 'vega_retro', status: 'online' },
      {
        slug: 'aurea-cc', kind: 'claude_code', name: 'Claude Code · balcão', role: 'hosted', camada: 'gerente', status: 'busy',
        parent: { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' }, project: { slug: 'aurea', name: 'Áurea' },
      },
    ],
    projects: [
      { slug: 'aurea', name: 'Áurea', kind: 'client' },
      { slug: 'fensor', name: 'Fensor', kind: 'client' },
      { slug: 'painel-a2a', name: 'Painel A2A', kind: 'internal' },
    ],
  });
const monta = () => montarGalaxia(frota(), 'paisagem', Date.parse('2026-10-30T20:10:00Z'))[0]!;

describe('céu em vetor', () => {
  it('é determinístico (mesma semente, mesmo céu) e não sorteia', () => {
    const sorteio = vi.spyOn(Math, 'random');
    expect(gerarCeu(7)).toEqual(gerarCeu(7));
    expect(gerarCeu(7)).not.toEqual(gerarCeu(8));
    expect(sorteio).not.toHaveBeenCalled();
    sorteio.mockRestore();
    const a = gerador(1);
    expect(a()).toBeGreaterThanOrEqual(0);
    expect(a()).toBeLessThan(1);
  });

  it('tem quatro camadas, da mais parada à que mais acompanha a câmera', () => {
    const c = gerarCeu();
    expect(c.map((x) => x.nome)).toEqual(['fundo', 'nebulosa', 'meio', 'perto']);
    expect(c.map((x) => x.fator)).toEqual([...c.map((x) => x.fator)].sort((a, b) => a - b));
    expect(c.flatMap((x) => x.estrelas).length).toBeGreaterThan(300);
    expect(c.flatMap((x) => x.filamentos).length).toBeGreaterThan(5);
    // as estrelas grandes levam os raios de luz
    expect(c.find((x) => x.nome === 'perto')!.estrelas.some((e) => e.raios)).toBe(true);
  });

  it('vira um SVG de verdade (estrelas, nebulosas com gradiente e filamentos em curva)', () => {
    const svg = ceuEmSvg(gerarCeu(), 1200, 800);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('<radialGradient');
    expect(svg).toContain('<path');
    expect(svg).toContain('<circle');
    expect(svg.endsWith('</svg>')).toBe(true);
  });
});

describe('mais espaço entre os núcleos', () => {
  it('o mundo cresce e os anéis acompanham', () => {
    const g = geometria('paisagem');
    expect(g.espaco).toBe(ESPACO.paisagem);
    expect(g.planetas.rx).toBeCloseTo(380 * ESPACO.paisagem);
    expect(g.aneis.central).toBeCloseTo(172 * ESPACO.paisagem);
    expect(geometria('retrato').espaco).toBe(ESPACO.retrato);
  });

  it('a sede e os especialistas ficam mais longe do sol que antes', () => {
    const s = monta();
    const d = (p: { x: number; y: number }) => Math.hypot(p.x - s.geo.cx, p.y - s.geo.cy);
    expect(d(s.sede!)).toBeGreaterThan(Math.hypot(1000 - 104 - 500, 720 - 96 - 360));
  });

  it('a caixa do mundo cobre todos os corpos e o sol', () => {
    const s = monta();
    const c = caixaDoSistema(s);
    for (const p of s.planetas) {
      expect(p.x).toBeGreaterThan(c.x0);
      expect(p.x).toBeLessThan(c.x1);
      expect(p.y).toBeGreaterThan(c.y0);
      expect(p.y).toBeLessThan(c.y1);
    }
    expect(s.geo.cx).toBeGreaterThan(c.x0);
    expect(s.geo.cx).toBeLessThan(c.x1);
  });
});

describe('busca na galáxia', () => {
  const corpos = corposDoSistema(monta());

  it('acha planeta, diretor, sede e agente, ignorando acento e caixa', () => {
    expect(buscarNaGalaxia(corpos, 'aurea')[0]?.titulo).toBe('Áurea');
    expect(buscarNaGalaxia(corpos, 'retro')[0]?.tipo).toBe('diretor');
    expect(buscarNaGalaxia(corpos, 'sede').some((a) => a.tipo === 'sede')).toBe(true);
    const agente = buscarNaGalaxia(corpos, 'balcao').find((a) => a.tipo === 'agente');
    expect(agente?.foco).toBe('aurea');
    expect(agente?.slug).toBe('aurea-cc');
  });

  it('o agente aponta para o corpo que ele orbita (a câmera não persegue uma órbita)', () => {
    const planeta = corpos.find((c) => c.id === 'projeto:aurea')!;
    const agente = corpos.find((c) => c.id === 'agente:aurea-cc')!;
    expect([agente.x, agente.y]).toEqual([planeta.x, planeta.y]);
  });

  it('texto curto demais ou sem resultado não acha nada', () => {
    expect(buscarNaGalaxia(corpos, 'a')).toEqual([]);
    expect(buscarNaGalaxia(corpos, 'zzzzzz')).toEqual([]);
  });

  it('todo achado tem um lugar no mundo', () => {
    for (const c of corpos) {
      expect(Number.isFinite(c.x)).toBe(true);
      expect(Number.isFinite(c.y)).toBe(true);
      expect(c.raio).toBeGreaterThan(0);
    }
  });
});

describe('cinturão de asteroides', () => {
  it('as pedras ficam fixas (nada sorteado), no anel de fora e longe de qualquer corpo', async () => {
    const { pedrasDoCinturao } = await import('../../features/agentes/frota/CinturaoDeAsteroides');
    const s = monta();
    const evitar = [{ x: s.geo.cx, y: s.geo.cy, raio: 130 }, ...s.planetas.map((p) => ({ x: p.x, y: p.y, raio: 120 }))];
    const a = pedrasDoCinturao(s.geo, evitar);
    expect(pedrasDoCinturao(s.geo, evitar)).toEqual(a);
    expect(a.length).toBeGreaterThan(20);
    for (const p of a) {
      expect(p.peca).toBeGreaterThanOrEqual(1);
      expect(p.peca).toBeLessThanOrEqual(9);
      for (const e of evitar) expect(Math.hypot(e.x - p.x, e.y - p.y)).toBeGreaterThanOrEqual(e.raio);
    }
  });
});

describe('superfície do planeta', () => {
  it('só aparece quando o planeta enche a tela, sem salto', async () => {
    const { opacidadeDaSuperficie, SUPERFICIE_DE, SUPERFICIE_ATE } = await import('../../features/agentes/frota/SuperficieDoPlaneta');
    expect(opacidadeDaSuperficie(120)).toBe(0);
    expect(opacidadeDaSuperficie(SUPERFICIE_DE)).toBe(0);
    expect(opacidadeDaSuperficie((SUPERFICIE_DE + SUPERFICIE_ATE) / 2)).toBeCloseTo(0.5);
    expect(opacidadeDaSuperficie(SUPERFICIE_ATE)).toBe(1);
    expect(opacidadeDaSuperficie(5000)).toBe(1);
  });

  it('a luz vem do lado do sol: o centro do gradiente segue o ângulo planeta→sol', async () => {
    const { centroDaLuz, anguloParaOSol, AFASTAMENTO_DA_LUZ } = await import('../../features/agentes/frota/SuperficieDoPlaneta');
    const sol = { x: 500, y: 360 };
    expect(anguloParaOSol({ x: 0, y: 360 }, sol)).toBeCloseTo(0); // sol à direita
    expect(anguloParaOSol({ x: 500, y: 0 }, sol)).toBeCloseTo(90); // sol embaixo (y do SVG cresce para baixo)
    const direita = centroDaLuz({ x: 0, y: 360 }, sol);
    expect(direita.cx).toBeCloseTo(50 + AFASTAMENTO_DA_LUZ);
    expect(direita.cy).toBeCloseTo(50);
    const acima = centroDaLuz({ x: 500, y: 700 }, sol); // planeta embaixo: o sol está acima
    expect(acima.cx).toBeCloseTo(50);
    expect(acima.cy).toBeCloseTo(50 - AFASTAMENTO_DA_LUZ);
    // a distância do centro da luz ao centro do planeta é sempre a mesma, em qualquer direção
    for (const q of [{ x: 10, y: 10 }, { x: 900, y: 100 }, { x: 300, y: 650 }]) {
      const c = centroDaLuz(q, sol);
      expect(Math.hypot(c.cx - 50, c.cy - 50)).toBeCloseTo(AFASTAMENTO_DA_LUZ);
    }
    // sem sol (ou planeta em cima dele) cai no canto antigo
    expect(centroDaLuz({ x: 1, y: 1 })).toEqual({ cx: 36, cy: 34 });
    expect(centroDaLuz(sol, sol)).toEqual({ cx: 36, cy: 34 });
  });

  it('a textura do planeta é estável pelo projeto e existe em disco', async () => {
    const { texturaDoPlaneta, TEXTURAS_DE_SUPERFICIE, SUPERFICIES_DE_PROJETO } = await import('../../features/agentes/frota/SuperficieDoPlaneta');
    const { existsSync } = await import('node:fs');
    expect(texturaDoPlaneta('k2con')).toBe('k2con');
    const nomes = [...Array.from({ length: TEXTURAS_DE_SUPERFICIE }, (_, i) => String(i + 1)), ...SUPERFICIES_DE_PROJETO];
    for (const n of nomes) {
      expect(existsSync(`public/painel/galaxia/superficie-${n}.webp`), `superficie-${n}.webp`).toBe(true);
      expect(existsSync(`public/painel/galaxia/mini/superficie-${n}.webp`), `mini/superficie-${n}.webp`).toBe(true);
    }
    for (const c of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      const t = Number(texturaDoPlaneta(c));
      expect(t).toBeGreaterThanOrEqual(1);
      expect(t).toBeLessThanOrEqual(TEXTURAS_DE_SUPERFICIE);
    }
    for (const n of nomes) expect(existsSync(`public/painel/galaxia/hd/superficie-${n}.webp`), `hd/superficie-${n}.webp`).toBe(true);
    for (const k of SUPERFICIES_DE_PROJETO) expect(existsSync(`public/painel/galaxia/perto/superficie-${k}.webp`), `perto/superficie-${k}.webp`).toBe(true);
  });

  it('agentes pousam pela ordem das órbitas: gerente no centro, worker para a borda, tudo dentro do planeta', async () => {
    const { pousosNaSuperficie } = await import('../../features/agentes/frota/SuperficieDoPlaneta');
    const ags = [
      { slug: 'w1', nome: 'Worker A', tipo: 'worker' },
      { slug: 'g1', nome: 'Gerente B', tipo: 'cruzador' },
      { slug: 'g0', nome: 'Gerente A', tipo: 'cruzador' },
      { slug: 'f1', nome: 'Colab', tipo: 'fabrica' },
    ];
    const m = pousosNaSuperficie(ags, 50);
    expect(pousosNaSuperficie([...ags].reverse(), 50)).toEqual(m);
    const d = (s: string) => Math.hypot(m.get(s)!.x, m.get(s)!.y);
    expect(d('g0')).toBeLessThan(d('g1'));
    expect(d('g1')).toBeLessThan(d('w1'));
    expect(m.get('g0')!.y).toBeLessThan(0);
    for (const q of m.values()) expect(Math.hypot(q.x, q.y)).toBeLessThanOrEqual(50 * 0.8);
    expect(m.get('g0')!.tamanho).toBeGreaterThan(m.get('w1')!.tamanho);
  });

  it('nuvens: entram com a superfície inteira e somem antes do close-up', async () => {
    const { opacidadeDasNuvensVideo: opacidadeDasNuvens, NUVENS_VIDEO: NUVENS, SUPERFICIE_ATE } = await import('../../features/agentes/frota/SuperficieDoPlaneta');
    const { existsSync } = await import('node:fs');
    expect(opacidadeDasNuvens(SUPERFICIE_ATE)).toBe(0);
    expect(opacidadeDasNuvens(1200)).toBeCloseTo(NUVENS.forca);
    expect(opacidadeDasNuvens(NUVENS.sai[1])).toBe(0);
    expect(existsSync('public/painel/galaxia/perto/nuvens.webm')).toBe(true);
  });

  it('zoom máximo: a versão hd entra de perto e as camadas em ladrilho só cobrem o círculo', async () => {
    const m = await import('../../features/agentes/frota/SuperficieDoPlaneta');
    expect(m.arquivoDaSuperficie('k2con', m.SUPERFICIE_HD - 1)).toBe('/painel/galaxia/superficie-k2con.webp');
    expect(m.arquivoDaSuperficie('k2con', m.SUPERFICIE_HD)).toBe('/painel/galaxia/hd/superficie-k2con.webp');
    const [relevo, perto] = m.CAMADAS_DE_DETALHE;
    expect(m.opacidadeDoDetalhe(relevo.de, relevo)).toBe(0);
    expect(m.opacidadeDoDetalhe(relevo.ate * 2, relevo)).toBeCloseTo(relevo.forca);
    expect(m.ladrilhoDaCamada('via-permuta', perto)).toBe('/painel/galaxia/perto/superficie-via-permuta.webp');
    expect(m.ladrilhoDaCamada('outro-projeto', perto)).toMatch(/^\/painel\/galaxia\/hd\/superficie-\d\.webp$/);
    const lado = 100 * m.FOLGA_DA_TEXTURA;
    const lista = m.ladrilhosNoCirculo(lado, perto.ladrilhos, 50);
    expect(lista.length).toBeLessThan(perto.ladrilhos ** 2);
    expect(lista.length).toBeGreaterThan((Math.PI * 50 * 50) / (lado / perto.ladrilhos) ** 2);
  });

  it('nuvens sobre a superfície: loop WebM + mini existem, paralaxe 0,6 da textura, opacidade 20% e adelgaça no close-up', async () => {
    const m = await import('../../features/agentes/frota/SuperficieDoPlaneta');
    const { PECAS } = await import('../../components/pecas/catalogo');
    const { existsSync } = await import('node:fs');
    expect(m.PARALAXE_DAS_NUVENS).toBe(0.6);
    expect(m.OPACIDADE_DAS_NUVENS).toBe(0.2);
    expect(m.PERIODO_DAS_NUVENS_S).toBeCloseTo(m.PERIODO_DA_SUPERFICIE_S / m.PARALAXE_DAS_NUVENS);
    expect(m.opacidadeDasNuvens(m.SUPERFICIE_DE)).toBe(0);
    expect(m.opacidadeDasNuvens((m.SUPERFICIE_DE + m.SUPERFICIE_ATE) / 2)).toBeCloseTo(0.1);
    expect(m.opacidadeDasNuvens(m.SUPERFICIE_ATE)).toBeCloseTo(0.2);
    expect(m.opacidadeDasNuvens(m.CAMADAS_DE_DETALHE[0].ate)).toBeCloseTo(0.2);
    expect(m.opacidadeDasNuvens(m.CAMADAS_DE_DETALHE[1].de)).toBeLessThan(0.1);
    expect(m.anguloDasNuvens('k2con')).toBe(m.anguloDasNuvens('k2con'));
    expect(PECAS['nuvens-superficie'].loop).toBe('/painel/galaxia/nuvens-superficie-loop.webm');
    expect(existsSync('public/painel/galaxia/nuvens-superficie-loop.webm')).toBe(true);
    expect(existsSync('public/painel/galaxia/nuvens-superficie.webp')).toBe(true);
    expect(existsSync('public/painel/galaxia/mini/nuvens-superficie.webp')).toBe(true);
  });
});
