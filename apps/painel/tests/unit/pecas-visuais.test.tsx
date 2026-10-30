// Catálogo das peças visuais e PecaNoSvg: todo arquivo do catálogo existe em public/, todo loop é WebM e diz quem
// gerou, e a peça troca entre loop e imagem parada pela regra certa (sem loop, parada ou movimento reduzido).
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PECAS, peca, type IdDaPeca } from '../../components/pecas/catalogo';
import { PecaNoSvg } from '../../components/pecas/PecaVisual';

const PUBLICO = path.resolve(__dirname, '../../public');
const ids = Object.keys(PECAS) as IdDaPeca[];

function noSvg(el: React.ReactElement) {
  return render(<svg>{el}</svg>).container;
}

function movimentoReduzido(reduzido: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduzido && q.includes('reduce'),
    media: q,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

afterEach(() => vi.unstubAllGlobals());

describe('catálogo das peças', () => {
  it.each(ids)('%s: arquivos existem e o id bate com a chave', (id) => {
    const p = peca(id);
    expect(p.id).toBe(id);
    expect(fs.existsSync(path.join(PUBLICO, p.imagem))).toBe(true);
    expect(p.imagem.endsWith('.webp')).toBe(true);
    if (p.loop) {
      expect(p.loop.endsWith('.webm')).toBe(true);
      expect(fs.existsSync(path.join(PUBLICO, p.loop))).toBe(true);
      expect(p.loopPor).toBeDefined();
    }
  });

  it('as peças com a marca do Vega têm loop do Grok', () => {
    for (const id of ['estacao-de-batalha', 'estacao-vega', 'estacao', 'worker', 'nave'] as const) {
      expect(peca(id).loopPor).toBe('grok-imagine');
      expect(peca(id).marcas?.length).toBeGreaterThan(0);
    }
  });

  it('todo loop publicado em public/painel/galaxia está no catálogo (nada órfão)', () => {
    const noCatalogo = new Set(ids.map((id) => peca(id).loop).filter(Boolean));
    const naPasta = fs.readdirSync(path.join(PUBLICO, 'painel/galaxia')).filter((f) => f.endsWith('-loop.webm'));
    for (const f of naPasta) expect(noCatalogo.has(`/painel/galaxia/${f}`)).toBe(true);
  });
});

describe('PecaNoSvg', () => {
  it('com loop e movimento livre: vídeo WebM com a imagem de pôster', () => {
    movimentoReduzido(false);
    const c = noSvg(<PecaNoSvg id="estacao" x={0} y={0} largura={40} />);
    const video = c.querySelector('foreignObject video');
    expect(video).not.toBeNull();
    expect(video?.getAttribute('poster')).toBe(peca('estacao').imagem);
    expect(c.querySelector('source')?.getAttribute('src')).toBe(peca('estacao').loop);
  });

  it('parada: imagem, sem vídeo', () => {
    movimentoReduzido(false);
    const c = noSvg(<PecaNoSvg id="nave" x={0} y={0} largura={20} parada />);
    expect(c.querySelector('video')).toBeNull();
    // pequena na tela (20 unidades): a versão de 256 px
    expect(c.querySelector('image')?.getAttribute('href')).toBe('/painel/galaxia/mini/nave.webp');
  });

  it('peça sem loop: imagem', () => {
    movimentoReduzido(false);
    const semLoop = ids.find((id) => !peca(id).loop);
    if (!semLoop) return; // todas as peças já têm loop
    const c = noSvg(<PecaNoSvg id={semLoop} x={0} y={0} largura={80} />);
    expect(c.querySelector('video')).toBeNull();
    expect(c.querySelector('image')).not.toBeNull();
  });

  it('movimento reduzido: imagem mesmo com loop', () => {
    movimentoReduzido(true);
    const c = noSvg(<PecaNoSvg id="estacao-de-batalha" x={0} y={0} largura={100} />);
    expect(c.querySelector('video')).toBeNull();
    expect(c.querySelector('image')?.getAttribute('data-peca')).toBe('estacao-de-batalha');
  });
});

describe('nível de detalhe das peças', () => {
  it('longe usa a imagem pequena da galáxia; de perto, a cheia; fora da galáxia, sempre a cheia', async () => {
    const { imagemParaOTamanho } = await import('../../components/pecas/PecaVisual');
    expect(imagemParaOTamanho('/painel/galaxia/planeta-k2con.webp', 90)).toBe('/painel/galaxia/mini/planeta-k2con.webp');
    expect(imagemParaOTamanho('/painel/galaxia/planeta-k2con.webp', 400)).toBe('/painel/galaxia/planeta-k2con.webp');
    expect(imagemParaOTamanho('/painel/clientes/x.webp', 50)).toBe('/painel/clientes/x.webp');
  });

  it('toda imagem da galáxia tem a versão pequena', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const pasta = path.resolve(__dirname, '../../public/painel/galaxia');
    for (const f of fs.readdirSync(pasta).filter((n) => n.endsWith('.webp'))) expect(fs.existsSync(path.join(pasta, 'mini', f))).toBe(true);
  });
});
