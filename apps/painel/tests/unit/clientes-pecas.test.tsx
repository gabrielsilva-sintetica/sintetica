// Peças da seção Clientes (branch C2d + C2h ações/radar): marca do cliente (selo pelo slug e iniciais), ícones da esteira,
// ícones-ilustração das seis ações do Vega e das quatro faixas do Radar do CRM, e estado vazio.
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ACOES_DO_VEGA } from '../../features/clientes/api';
import {
  ARQUIVO_DA_ACAO,
  ARQUIVO_DA_FAIXA,
  IconeDaAcao,
  IconeDaEtapa,
  IconeDaFaixaDoRadar,
  IconeDaTemperatura,
} from '../../features/clientes/pecas/Icones';
import { MarcaDoCliente, TOTAL_DE_SELOS, iniciais, seloDoCliente } from '../../features/clientes/pecas/MarcaDoCliente';
import { VazioDaSecao } from '../../features/clientes/pecas/VazioDaSecao';
import { SeloEtapa, SeloTemperatura } from '../../features/clientes/Selos';

describe('marca do cliente', () => {
  it('escolhe sempre o mesmo selo para o mesmo slug, dentro da faixa', () => {
    for (const slug of ['iocus', 'k2con', 'aurea-custodia', 'fensor', 'via-permuta', 'faenol', 'azzas']) {
      const n = seloDoCliente(slug);
      expect(n).toBe(seloDoCliente(slug));
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(TOTAL_DE_SELOS);
    }
  });

  it('espalha os selos entre clientes diferentes', () => {
    const slugs = ['iocus', 'k2con', 'aurea-custodia', 'fensor', 'via-permuta', 'faenol', 'azzas', 'grupo-colabor', 'mercure-hotel', 'piemonte-hotel', 'all-hands', 'doiz'];
    expect(new Set(slugs.map(seloDoCliente)).size).toBeGreaterThanOrEqual(6);
  });

  it('tira duas iniciais, pula palavras fracas e respeita acento', () => {
    expect(iniciais('IOCUS Park Indoor')).toBe('IP');
    expect(iniciais('Áurea Custódia')).toBe('ÁC');
    expect(iniciais('Grupo de Moda Azzas')).toBe('GM');
    expect(iniciais('K2CON')).toBe('K2');
    expect(iniciais('  ')).toBe('?');
  });

  it('mostra as iniciais sobre o selo do slug, em AVIF e WebP', () => {
    const { container } = render(<MarcaDoCliente slug="iocus" nome="IOCUS Park Indoor" tamanho={48} />);
    const n = String(seloDoCliente('iocus')).padStart(2, '0');
    expect(container.textContent).toBe('IP');
    expect(container.querySelector('img')?.getAttribute('src')).toBe(`/painel/clientes/marcas/selo-${n}-160.webp`);
    expect(container.querySelector('source')?.getAttribute('type')).toBe('image/avif');
  });
});

describe('ícones da esteira', () => {
  it('cada etapa e temperatura aponta para o seu SVG', () => {
    const { container } = render(
      <>
        <IconeDaEtapa etapa="follow_up" />
        <IconeDaTemperatura t="cold" />
      </>,
    );
    const [etapa, temperatura] = Array.from(container.querySelectorAll('span'));
    expect(etapa.getAttribute('style')).toContain('/painel/clientes/icones/etapa-follow-up.svg');
    expect(temperatura.getAttribute('style')).toContain('/painel/clientes/icones/temperatura-frio.svg');
    expect(etapa.getAttribute('aria-hidden')).toBe('true');
  });

  it('os selos de etapa e temperatura usam os ícones novos e mantêm o nome', () => {
    const { container } = render(
      <>
        <SeloEtapa e="proposal" />
        <SeloTemperatura t="hot" />
      </>,
    );
    expect(screen.getByText(/Em proposta/)).toBeTruthy();
    expect(screen.getByText(/Quente/)).toBeTruthy();
    expect(container.innerHTML).toContain('etapa-em-proposta.svg');
    expect(container.innerHTML).toContain('temperatura-quente.svg');
  });

  it('as seis ações do Vega e as quatro faixas do Radar apontam para as artes WebP 512 px com alfa em /clientes/acoes/', () => {
    const pasta = path.resolve(__dirname, '../../public/clientes/acoes');
    for (const a of ACOES_DO_VEGA) {
      const { container } = render(<IconeDaAcao acao={a.id} />);
      const img = container.querySelector('img');
      expect(img?.getAttribute('src')).toBe(`/clientes/acoes/${ARQUIVO_DA_ACAO[a.id]}.webp`);
      expect(img?.getAttribute('aria-hidden')).toBe('true');
      const arquivo = path.join(pasta, `${ARQUIVO_DA_ACAO[a.id]}.webp`);
      expect(fs.existsSync(arquivo)).toBe(true);
      expect(fs.statSync(arquivo).size).toBeGreaterThan(10_000);
    }
    for (const faixa of ['vencidos', 'parados', 'tarefas', 'sem_decisor'] as const) {
      const { container } = render(<IconeDaFaixaDoRadar faixa={faixa} />);
      const img = container.querySelector('img');
      expect(img?.getAttribute('src')).toBe(`/clientes/acoes/${ARQUIVO_DA_FAIXA[faixa]}.webp`);
      expect(img?.getAttribute('aria-hidden')).toBe('true');
      const arquivo = path.join(pasta, `${ARQUIVO_DA_FAIXA[faixa]}.webp`);
      expect(fs.existsSync(arquivo)).toBe(true);
      expect(fs.statSync(arquivo).size).toBeGreaterThan(10_000);
    }
  });
});

describe('estado vazio da seção', () => {
  it('desenha a arte, o título, o texto e a ação', () => {
    render(<VazioDaSecao arte="empty-research" titulo="Sem pesquisa ainda" texto="O Vega pesquisa com fonte." acao={<button type="button">Pesquisar</button>} />);
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.getByText('Sem pesquisa ainda')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pesquisar' })).toBeTruthy();
    const arte = document.querySelector('img');
    expect(arte?.getAttribute('src')).toBe('/painel/clientes/vazios/empty-research-240.webp');
    expect(arte?.getAttribute('srcset')).toContain('empty-research-480.webp 480w');
    expect(document.querySelector('source')?.getAttribute('type')).toBe('image/avif');
  });

  it('a arte das tarefas é a do A6', () => {
    render(<VazioDaSecao arte="empty-tasks" titulo="Nenhuma tarefa" compacto />);
    expect(document.querySelector('img')?.getAttribute('src')).toBe('/painel/illustrations/empty-tasks.svg');
  });
});
