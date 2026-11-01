// Spider: a teia lida da API, o desenho por estado, a estação e os fios da galáxia e os quatro sons.
import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { haQuanto, mapearTeia } from '../../components/spider/spider-api';
import { SpiderLogo } from '../../components/spider/SpiderLogo';
import { EstacaoDoSpider, FiosDaTeia } from '../../components/spider/EstacaoDoSpider';
import { compor } from '../../lib/sons';

describe('Spider: a teia', () => {
  const bruto = {
    estado: 'alerta',
    sol: 'a0',
    gerado_em: '2026-10-30T20:00:00Z',
    nos: [
      { id: 'a0', slug: 'vega', nome: 'Vega', camada: 'sol', saude: 'ok' },
      { id: 'a1', slug: 'grok-machine', nome: 'Grok Machine', camada: 'diretor', saude: 'preso' },
      { id: 'a2', slug: 'chatgpt-img', nome: 'ChatGPT imagem', camada: 'worker', saude: 'offline' },
    ],
    fios: [
      { de: 'a0', para: 'a1', tipo: 'comando', n: 8 },
      { de: 'a1', para: 'a2', tipo: 'cria', n: 1 },
      { de: '', para: 'a2', tipo: 'cria', n: 1 },
    ],
  };

  it('mapeia nós, fios e conta os presos; descarta fio sem ponta', () => {
    const t = mapearTeia(bruto);
    expect(t.estado).toBe('alerta');
    expect(t.nos).toHaveLength(3);
    expect(t.presos).toBe(1);
    expect(t.fios).toHaveLength(2);
    expect(t.nos[2]!.saude).toBe('offline');
  });

  it('lê a ronda da VPS e o ciclo da API; sem ronda, null', () => {
    const t = mapearTeia({ ...bruto, ronda: { em: '2026-10-30T20:00:00Z', resumo: { alerta: 1, aviso: 4 } }, ciclo: { em: '2026-10-30T19:50:00Z' } });
    expect(t.ronda).toMatchObject({ em: '2026-10-30T20:00:00Z', alerta: 1, aviso: 4, sondas: [], maquina: null });
    expect(t.cicloEm).toBe('2026-10-30T19:50:00Z');
    expect(mapearTeia(bruto).ronda).toBeNull();
    expect(haQuanto('2026-10-30T19:57:00Z', Date.parse('2026-10-30T20:00:00Z'))).toBe('há 3 min');
    expect(haQuanto(null)).toBe('nunca');
  });

  it('resposta vazia vira teia tecendo sem nada', () => {
    const t = mapearTeia(null);
    expect(t).toMatchObject({ estado: 'tecendo', presos: 0, nos: [], fios: [] });
  });
});

describe('Spider: desenho', () => {
  it('o logo marca o estado e tem as oito pernas (quatro mais o espelho)', () => {
    for (const estado of ['tecendo', 'consertando', 'alerta', 'dormindo'] as const) {
      const html = renderToStaticMarkup(<SpiderLogo estado={estado} />);
      expect(html).toContain(`data-estado="${estado}"`);
      expect((html.match(/perna/g) ?? []).length).toBeGreaterThanOrEqual(4);
      expect(html).toContain('<use');
    }
  });

  it('a estação abre a teia (botão com nome) e os fios acendem o corpo preso', () => {
    const html = renderToStaticMarkup(
      <svg>
        <EstacaoDoSpider x={10} y={20} tamanho={58} nome="Spider" narrativa="Especialista · Teia" estado="tecendo" apagado={false} aoAbrir={() => undefined} aoSobrevoar={() => undefined} aoSair={() => undefined} />
        <FiosDaTeia de={{ x: 10, y: 20 }} alvos={[{ id: 'a', x: 100, y: 100, preso: false }, { id: 'b', x: 200, y: 50, preso: true }]} estado="alerta" />
      </svg>,
    );
    expect(html).toContain('aria-label="Spider: Especialista · Teia. Abrir a teia"');
    expect(html).toContain('<title>');
    const comCartao = renderToStaticMarkup(
      <svg>
        <EstacaoDoSpider x={0} y={0} tamanho={58} nome="Spider" narrativa={null} estado="tecendo" apagado={false} aoAbrir={() => undefined} aoSobrevoar={() => undefined} aoSair={() => undefined} cartao={{ onMouseMove: () => undefined, onMouseLeave: () => undefined, onFocus: () => undefined, onBlur: () => undefined }} />
      </svg>,
    );
    expect(comCartao).not.toContain('<title>');
    expect((html.match(/d="M10 20 Q/g) ?? []).length).toBe(2);
    expect((html.match(/data-preso/g) ?? []).length).toBe(1);
  });
});

describe('Spider: sons', () => {
  it('cada som agenda notas no contexto de áudio', () => {
    for (const som of ['spiderTece', 'spiderConserta', 'spiderAlerta', 'spiderPairar'] as const) {
      let osciladores = 0;
      const no = () => ({ connect: (x: unknown) => x, gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, delayTime: { value: 0 }, frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, Q: { value: 0 }, type: '', buffer: null as unknown, start() {}, stop() {} });
      const ctx = {
        currentTime: 0,
        sampleRate: 8000,
        destination: no(),
        createOscillator: () => {
          osciladores++;
          return no();
        },
        createGain: no,
        createDelay: no,
        createBiquadFilter: no,
        createBufferSource: no,
        createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
      };
      compor(ctx as unknown as AudioContext, som);
      expect(osciladores, som).toBeGreaterThan(0);
    }
  });
});
