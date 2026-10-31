// Central de Comando: o mapeamento do resumo (nulos e formatos inesperados), a situação das tarefas recorrentes, os sinais de
// atenção e a tela da hierarquia e de "rodando sozinho" com dados reais de exemplo (nada de demonstração do painel).
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ha, mapearCentral, minutos, situacaoDoPulso, type CentralPulso } from '../../features/comando/central';
import { sinaisDeAtencao } from '../../features/comando/PainelDeEficiencia';
import { Hierarquia } from '../../features/comando/Hierarquia';
import { RodandoSozinho } from '../../features/comando/RodandoSozinho';
import { MapaDaOperacao } from '../../features/comando/MapaDaOperacao';
import { montarMapa } from '../../features/comando/mapa';
import type { AgenteDaFrota, Frota } from '../../features/agentes/frota/frota-api';

const AGORA = Date.parse('2026-10-30T15:00:00Z');
const minAtras = (m: number) => new Date(AGORA - m * 60000).toISOString();

const BRUTO = {
  gerado_em: minAtras(0),
  janela_dias: 7,
  camadas: [
    { camada: 'diretor', total: 2, online: 2, trabalhando: 1, offline: 0, erro: 0, ultimo_sinal: minAtras(2) },
    { camada: 'estranha', total: 9 },
  ],
  diretores: [{ slug: 'grok-machine', nome: 'Grok Machine', status: 'busy', pedidos: 4, concluidos: 3, falhos: 1, pendentes: 0, p50_min: 22.5, p90_min: 40, entrega_p50_min: 1.5 }],
  fila: { na_fila: 2, aguardando_aval: 1, mais_antigo_min: 45, por_estado: { done: 3, failed: 1 } },
  vega: {
    hoje: { custo_usd: 3.2, chamadas: 5, tokens_entrada: 1000, tokens_cache: 800, cache_pct: 80, frias: 1 },
    dias: [{ dia: '2026-10-29', custo_usd: 7.3, chamadas: 20, cache_pct: 82.2, frias: 2, custo_frias_usd: 4 }],
    modelos: [{ modelo: 'claude-opus-5-5', chamadas: 12, custo_usd: 9 }],
  },
  rotinas: [{ slug: 'clientes-diario', titulo: 'Clientes diário', cadencia: 'daily', ativa: true, proxima: minAtras(-60), ultima: minAtras(600), estado: 'error', erro: 'falhou', custo_ultima_usd: 2.5 }],
  contas: [{ provedor: 'claude', rotulo: 'claude-max-1', plano: 'Max', estado: 'limit_reached', volta_em: minAtras(-120) }],
  pulsos: [
    { slug: 'central-amostra', titulo: 'Amostra da Central de Comando', descricao: 'Mede e grava a série.', executor: 'grok_machine', intervalo_min: 5, ultima_em: minAtras(3), ok: true, resumo: 'Fila 2', execucoes: 40 },
    { slug: 'central-nota-do-dia', titulo: 'Nota do dia da Central', descricao: 'O Grok escreve.', executor: 'grok_machine', intervalo_min: 240, ultima_em: minAtras(30), ok: true, resumo: 'Dia calmo; fila em dia.', execucoes: 3 },
  ],
  series: { fila_pendente: [{ em: minAtras(120), valor: 1 }, { em: minAtras(60), valor: 3 }] },
  saude: { gerado_em: minAtras(0), resumo: { alerta: 0, aviso: 1, info: 1 }, achados: [{ check: 'agente_preso', gravidade: 'aviso', alvo: 'x', detalhe: 'Agente sem sinal há 16 h', conserto: 'codigo:marcar_offline' }, { check: 'custo_do_dia', gravidade: 'info', detalhe: 'hoje US$ 3' }] },
};

describe('mapearCentral', () => {
  it('mapeia o resumo e ignora camada desconhecida', () => {
    const c = mapearCentral(BRUTO);
    expect(c.camadas).toHaveLength(1);
    expect(c.camadas[0]).toMatchObject({ camada: 'diretor', total: 2, trabalhando: 1 });
    expect(c.diretores[0]).toMatchObject({ slug: 'grok-machine', p50Min: 22.5, concluidos: 3 });
    expect(c.fila).toMatchObject({ naFila: 2, aguardandoAval: 1, maisAntigoMin: 45 });
    expect(c.vega.hoje.cachePct).toBe(80);
    expect(c.series.fila_pendente).toEqual([1, 3]);
    expect(c.saude).toEqual({ achados: ['Agente sem sinal há 16 h'], informativos: 1 });
    expect(c.pulsos[0]!.executor).toBe('grok_machine');
  });

  it('resposta vazia ou torta vira resumo vazio, sem quebrar nem inventar', () => {
    for (const ruim of [null, undefined, 42, 'x', [], {}]) {
      const c = mapearCentral(ruim);
      expect(c.camadas).toEqual([]);
      expect(c.pulsos).toEqual([]);
      expect(c.fila.maisAntigoMin).toBeNull();
      expect(c.vega.hoje.custoUsd).toBe(0);
      expect(c.saude).toBeNull();
    }
  });
});

describe('formatação e situação', () => {
  it('minutos e há', () => {
    expect(minutos(null)).toBe('sem amostra');
    expect(minutos(0.4)).toBe('<1 min');
    expect(minutos(45)).toBe('45 min');
    expect(minutos(120)).toBe('2,0 h');
    expect(ha(minAtras(3), AGORA)).toBe('há 3 min');
    expect(ha(null, AGORA)).toBe('nunca');
    expect(ha(minAtras(3), null)).toBe('…');
  });

  it('situação da tarefa recorrente: em dia até duas vezes o intervalo', () => {
    const base: CentralPulso = { slug: 'x', titulo: 'x', descricao: '', executor: 'codigo', intervaloMin: 5, ultimaEm: minAtras(9), ok: true, erro: null, resumo: null, execucoes: 1 };
    expect(situacaoDoPulso(base, AGORA)).toBe('em_dia');
    expect(situacaoDoPulso({ ...base, ultimaEm: minAtras(11) }, AGORA)).toBe('atrasada');
    expect(situacaoDoPulso({ ...base, ok: false }, AGORA)).toBe('erro');
    expect(situacaoDoPulso({ ...base, ultimaEm: null }, AGORA)).toBe('nunca');
  });
});

function agente(p: Partial<AgenteDaFrota> & { slug: string }): AgenteDaFrota {
  return {
    nome: p.slug,
    tipo: 'grok_bot',
    papel: null,
    camada: 'diretor',
    onde: null,
    provedor: null,
    status: 'idle',
    vistoEm: minAtras(1),
    secao: null,
    ref: null,
    conta: null,
    descricao: null,
    pai: null,
    projeto: null,
    execucao: null,
    ultimaMensagem: null,
    filhos: 0,
    ...p,
  };
}

const FROTA: Frota = {
  projetos: [],
  agentes: [
    agente({ slug: 'painel-agente', nome: 'Vega', tipo: 'panel_agent', camada: 'sol', status: 'busy' }),
    agente({ slug: 'grok-machine', nome: 'Grok Machine', papel: 'machine', status: 'busy', vistoEm: minAtras(300) }),
    agente({ slug: 'claude-code-a', nome: 'Claude Code A', tipo: 'claude_code', camada: 'gerente' }),
    agente({ slug: 'deepseek-1', nome: 'DeepSeek', tipo: 'deepseek_web', camada: 'worker', status: 'offline' }),
  ],
};

describe('sinais de atenção', () => {
  it('com a varredura de saúde, ela é a fonte dos achados; contas em limite e tarefas atrasadas continuam daqui', () => {
    const c = mapearCentral(BRUTO);
    const ids = sinaisDeAtencao(c, FROTA, AGORA).map((s) => s.id);
    expect(ids).toContain('saude-0');
    expect(ids).toContain('conta-claude-max-1');
    expect(ids).not.toContain('busy-sem-sinal');
    expect(ids).not.toContain('fila-velha');
    expect(ids).not.toContain('pulso-central-amostra');
  });

  it('sem a varredura, lê dos mesmos dados da tela: sem sinal, fila velha, rotina com erro', () => {
    const c = mapearCentral({ ...BRUTO, saude: null });
    const ids = sinaisDeAtencao(c, FROTA, AGORA).map((s) => s.id);
    expect(ids).toContain('busy-sem-sinal');
    expect(ids).toContain('fila-velha');
    expect(ids).toContain('rotina-clientes-diario');
    expect(ids).toContain('conta-claude-max-1');
  });

  it('sem nenhum dado, sem sinais', () => {
    expect(sinaisDeAtencao(null, null, AGORA)).toEqual([]);
  });
});

describe('telas', () => {
  it('Hierarquia mostra as camadas, o agente e a latência do Diretor', () => {
    render(<Hierarquia frota={FROTA} central={mapearCentral(BRUTO)} manual={null} agora={AGORA} />);
    expect(screen.getByLabelText('Sol')).toBeTruthy();
    expect(screen.getByLabelText('Diretores')).toBeTruthy();
    expect(screen.getByText('Grok Machine')).toBeTruthy();
    expect(screen.getByText(/pedido concluído em 23 min/)).toBeTruthy();
    expect(screen.getByText(/Fora da hierarquia/)).toBeTruthy();
  });

  it('Hierarquia sem frota avisa em vez de desenhar vazio', () => {
    render(<Hierarquia frota={null} central={null} manual={null} agora={AGORA} />);
    expect(screen.getByText(/frota não respondeu/)).toBeTruthy();
  });

  it('Rodando sozinho mostra a nota do dia e cada tarefa com quem executa', () => {
    render(<RodandoSozinho central={mapearCentral(BRUTO)} agora={AGORA} />);
    expect(screen.getByText('Dia calmo; fila em dia.')).toBeTruthy();
    expect(screen.getByText('Amostra da Central de Comando')).toBeTruthy();
    expect(screen.getAllByText('Grok Machine').length).toBeGreaterThan(0);
    expect(screen.getAllByText('em dia').length).toBe(2);
  });

  it('Rodando sozinho sem nota diz que a rotina ainda não rodou', () => {
    const c = mapearCentral({ ...BRUTO, pulsos: [BRUTO.pulsos[0]] });
    render(<RodandoSozinho central={c} agora={AGORA} />);
    expect(screen.getByText(/A nota do dia aparece quando/)).toBeTruthy();
  });
});

describe('mapa da operação', () => {
  const entrada = (extra: Partial<Parameters<typeof montarMapa>[0]> = {}) => ({
    frota: FROTA,
    central: mapearCentral(BRUTO),
    decisoesPendentes: 0,
    fluxoConectado: true,
    latenciaApiMs: 180,
    agora: AGORA,
    ...extra,
  });

  it('monta os oito pontos da estrutura e as oito ligações, com o Especialista ligado direto ao Sol', () => {
    const mapa = montarMapa(entrada());
    expect(mapa.nos.map((n) => n.id)).toEqual(['voce', 'sol', 'fila', 'diretor', 'gerente', 'fabrica', 'worker', 'agente']);
    expect(mapa.ligacoes.map((l) => l.id)).toEqual(['voce-sol', 'sol-fila', 'fila-diretor', 'diretor-gerente', 'diretor-fabrica', 'diretor-worker', 'diretor-sol', 'sol-agente']);
    expect(mapa.ligacoes.find((l) => l.id === 'sol-agente')?.tipo).toBe('direta');
    expect(mapa.ligacoes.find((l) => l.id === 'diretor-sol')?.tipo).toBe('volta');
  });

  it('as partículas e os números vêm de contagens reais; sem dado, a ligação fica parada e o valor diz "sem dado"', () => {
    const vivo = montarMapa(entrada());
    expect(vivo.ligacoes.find((l) => l.id === 'fila-diretor')?.particulas).toBe(2);
    expect(vivo.nos.find((n) => n.id === 'fila')?.contagem).toEqual({ valor: '2', sufixo: 'na fila' });
    expect(vivo.nos.find((n) => n.id === 'sol')?.metricas[0]?.valor).toBe('US$ 3,20');
    expect(vivo.nos.find((n) => n.id === 'diretor')?.metricas[0]?.valor).toBe('23 min (mediana)');
    const vazio = montarMapa(entrada({ frota: null, central: null, fluxoConectado: false, latenciaApiMs: null }));
    expect(vazio.ligacoes.every((l) => l.particulas === 0)).toBe(true);
    expect(vazio.nos.find((n) => n.id === 'fila')?.contagem?.valor).toBe('—');
    expect(vazio.nos.find((n) => n.id === 'sol')?.metricas[0]?.valor).toBe('sem dado');
    expect(vazio.infra.find((i) => i.id === 'api')?.estado).toBe('sem');
  });

  it('decisão pendente acende a ligação do Painel ao Vega em alerta; fila velha acende a da fila ao Diretor', () => {
    const mapa = montarMapa(entrada({ decisoesPendentes: 3 }));
    expect(mapa.ligacoes.find((l) => l.id === 'voce-sol')).toMatchObject({ alerta: true, particulas: 2 });
    expect(mapa.ligacoes.find((l) => l.id === 'fila-diretor')?.alerta).toBe(true); // mais antigo 45 min
  });

  it('a infraestrutura lê a latência da API, o resumo e o cron da máquina do Grok', () => {
    const infra = montarMapa(entrada()).infra;
    expect(infra.find((i) => i.id === 'api')).toMatchObject({ valor: '180 ms', estado: 'ok' });
    expect(infra.find((i) => i.id === 'cron')).toMatchObject({ valor: 'em dia', estado: 'ok' });
    const lenta = montarMapa(entrada({ latenciaApiMs: 4000 })).infra.find((i) => i.id === 'api');
    expect(lenta?.estado).toBe('atencao');
  });

  it('a tela mostra os pontos, o aviso da ficha e some a ligação no celular (sem largura para o desenho)', () => {
    render(<MapaDaOperacao {...entrada()} />);
    expect(screen.getByLabelText(/^Vega:/)).toBeTruthy();
    expect(screen.getByLabelText(/^Diretores:/)).toBeTruthy();
    expect(screen.getByText(/Passe o mouse, ou toque/)).toBeTruthy();
    expect(screen.getByLabelText('Infraestrutura')).toBeTruthy();
  });
});
