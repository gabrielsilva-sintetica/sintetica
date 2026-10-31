// D1: frota do Grok na tela (mapear, agrupar por projeto, constelação, clique abre o Vega focado), conversa focada no
// Vega flutuante (mensagem com o foco; respostas do agente entram na conversa) e a faixa de atualização do VEGA Retro.
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { agruparPorProjeto, haQuanto, iconeDoTipo, linkDoRef, mapearFrota, mapearMensagens, nomeDeExibicao } from '../../features/agentes/frota/frota-api';
import { FrotaPorProjeto, paraFoco } from '../../features/agentes/frota/FrotaPorProjeto';
import { caixaDoSistema, fluxoDoProjeto, montarGalaxia, PLANETAS_POR_SISTEMA } from '../../features/agentes/frota/galaxia';
import { mapearAgente } from '../../features/agentes/frota/frota-api';
import { EVENTO_FALAR_COM_AGENTE, focoDoAgente, montarMensagemComContexto, type AgenteEmFoco } from '../../lib/foco-do-vega';
import { incorporarDoAgente } from '../../components/vega/VegaFlutuante';
import { avisoDaVez, mapearAvisos } from '../../components/avisos/AvisoDeAtualizacao';

afterEach(() => vi.restoreAllMocks());

const FROTA = mapearFrota({
  items: [
    { slug: 'grok-machine', kind: 'grok_bot', name: 'Grok Machine', role: 'machine', surface: 'grok_bot', status: 'online', grok_section: 'Painel de Controle VEGA' },
    { slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', surface: 'grok_bot', status: 'online' },
    { slug: 'grok-bot-1', kind: 'grok_bot', name: 'Cobaia', role: 'legacy', status: 'idle' },
    {
      slug: 'k2con-api', kind: 'grok_bot', name: 'K2CON · API de pagamentos', role: 'task_bot', status: 'busy',
      parent: { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' }, project: { slug: 'k2con', name: 'K2CON' }, children: 2,
      external_ref: 'https://grok.com/bot/k2',
    },
    {
      slug: 'k2con-api--claude-code--pagamentos', kind: 'claude_code', name: 'Claude Code · K2CON · pagamentos', role: 'hosted', surface: 'cli',
      provider: 'anthropic', status: 'busy', account_label: 'claude-max-1', external_ref: 'tmux:k2-1',
      parent: { slug: 'k2con-api', name: 'K2CON · API de pagamentos', role: 'task_bot' }, project: { slug: 'k2con', name: 'K2CON' },
      current_run: { state: 'working', summary: 'Rodando a suíte de pagamentos' },
      last_message: { direction: 'from_agent', text: 'Suíte passou: 42 testes', at: '2026-10-29T22:00:00Z' },
    },
    {
      slug: 'k2con-api--gemini-web--imagens', kind: 'gemini_web', name: 'Gemini (navegador) · K2CON · imagens', role: 'hosted', surface: 'browser',
      status: 'idle', external_ref: 'https://gemini.google.com/app/x', parent: { slug: 'k2con-api', name: 'K2CON · API de pagamentos', role: 'task_bot' },
    },
    { slug: 'claude-code-a', kind: 'claude_code', name: 'Claude Code A', role: 'hosted', status: 'offline', parent: { slug: 'grok-bot-1', name: 'Cobaia', role: 'legacy' } },
  ],
  projects: [{ slug: 'k2con', name: 'K2CON', kind: 'client' }],
});

describe('frota: dados', () => {
  it('mapeia nomes, papel, onde roda, conta, execução e última mensagem', () => {
    const c = FROTA.agentes.find((a) => a.tipo === 'claude_code' && a.projeto)!;
    expect(c.pai?.slug).toBe('k2con-api');
    expect(c.conta).toBe('claude-max-1');
    expect(c.execucao?.resumo).toBe('Rodando a suíte de pagamentos');
    expect(c.ultimaMensagem).toEqual({ volta: true, texto: 'Suíte passou: 42 testes', em: '2026-10-29T22:00:00Z' });
    expect(iconeDoTipo('gemini_web')).toBe('gemini');
    expect(iconeDoTipo('cloud_vm')).toBe('vm');
    expect(linkDoRef('tmux:k2-1')).toBeNull();
    expect(linkDoRef('https://grok.com/bot/k2')).toBe('https://grok.com/bot/k2');
    expect(haQuanto(null)).toBe('nunca visto');
    expect(haQuanto('2026-10-29T21:00:00Z', Date.parse('2026-10-29T21:05:00Z'))).toBe('há 5 min');
  });

  it('agrupa: centrais e o Cobaia no topo, cada projeto com o bot e os agentes dele', () => {
    const g = agruparPorProjeto(FROTA);
    expect(g.map((x) => x.titulo)).toEqual(['Painel de Controle VEGA', 'K2CON']);
    expect(g[0]!.bots.map((b) => b.bot.slug)).toEqual(['grok-machine', 'grok-task-giver', 'grok-bot-1']);
    expect(g[0]!.bots.find((b) => b.bot.slug === 'grok-bot-1')!.agentes.map((a) => a.slug)).toEqual(['claude-code-a']);
    const k2 = g[1]!.bots.find((b) => b.bot.slug === 'k2con-api')!;
    // o Gemini não tem projeto próprio: vai para o projeto do bot dele
    expect(k2.agentes.map((a) => a.slug).sort()).toEqual(['k2con-api--claude-code--pagamentos', 'k2con-api--gemini-web--imagens']);
  });

  it('galáxia: centrais e o Cobaia viram estações de batalha; cada projeto é um planeta com estações e luas (determinística)', () => {
    const [sistema] = montarGalaxia(FROTA);
    expect(sistema!.comandos.map((c) => c.a.slug)).toEqual(['grok-machine', 'grok-task-giver', 'grok-bot-1']);
    expect(sistema!.comandos.find((c) => c.a.slug === 'grok-bot-1')!.cobaia).toBe(true);
    // o agente sem projeto do Cobaia é lua dele
    expect(sistema!.comandos.find((c) => c.a.slug === 'grok-bot-1')!.luas.map((l) => l.a.slug)).toEqual(['claude-code-a']);
    const k2 = sistema!.planetas.find((p) => p.chave === 'k2con')!;
    expect(k2.nome).toBe('K2CON');
    expect(k2.ativo).toBe(true);
    const estacaoK2 = k2.luas.find((l) => l.a.slug === 'k2con-api')!;
    expect(estacaoK2.tipo).toBe('estacao');
    // os agentes que o bot de tarefa hospeda orbitam a estação dele, não o planeta
    expect(estacaoK2.luas!.map((l) => l.a.slug).sort()).toEqual(['k2con-api--claude-code--pagamentos', 'k2con-api--gemini-web--imagens']);
    expect(k2.luas.map((l) => l.a.slug)).toEqual(['k2con-api']);
    expect(montarGalaxia(FROTA)).toEqual(montarGalaxia(FROTA));
    expect(sistema!.estacoes.flatMap((e) => e.destinos)).toEqual(['k2con']);
  });

  it('galáxia: muitos projetos se dividem em sistemas solares', () => {
    const muitos = Array.from({ length: PLANETAS_POR_SISTEMA + 3 }, (_, i) =>
      mapearAgente({ slug: `bot-${i}`, kind: 'grok_bot', name: `Frente ${i}`, role: 'task_bot', status: 'idle', project: { slug: `p-${i}`, name: `Projeto ${i}` } }),
    );
    const sistemas = montarGalaxia({ agentes: [...FROTA.agentes, ...muitos], projetos: FROTA.projetos });
    expect(sistemas).toHaveLength(2);
    expect(sistemas[0]!.planetas).toHaveLength(PLANETAS_POR_SISTEMA);
    expect(sistemas[1]!.comandos).toHaveLength(0);
  });

  it('galáxia: linha de comando do central até o planeta dos bots dele; vazios no cinturão de fora', () => {
    const vazios = { ...FROTA, projetos: [...FROTA.projetos, { slug: 'iocus', nome: 'IOCUS', tipo: 'client' }, { slug: 'fensor', nome: 'Fensor', tipo: 'client' }] };
    const [s] = montarGalaxia(vazios);
    expect(s!.comandos.find((c) => c.a.slug === 'grok-task-giver')!.destinos).toEqual(['k2con']);
    expect(s!.comandos.find((c) => c.a.slug === 'grok-machine')!.destinos).toEqual([]);
    const raio = (p: { x: number; y: number }) => Math.hypot((p.x - s!.geo.cx) / s!.geo.planetas.rx, (p.y - s!.geo.cy) / s!.geo.planetas.ry);
    const k2 = s!.planetas.find((p) => p.chave === 'k2con')!;
    const iocus = s!.planetas.find((p) => p.chave === 'iocus')!;
    // no anel de trabalho; entra um pouco só quando o nome não caberia no desenho (ver manterONomeNoQuadro)
    expect(raio(k2)).toBeGreaterThan(0.85);
    expect(raio(k2)).toBeLessThanOrEqual(1.0001);
    expect(raio(iocus)).toBeGreaterThan(1.05);
    expect(iocus.tamanho).toBeLessThan(k2.tamanho);
  });

  it('galáxia: agente num chat de navegador é worker; a carga voa só quando ele acabou de entregar', () => {
    const [s] = montarGalaxia(FROTA, 'paisagem', Date.parse('2026-10-29T22:10:00Z'));
    const k2 = s!.planetas.find((p) => p.chave === 'k2con')!;
    const doBot = k2.luas.find((l) => l.a.slug === 'k2con-api')!.luas!;
    const gemini = doBot.find((l) => l.a.slug === 'k2con-api--gemini-web--imagens')!;
    expect(gemini.tipo).toBe('worker');
    expect(gemini.entregando).toBe(false);
    const claude = doBot.find((l) => l.a.slug === 'k2con-api--claude-code--pagamentos')!;
    expect(claude.tipo).toBe('cruzador'); // Claude Code é Gerente: cruzador com a logo na placa
  });

  it('galáxia: a nave voa no sentido dos dados e some sem tráfego', () => {
    const msg = (volta: boolean, em: string) => ({ ...FROTA.agentes[3]!, status: 'idle' as const, ultimaMensagem: { volta, texto: 'x', em } });
    const agora = Date.parse('2026-10-29T22:10:00Z');
    expect(fluxoDoProjeto([msg(true, '2026-10-29T22:00:00Z')], agora)).toBe('volta');
    expect(fluxoDoProjeto([msg(false, '2026-10-29T22:05:00Z'), msg(true, '2026-10-29T22:00:00Z')], agora)).toBe('ida');
    expect(fluxoDoProjeto([msg(true, '2026-10-29T20:00:00Z')], agora)).toBeNull();
  });

  it('galáxia em retrato (celular): o mundo é esticado em volta do sol e cada corpo cabe na caixa dele', () => {
    const [s] = montarGalaxia(FROTA, 'retrato');
    expect(s!.geo).toMatchObject({ largura: 720, altura: 1000 });
    expect(s!.geo.espaco).toBeGreaterThan(1);
    const caixa = caixaDoSistema(s!);
    // o quadro mostra o sistema inteiro: a caixa é maior que o desenho (mais espaço entre os corpos), e todos cabem nela
    expect(caixa.x1 - caixa.x0).toBeGreaterThan(720);
    for (const c of [...s!.comandos, ...s!.estacoes, ...s!.planetas]) {
      expect(c.x).toBeGreaterThan(caixa.x0);
      expect(c.x).toBeLessThan(caixa.x1);
      expect(c.y).toBeGreaterThan(caixa.y0);
      expect(c.y).toBeLessThan(caixa.y1);
    }
  });
});

describe('frota: nomes concisos (mesma regra do banco)', () => {
  it('tira a ferramenta e o projeto repetido; centrais ficam como estão', () => {
    expect(nomeDeExibicao('Claude Code · K2CON · API de pagamentos', 'K2CON', 'hosted')).toBe('API de pagamentos');
    expect(nomeDeExibicao('Gemini (navegador) · K2CON · imagens do site', 'K2CON', 'hosted')).toBe('Imagens do site');
    expect(nomeDeExibicao('VM Colab — transcrição dos vídeos', null, 'hosted')).toBe('Transcrição dos vídeos');
    expect(nomeDeExibicao('Cursor Cloud: rotas do Drive', null, 'hosted')).toBe('Rotas do Drive');
    expect(nomeDeExibicao('k2con - landing nova', 'K2CON', 'task_bot')).toBe('Landing nova');
    expect(nomeDeExibicao('ChatGPT', null, 'hosted')).toBe('ChatGPT');
    expect(nomeDeExibicao('Grok Machine', null, 'machine')).toBe('Grok Machine');
  });

  it('hífen colado é do nome e nome sem prefixo fica como veio (migration 20261030010000)', () => {
    expect(nomeDeExibicao('grok-bot-vm-418548245', null, 'hosted')).toBe('grok-bot-vm-418548245');
    expect(nomeDeExibicao('cursor-agent-rotas', null, 'hosted')).toBe('cursor-agent-rotas');
    expect(nomeDeExibicao('Claude Code - Rotas', null, 'hosted')).toBe('Rotas');
    expect(nomeDeExibicao('Cobaia', null, 'legacy')).toBe('Cobaia');
  });
});

describe('frota: clique abre o Vega focado no agente', () => {
  it('a linha do agente manda o evento com o bot que o hospeda e o projeto', () => {
    const recebidos: AgenteEmFoco[] = [];
    const ouvir = (ev: Event) => recebidos.push((ev as CustomEvent<AgenteEmFoco>).detail);
    window.addEventListener(EVENTO_FALAR_COM_AGENTE, ouvir);
    render(<FrotaPorProjeto frota={FROTA} />);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir conversa do Vega com Pagamentos (Claude Code)' }));
    window.removeEventListener(EVENTO_FALAR_COM_AGENTE, ouvir);
    expect(recebidos).toHaveLength(1);
    expect(recebidos[0]).toMatchObject({
      slug: 'k2con-api--claude-code--pagamentos',
      bot: { slug: 'k2con-api', nome: 'API de pagamentos' },
      projeto: { slug: 'k2con', nome: 'K2CON' },
      ref: 'tmux:k2-1',
    });
    // o Gemini sem projeto herda o projeto do bot
    expect(paraFoco(FROTA.agentes.find((a) => a.tipo === 'gemini_web')!, FROTA).projeto).toEqual({ slug: 'k2con', nome: 'K2CON' });
    // link real abre onde roda
    expect(screen.getAllByRole('link', { name: /onde ele roda/ }).map((l) => l.getAttribute('href'))).toContain('https://gemini.google.com/app/x');
  });

  it('a mensagem ao Vega leva o foco e a ordem de usar falar_com_agente', () => {
    const a = paraFoco(FROTA.agentes.find((x) => x.tipo === 'claude_code' && x.projeto)!, FROTA);
    const m = montarMensagemComContexto('Rode os testes', { rota: '/agentes', tela: 'Agentes' }, focoDoAgente(a));
    expect(m).toContain('Conversa focada no agente "Pagamentos"');
    expect(m).toContain('falar_com_agente (agent=k2con-api--claude-code--pagamentos)');
    expect(m).toContain('bot=API de pagamentos (k2con-api)');
    expect(m.endsWith('Rode os testes')).toBe(true);
  });

  it('as respostas do agente entram uma vez e o estado do envio se atualiza', () => {
    const lista = mapearMensagens({
      items: [
        { id: 'm1', seq: 1, direction: 'to_agent', author: 'vega', text: 'Rode os testes', focus: 'k2c', command_status: 'pending', created_at: '2026-10-29T22:00:00Z' },
        { id: 'm2', seq: 2, direction: 'from_agent', author: 'k2con-api', text: 'Passou', focus: 'k2c', created_at: '2026-10-29T22:01:00Z' },
      ],
    });
    const uma = incorporarDoAgente([{ id: 'x', papel: 'user', texto: 'oi' }], lista);
    expect(uma.map((m) => m.id)).toEqual(['x', 'ag-m1', 'ag-m2']);
    const atualizado = incorporarDoAgente(uma, [{ ...lista[0]!, estadoDoComando: 'done' }]);
    expect(atualizado).toHaveLength(3);
    expect(atualizado[1]!.estado).toBe('done');
  });
});

describe('faixa de atualização do VEGA Retro', () => {
  const avisos = mapearAvisos({
    items: [
      { id: 'a1', kind: 'update_started', title: 'Atualização em andamento', created_at: '2026-10-29T22:00:00Z', active: false },
      { id: 'a2', kind: 'update_done', title: 'Publicada', requires_reload: true, created_at: '2026-10-29T22:05:00Z', active: true },
      { id: 'a3', kind: 'info', title: 'Só para saber', created_at: '2026-10-29T22:06:00Z', active: true },
    ],
  });
  it('mostra o mais novo ativo que não é info, e não manda recarregar duas vezes', () => {
    expect(avisoDaVez(avisos, null)?.id).toBe('a2');
    expect(avisoDaVez(avisos, 'a2')).toBeNull();
    expect(avisoDaVez(avisos.slice(0, 1), null)).toBeNull();
  });
});

describe('galáxia: clientes são planetas, a Sintetica tem estações e a sede', () => {
  const frota = mapearFrota({
    items: [
      { slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', surface: 'grok_bot', status: 'online' },
      { slug: 'claude-k2con', kind: 'claude_code', name: 'API de pagamentos', role: 'hosted', surface: 'cli', status: 'busy', project: { slug: 'k2con', name: 'K2CON' }, parent: { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' } },
      { slug: 'claude-painel', kind: 'claude_code', name: 'Galáxia da frota', role: 'hosted', surface: 'desktop_app', status: 'busy', project: { slug: 'painel-a2a', name: 'Painel A2A' }, parent: { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' } },
    ],
    projects: [
      { slug: 'k2con', name: 'K2CON', kind: 'client' },
      { slug: 'veluna', name: 'Veluna', kind: 'product' },
      { slug: 'aprendizado-frontend', name: 'Distilla', kind: 'internal' },
      { slug: 'painel-a2a', name: 'Painel A2A', kind: 'internal' },
    ],
  });
  const [s] = montarGalaxia(frota);

  it('cliente é planeta com a peça própria; Veluna e Distilla são especialistas fora da hierarquia', () => {
    const forma = Object.fromEntries(s!.planetas.map((p) => [p.chave, p.forma]));
    expect(forma).toEqual({ k2con: 'planeta' });
    expect(s!.planetas.find((p) => p.chave === 'k2con')!.peca).toBe('planeta-k2con');
    const esp = Object.fromEntries(s!.especialistas.map((e) => [e.slug, e.peca]));
    expect(esp).toEqual({ distilla: 'estacao-aprendizado-frontend', spider: 'estacao', veluna: 'estacao-veluna' });
    // no canto oposto à sede (cima, à esquerda)
    for (const e of s!.especialistas) {
      expect(e.x).toBeLessThan(s!.geo.cx);
      expect(e.y).toBeLessThan(s!.geo.cy);
    }
  });

  it('especialista candidato sem projeto entra tracejado no cinturão', () => {
    const [s2] = montarGalaxia(frota, 'paisagem', Date.now(), [
      { slug: 'distilla', nome: 'Distilla', narrativa: null, status: 'homologado' },
      { slug: 'zombee', nome: 'Zombee', narrativa: 'Especialista · Vendas', status: 'candidato' },
    ]);
    const zombee = s2!.especialistas.find((e) => e.slug === 'zombee')!;
    expect(zombee.status).toBe('candidato');
    expect(zombee.projeto).toBeNull();
    expect(zombee.peca).toBe('estacao');
  });

  it('o Painel A2A é a sede, no canto, com os agentes dele e naves para quem tem tráfego', () => {
    expect(s!.sede?.chave).toBe('painel-a2a');
    expect(s!.sede!.x).toBeGreaterThan(s!.geo.cx);
    expect(s!.sede!.y).toBeGreaterThan(s!.geo.cy);
    expect(s!.sede!.luas.map((l) => l.a.slug)).toContain('claude-painel');
    expect(s!.planetas.some((p) => p.chave === 'painel-a2a')).toBe(false);
  });
});

describe('DeepSeek na frota (worker de navegador gratuito)', () => {
  it('tem a baleia como logo e ícone, o nome da ferramenta e o papel de worker (drone perto de quem comanda)', async () => {
    const { marcaDoAgente } = await import('../../components/vega/LogoDoAgente');
    const { ehWorker } = await import('../../features/agentes/frota/galaxia');
    const { NOME_DO_TIPO } = await import('../../features/agentes/frota/frota-api');
    expect(marcaDoAgente('deepseek_web')?.arquivo).toBe('deepseek-color');
    expect(marcaDoAgente('other', 'deepseek')?.nome).toBe('DeepSeek');
    expect(iconeDoTipo('deepseek_web')).toBe('deepseek');
    expect(NOME_DO_TIPO.deepseek_web).toBe('DeepSeek no navegador');
    const a = mapearAgente({ slug: 'deepseek-teste', kind: 'deepseek_web', provider: 'deepseek', surface: 'browser', name: 'Resumo de clientes', status: 'busy' });
    expect(a.tipo).toBe('deepseek_web');
    expect(ehWorker(a)).toBe(true);
  });
});
