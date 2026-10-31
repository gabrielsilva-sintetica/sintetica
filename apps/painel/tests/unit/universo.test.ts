import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { IMAGEM_CORPO_DO_PORTAL } from '../../features/universo/Universo';
import { montarPortais, montarPortaisDaCarta, portaisDoAmbiente, portalDoDado } from '../../lib/universo/portais';
import type { AmbienteHandle, CorpoNaTela } from '../../lib/universo/tipos';
import { aproximacaoDoAmbiente, cenaDaViagem, deveSair, devePassar, medir, progressoDaEntrada, RAIO_DE_ENTRADA } from '../../lib/universo/viagem';
import { urlDoEstado } from '../../lib/universo/url';
import { aproximar, enquadrar, paraTela, zoomEm } from '../../lib/universo/camera';
import { IMAGEM_ANEL_DE_CHEGADA, pintarCorpo } from '../../lib/viagem/dobra';
import * as cameraDoSpider from '../../features/spider/mapa/camera';

const galaxia = {
  projetos: [
    { slug: 'zombee', nome: 'Zombee', estacao: true },
    { slug: 'aurea', nome: 'Áurea' },
    { slug: 'so-na-galaxia', nome: 'Só na galáxia' },
  ],
  agentes: [
    { slug: 'spider', nome: 'Spider' },
    { slug: 'vega-chat', nome: 'VEGA Chat' },
    { slug: 'sem-no', nome: 'Sem nó no mapa' },
  ],
};
const mapa = { projetos: new Set(['zombee', 'aurea', 'so-no-mapa']), agentes: new Set(['spider', 'vega-chat']) };

describe('portais', () => {
  const portais = montarPortais(galaxia, mapa);

  it('só nasce portal onde o mesmo dado existe nos dois ambientes', () => {
    expect(portais.map((p) => p.id)).toEqual(['projeto:zombee', 'projeto:aurea', 'agente:spider', 'agente:vega-chat']);
  });

  it('cada portal cita o dado e liga a galáxia (fora) ao mapa (dentro) com a mesma chave', () => {
    const z = portalDoDado(portais, 'projeto:zombee')!;
    expect(z.dado).toEqual({ tipo: 'projeto', slug: 'zombee', nome: 'Zombee' });
    expect(z.a).toEqual({ ambiente: 'galaxia', chave: 'projeto:zombee' });
    expect(z.b).toEqual({ ambiente: 'spider', chave: 'projeto:zombee' });
    expect(z.porque).toContain('a estação');
    expect(portalDoDado(portais, 'projeto:aurea')!.porque).toContain('o planeta');
    expect(portalDoDado(portais, 'agente:spider')!.porque).toContain('fim da teia');
  });

  it('lista os portais de cada ambiente com o lado de cá e o de lá', () => {
    const daGalaxia = portaisDoAmbiente(portais, 'galaxia');
    expect(daGalaxia).toHaveLength(4);
    expect(daGalaxia[0]!.de.ambiente).toBe('galaxia');
    expect(daGalaxia[0]!.para.ambiente).toBe('spider');
    expect(portaisDoAmbiente(portais, 'spider')[0]!.para.ambiente).toBe('galaxia');
  });

  it('sem dados do mapa, não há portal nenhum', () => {
    expect(montarPortais(galaxia, { projetos: new Set(), agentes: new Set() })).toEqual([]);
  });
});

describe('viagem: o zoom decide', () => {
  const W = 1000;
  const H = 600;
  const corpo = (raio: number, x = W / 2, y = H / 2): CorpoNaTela => ({ x, y, raio });

  it('mede o corpo pelo menor lado do palco', () => {
    const m = medir(corpo(300), W, H);
    expect(m.raio).toBeCloseTo(0.5);
    expect(m.centro).toBeCloseTo(0);
  });

  it('o progresso sobe com o raio e some quando o corpo está longe do centro', () => {
    expect(progressoDaEntrada({ raio: 0.05, centro: 0 })).toBe(0);
    expect(progressoDaEntrada({ raio: 0.24, centro: 0 })).toBeCloseTo(0.5, 1);
    expect(progressoDaEntrada({ raio: RAIO_DE_ENTRADA, centro: 0 })).toBe(1);
    expect(progressoDaEntrada({ raio: RAIO_DE_ENTRADA, centro: 0.9 })).toBe(0);
  });

  it('atravessa só com o corpo grande e perto do centro', () => {
    expect(devePassar({ raio: 0.4, centro: 0.1 })).toBe(true);
    expect(devePassar({ raio: 0.4, centro: 0.6 })).toBe(false);
    expect(devePassar({ raio: 0.2, centro: 0 })).toBe(false);
  });

  function falso(corpos: Record<string, CorpoNaTela>, zoom = 1, tudo = 1, min = 0.025): AmbienteHandle {
    return {
      camera: () => ({ x: 0, y: 0, zoom }),
      aplicarCamera: () => {},
      tamanho: () => ({ w: W, h: H }),
      corpo: (c) => corpos[c] ?? null,
      cameraDoCorpo: () => null,
      cameraDeTudo: () => ({ x: 0, y: 0, zoom: tudo }),
      limites: () => ({ min, max: 14 }),
    };
  }
  const portais = montarPortais(galaxia, mapa);

  it('escolhe o portal que mais encheu a tela e avisa quando ele atravessa', () => {
    const h = falso({ 'projeto:zombee': corpo(120), 'projeto:aurea': corpo(190), 'agente:spider': corpo(30) });
    const a = aproximacaoDoAmbiente(portais, 'galaxia', h)!;
    expect(a.portal.id).toBe('projeto:aurea');
    expect(a.passa).toBe(false);
    expect(a.progresso).toBeGreaterThan(0.2);
    const b = aproximacaoDoAmbiente(portais, 'galaxia', falso({ 'projeto:zombee': corpo(260) }))!;
    expect(b.passa).toBe(true);
    expect(b.progresso).toBe(1);
  });

  it('nenhum portal perto: nada acontece; corpo que o ambiente não tem é ignorado', () => {
    expect(aproximacaoDoAmbiente(portais, 'galaxia', falso({ 'projeto:zombee': corpo(20) }))).toBeNull();
    expect(aproximacaoDoAmbiente(portais, 'galaxia', falso({}))).toBeNull();
  });

  it('o ambiente de dentro nunca "entra" na galáxia: só os portais que saem dele para dentro contam', () => {
    expect(aproximacaoDoAmbiente(portais, 'spider', falso({ 'projeto:zombee': corpo(300) }))).toBeNull();
  });

  it('a saída vem do zoom abaixo do quadro de tudo (e nunca abaixo do mínimo do ambiente)', () => {
    expect(deveSair(falso({}, 0.07, 0.07))).toBe(false);
    expect(deveSair(falso({}, 0.05, 0.07))).toBe(true);
    expect(deveSair(falso({}, 0.028, 0.03, 0.025))).toBe(true);
    expect(deveSair(falso({}, 1, 0.07))).toBe(false);
  });

  it('a cena: entrar cresce quem sai e nasce o destino pequeno; sair encolhe quem sai', () => {
    const ini = cenaDaViagem(0, 'entrar');
    const fim = cenaDaViagem(1, 'entrar');
    expect(ini.saindo).toEqual({ escala: 1, opacidade: 1 });
    expect(ini.chegando.opacidade).toBe(0);
    expect(ini.chegando.escala).toBeLessThan(0.5);
    expect(fim.saindo.opacidade).toBe(0);
    expect(fim.saindo.escala).toBeGreaterThan(2);
    expect(fim.chegando).toEqual({ escala: 1, opacidade: 1 });
    const sai = cenaDaViagem(1, 'sair');
    expect(sai.saindo.escala).toBeLessThan(0.5);
    expect(cenaDaViagem(0, 'sair').chegando.escala).toBeGreaterThan(2);
    expect(cenaDaViagem(1, 'saltar').chegando).toEqual({ escala: 1, opacidade: 1 });
  });
});

describe('a câmera compartilhada', () => {
  it('o caminho antigo do mapa continua exportando a mesma câmera', () => {
    expect(cameraDoSpider.zoomEm).toBe(zoomEm);
    expect(cameraDoSpider.aproximar).toBe(aproximar);
    expect(cameraDoSpider.enquadrar).toBe(enquadrar);
  });

  it('o zoom mantém o ponto sob o ponteiro', () => {
    const c0 = { x: 10, y: 20, zoom: 1 };
    const p = { x: 300, y: 200 };
    const antes = paraTela(c0, { x: 110, y: 70 }, 800, 600);
    const c1 = zoomEm(c0, 2, antes, 800, 600);
    const depois = paraTela(c1, { x: 110, y: 70 }, 800, 600);
    expect(depois.x).toBeCloseTo(antes.x);
    expect(depois.y).toBeCloseTo(antes.y);
    expect(p).toBeTruthy();
  });
});

describe('portais da carta comercial (empresa)', () => {
  const empresas = [
    { slug: 'cliente-a', nome: 'Cliente A', projeto: 'aurea' },
    { slug: 'sem-planeta', nome: 'Sem planeta', projeto: 'nao-existe' },
    { slug: 'cliente-a', nome: 'Cliente A (repetido)', projeto: 'aurea' },
  ];

  it('só nasce portal onde a empresa tem planeta na galáxia, sem repetir', () => {
    const p = montarPortaisDaCarta(galaxia, empresas);
    expect(p.map((x) => x.id)).toEqual(['empresa:cliente-a']);
    expect(p[0].a).toEqual({ ambiente: 'galaxia', chave: 'projeto:aurea' });
    expect(p[0].b).toEqual({ ambiente: 'comercial', chave: 'empresa:cliente-a' });
    expect(p[0].porque).toContain('o planeta');
  });

  it('vêm antes dos portais de projeto e agente, que continuam como eram', () => {
    const todos = montarPortais(galaxia, mapa, empresas);
    expect(todos.map((x) => x.id)).toEqual(['empresa:cliente-a', 'projeto:zombee', 'projeto:aurea', 'agente:spider', 'agente:vega-chat']);
    expect(portalDoDado(todos, 'projeto:aurea')!.b.ambiente).toBe('spider');
    expect(portaisDoAmbiente(todos, 'comercial').map((e) => e.de.chave)).toEqual(['empresa:cliente-a']);
  });

  it('sem empresas, nada muda', () => {
    expect(montarPortais(galaxia, mapa).map((x) => x.id)).toEqual(['projeto:zombee', 'projeto:aurea', 'agente:spider', 'agente:vega-chat']);
  });
});

<<<<<<< HEAD
describe('a URL depois da viagem (urlDoEstado)', () => {
  const base = 'https://painel.test/universo?ambiente=galaxia';
  const portais = montarPortais(galaxia, mapa);

  it('entrar: grava o ambiente de chegada e o foco do portal, mantendo o resto da query', () => {
    const u = new URL(urlDoEstado(base + '&x=1', 'spider', 'projeto:aurea'));
    expect(u.searchParams.get('ambiente')).toBe('spider');
    expect(u.searchParams.get('foco')).toBe('projeto:aurea');
    expect(u.searchParams.get('x')).toBe('1');
  });
  it('sair: o foco continua sendo o portal, que é o mesmo dado do corpo na galáxia', () => {
    const u = new URL(urlDoEstado('https://painel.test/universo?ambiente=spider&foco=projeto:aurea', 'galaxia', 'projeto:aurea'));
    expect(u.searchParams.get('ambiente')).toBe('galaxia');
    expect(u.searchParams.get('foco')).toBe('projeto:aurea');
  });
  it('o foco da volta se resolve de novo no mesmo portal (ida e volta fecham o ciclo)', () => {
    const foco = new URL(urlDoEstado(base, 'galaxia', 'agente:spider')).searchParams.get('foco')!;
    expect(portalDoDado(portais, foco)?.a.ambiente).toBe('galaxia');
  });
  it('zoom puro, sem portal: o foco sai da URL', () => {
    const u = new URL(urlDoEstado('https://painel.test/universo?ambiente=spider&foco=projeto:aurea', 'galaxia', null));
    expect(u.searchParams.get('foco')).toBeNull();
    expect(u.searchParams.get('ambiente')).toBe('galaxia');
=======
describe('anel de chegada no pouso (pintarCorpo)', () => {
  it('aponta para chegada-anel.webp com canal alfa real (VP8X + ALPH)', () => {
    expect(IMAGEM_ANEL_DE_CHEGADA).toBe('/painel/universo/chegada-anel.webp');
    const arquivo = path.resolve(__dirname, '../../public', IMAGEM_ANEL_DE_CHEGADA.slice(1));
    expect(fs.existsSync(arquivo)).toBe(true);
    const bytes = fs.readFileSync(arquivo);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bytes.subarray(8, 16).toString('ascii')).toBe('WEBPVP8X');
    expect((bytes[20]! & 0x10) !== 0).toBe(true);
  });

  it('desenha chegada-anel.webp fechando-se sobre o corpo somente quando alfa cai (< 1)', () => {
    const drawImage = vi.fn();
    const grad = { addColorStop: vi.fn() };
    const ctx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      createLinearGradient: () => grad,
      createRadialGradient: () => grad,
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      drawImage,
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 1,
      lineCap: 'butt',
    };
    const canvas = {
      width: 800,
      height: 600,
      clientWidth: 800,
      clientHeight: 600,
      getContext: () => ctx,
    } as unknown as HTMLCanvasElement;
    const anel = { complete: true, naturalWidth: 1024 } as unknown as HTMLImageElement;

    // Durante partida/cruzeiro (alfa = 1), o anel de chegada não é desenhado.
    pintarCorpo(canvas, { x: 400, y: 300, r: 40, cor: [90, 230, 255], alfa: 1, anel });
    expect(drawImage).not.toHaveBeenCalled();

    // No instante do pouso (alfa cai de 0.8 para 0.2), o anel é desenhado e seu diâmetro fecha sobre o corpo.
    pintarCorpo(canvas, { x: 400, y: 300, r: 40, cor: [90, 230, 255], alfa: 0.8, anel });
    expect(drawImage).toHaveBeenCalledTimes(1);
    const [, , , ladoInicio] = drawImage.mock.calls[0]!;

    pintarCorpo(canvas, { x: 400, y: 300, r: 40, cor: [90, 230, 255], alfa: 0.2, anel });
    expect(drawImage).toHaveBeenCalledTimes(2);
    const [, , , ladoFim] = drawImage.mock.calls[1]!;

    expect(ladoInicio).toBeGreaterThan(ladoFim);
    expect(ladoFim).toBeGreaterThan(40 * 2);
>>>>>>> origin/vps/uni-anel-chegada
  });
});

describe('peça do corpo do portal', () => {
  it('aponta para corpo-portal.webp com canal alfa real (VP8X + ALPH) e está ligada em iniciarViagem', () => {
    expect(IMAGEM_CORPO_DO_PORTAL).toBe('/painel/universo/corpo-portal.webp');
    const arquivo = path.resolve(__dirname, '../../public', IMAGEM_CORPO_DO_PORTAL.slice(1));
    expect(fs.existsSync(arquivo)).toBe(true);
    const bytes = fs.readFileSync(arquivo);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bytes.subarray(8, 16).toString('ascii')).toBe('WEBPVP8X');
    expect((bytes[20]! & 0x10) !== 0).toBe(true); // bit de alfa do cabeçalho VP8X
    const fonte = fs.readFileSync(path.resolve(__dirname, '../../features/universo/Universo.tsx'), 'utf8');
    expect(fonte).toContain('imagem: IMAGEM_CORPO_DO_PORTAL');
  });
});

describe('zumbido da aproximação (lib/sons)', () => {
  it('desliga abaixo de 0,05 e cresce com o progresso', async () => {
    const { parametrosDoZumbido } = await import('../../lib/sons');
    expect(parametrosDoZumbido(0.04, 0.07).ganho).toBe(0);
    const a = parametrosDoZumbido(0.3, 0.07);
    const b = parametrosDoZumbido(0.9, 0.07);
    expect(a.ganho).toBeGreaterThan(0);
    expect(b.freq).toBeGreaterThan(a.freq);
    expect(b.ganho).toBeGreaterThan(a.ganho);
    expect(parametrosDoZumbido(5, 0.07).freq).toBe(parametrosDoZumbido(1, 0.07).freq);
  });
});
