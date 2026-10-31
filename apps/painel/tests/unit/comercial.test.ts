// Clientes → Comercial: carta de navegação (geometria e métricas), rádio comercial, importação de WhatsApp (zip, partes,
// mapeadores) e a mensagem da conversa por voz com o Vega.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { PECAS } from '../../components/pecas/catalogo';
import {
  brilhoDoContato,
  caminhoSuave,
  larguraDaNave,
  metricasDoComercial,
  montarCarta,
  negocioAtrasado,
  tarefasVencidas,
  ultimoContato,
} from '../../features/clientes/comercial/carta';
import { autorDaAtividade, falaDaAtividade, interacoesRecentes, transmissaoDasInteracoes } from '../../features/clientes/comercial/radio-comercial';
import { PECA_DA_PARTE, PECA_DO_MEMBRO, pecaDoPlanetaDaCarteira } from '../../features/clientes/comercial/CartaComercial';
import type { TipoDeParte } from '../../features/clientes/comercial/mundo';
import {
  entradasDoZip,
  escolherTxtDoZip,
  lerConversaExportada,
  mapearConversa,
  mapearMetrica,
  mapearResultado,
  partesDoTexto,
  periodoDaConversa,
  resumirMetricas,
  somarResultados,
  tituloDoArquivo,
} from '../../features/clientes/whatsapp';
import { montarMensagemComContexto } from '../../lib/foco-do-vega';
import type { Atividade, Cliente, NegocioDoCrm } from '../../features/clientes/types';

const AGORA = Date.parse('2026-10-30T12:00:00Z');
const dias = (n: number) => new Date(AGORA - n * 86_400_000).toISOString();

function negocio(p: Partial<NegocioDoCrm> & { slug: string }): NegocioDoCrm {
  return {
    id: `d-${p.slug}`,
    title: `Negócio ${p.slug}`,
    stage: 'inbound',
    outcome: 'open',
    temperature: 'warm',
    priority: 3,
    ticket_cents: null,
    ticket_kind: 'one_off',
    next_step: null,
    next_step_at: null,
    offer_md: null,
    pains_md: null,
    owner: null,
    source: null,
    position: 0,
    stage_changed_at: dias(2),
    closed_at: null,
    created_at: dias(10),
    updated_at: dias(1),
    open_tasks: 0,
    next_task: null,
    ...p,
    client: { id: `c-${p.slug}`, slug: p.slug, name: p.slug.toUpperCase(), status: 'prospect', segment: null, summary: null, website: null, drive_folder_id: null, vega_synced_at: null },
  } as NegocioDoCrm;
}

function atividade(p: Partial<Atividade>): Atividade {
  return { id: Math.random().toString(36).slice(2), deal_id: null, key: null, kind: 'note', title: 'Nota', body_md: null, due_at: null, done_at: null, source_url: null, created_by: 'human', created_at: dias(1), ...p };
}

function cliente(slug: string, status: Cliente['status'], projeto?: string): Cliente {
  return {
    id: slug,
    slug,
    name: slug,
    status,
    segment: null,
    website: null,
    summary: null,
    drive_folder_id: null,
    repos: [],
    tags: [],
    contacts: [],
    vega_synced_at: null,
    drive_synced_at: null,
    created_at: dias(30),
    updated_at: dias(3),
    projects: projeto ? [{ slug: projeto, name: projeto, status: 'active' }] : [],
    tasks: { total: 0, done: 0, running: 0, review: 0, blocked: 0, open: 0, progress: 0, last_update: null },
    open_tasks: 0,
    last_activity: { id: 'x', kind: 'drive', title: 'Lido o Drive', created_at: dias(1), created_by: 'panel_agent' },
    deal: null,
    legal_name: null,
    cnpj: null,
    cnpj_duvida: null,
    city: null,
    region: null,
    size: { employees: null, units: null, revenue: null },
    competitors: [],
    tools: [],
    sources: [],
    researched_at: null,
  };
}

describe('carta comercial: contato, brilho e atraso', () => {
  it('o último contato é a conversa mais recente; sem conversa, o último movimento', () => {
    const lista = [atividade({ kind: 'research', created_at: dias(0.5), title: 'Pesquisa' }), atividade({ kind: 'call', created_at: dias(3), title: 'Ligou' })];
    expect(ultimoContato(lista, null, null)).toMatchObject({ tipo: 'call', titulo: 'Ligou' });
    expect(ultimoContato(lista, { last_message_at: dias(1), last_author: 'Ana' }, null)).toMatchObject({ tipo: 'whatsapp', titulo: 'WhatsApp de Ana' });
    expect(ultimoContato([atividade({ kind: 'drive', created_at: dias(2), title: 'Drive' })], null, null)).toMatchObject({ tipo: 'movimento', titulo: 'Drive' });
    expect(ultimoContato([], null, { em: dias(4), titulo: 'Negócio atualizado' })).toMatchObject({ tipo: 'movimento' });
    expect(ultimoContato([], null, null)).toBeNull();
  });

  it('o brilho cai de 1 (hoje) até 0,35 (30 dias ou nada)', () => {
    expect(brilhoDoContato(dias(0), AGORA)).toBe(1);
    expect(brilhoDoContato(dias(15), AGORA)).toBeCloseTo(0.68, 2);
    expect(brilhoDoContato(dias(60), AGORA)).toBe(0.35);
    expect(brilhoDoContato(null, AGORA)).toBe(0.35);
  });

  it('atrasado: passo vencido ou tarefa comercial vencida e não feita (só negócio aberto)', () => {
    const vencida = atividade({ kind: 'task', due_at: dias(0.1) });
    const feita = atividade({ kind: 'task', due_at: dias(1), done_at: dias(0.5) });
    const futura = atividade({ kind: 'task', due_at: dias(-2) });
    expect(tarefasVencidas([vencida, feita, futura], AGORA)).toEqual([vencida]);
    expect(negocioAtrasado({ outcome: 'open', next_step_at: dias(1) }, 0, AGORA)).toBe(true);
    expect(negocioAtrasado({ outcome: 'open', next_step_at: null }, 1, AGORA)).toBe(true);
    expect(negocioAtrasado({ outcome: 'won', next_step_at: dias(1) }, 3, AGORA)).toBe(false);
    expect(negocioAtrasado({ outcome: 'open', next_step_at: dias(-1) }, 0, AGORA)).toBe(false);
  });
});

describe('carta comercial: métricas do HUD', () => {
  const deals = [
    negocio({ slug: 'a', stage: 'inbound', stage_changed_at: dias(4) }),
    negocio({ slug: 'b', stage: 'contacted', stage_changed_at: dias(2) }),
    negocio({ slug: 'c', stage: 'proposal', ticket_cents: 350000, ticket_kind: 'monthly', next_step: 'Fechar', next_step_at: dias(1) }),
    negocio({ slug: 'd', stage: 'closed', outcome: 'won', ticket_cents: 200000, ticket_kind: 'monthly' }),
    negocio({ slug: 'e', stage: 'closed', outcome: 'lost' }),
  ];
  const atividades = new Map<string, Atividade[]>([
    ['a', [atividade({ kind: 'call', created_at: dias(2) }), atividade({ kind: 'research', created_at: dias(3) }), atividade({ kind: 'meeting', created_at: dias(9) })]],
    ['b', [atividade({ kind: 'task', title: 'Ligar', due_at: dias(0.5), created_at: dias(5) })]],
  ]);
  const m = metricasDoComercial(deals, atividades, null, AGORA);

  it('valores em 12 meses, contagens e vitória', () => {
    expect(m.valorAberto).toBe(350000 * 12);
    expect(m.valorGanho).toBe(200000 * 12);
    expect([m.abertos, m.ganhos, m.perdidos, m.semTicket]).toEqual([3, 1, 1, 2]);
    expect(m.vitoria).toBe(50);
  });

  it('passagem pelos portais e tempo parado por etapa', () => {
    const porId = Object.fromEntries(m.etapas.map((e) => [e.id, e]));
    // chegaram: entrada 4 (a, b, c, d; o perdido não conta além da entrada), contato 3, follow-up 2, proposta 2, fechado 1 (ganho)
    expect(porId.inbound!.alcance).toBe(5);
    expect(porId.contacted!.alcance).toBe(3);
    expect(porId.contacted!.passagem).toBe(60);
    expect(porId.proposal!.alcance).toBe(2);
    expect(porId.closed!.alcance).toBe(1);
    expect(porId.closed!.passagem).toBe(50);
    expect(porId.inbound!.passagem).toBeNull();
    expect(porId.inbound!.diasMedios).toBe(4);
    expect(porId.follow_up!.diasMedios).toBeNull();
    expect(porId.closed!.quantidade).toBe(1);
  });

  it('contatos e movimentos da semana, atrasados em ordem de vencimento, WhatsApp nulo sem a rota', () => {
    expect(m.contatosDaSemana).toBe(1);
    expect(m.movimentosDaSemana).toBe(3);
    expect(m.mensagensDaSemana).toBeNull();
    expect(m.atrasados.map((a) => a.titulo)).toEqual(['Fechar', 'Ligar']);
    const whats = resumirMetricas([
      mapearMetrica({
        client: { slug: 'b', name: 'B' },
        chats: 1,
        messages: 90,
        last_interaction_at: dias(2),
        last_from: 'them',
        last_message: { author: 'Ana', body: 'E a proposta?', sent_at: dias(2), from_us: false },
        waiting_reply_since: dias(2),
        weeks: [{ week_start: '2026-10-19', from_us: 5, from_them: 4 }, { week_start: '2026-10-26', from_us: 30, from_them: 12 }],
        response_time_min: { us: 40, them: 200 },
      }),
    ]);
    const comWhats = metricasDoComercial(deals, atividades, whats, AGORA);
    expect(comWhats.mensagensDaSemana).toBe(42);
    // cliente esperando a nossa resposta há mais de um dia entra nos atrasados
    expect(comWhats.atrasados.some((a) => a.titulo.startsWith('Esperando a nossa resposta no WhatsApp: "E a proposta?"'))).toBe(true);
  });
});

describe('carta comercial: geometria', () => {
  const deals = [
    negocio({ slug: 'a', stage: 'contacted', temperature: 'hot' }),
    negocio({ slug: 'b', stage: 'contacted', temperature: 'cold' }),
    negocio({ slug: 'c', stage: 'proposal', ticket_cents: 350000, ticket_kind: 'monthly', next_step_at: dias(1) }),
    negocio({ slug: 'fensor', stage: 'closed', outcome: 'won', ticket_cents: 200000, ticket_kind: 'monthly' }),
    negocio({ slug: 'e', stage: 'closed', outcome: 'lost' }),
  ];
  const clientes = [cliente('fensor', 'active', 'fensor'), cliente('k2con', 'active', 'k2con'), cliente('a', 'prospect')];

  for (const formato of ['paisagem', 'retrato'] as const) {
    it(`tudo dentro do desenho (${formato})`, () => {
      const c = montarCarta({ deals, clientes, atividades: new Map(), whatsapp: null, formato, agora: AGORA });
      expect(c.portais).toHaveLength(4);
      expect(c.naves).toHaveLength(5);
      expect(c.planetas.map((p) => p.slug)).toEqual(['fensor', 'k2con']);
      for (const n of [...c.naves, ...c.planetas]) {
        expect(n.x).toBeGreaterThan(0);
        expect(n.x).toBeLessThan(c.largura);
        expect(n.y).toBeGreaterThan(0);
        expect(n.y).toBeLessThan(c.altura);
      }
      expect(c.rota.startsWith('M ')).toBe(true);
    });
  }

  it('estado, tamanho pelo valor, quente mais perto do próximo portal, atraso', () => {
    const c = montarCarta({ deals, clientes, atividades: new Map(), whatsapp: null, formato: 'paisagem', agora: AGORA });
    const n = Object.fromEntries(c.naves.map((x) => [x.slug, x]));
    expect(n.fensor!.estado).toBe('ganho');
    expect(n.e!.estado).toBe('perdido');
    expect(n.e!.brilho).toBe(0.3);
    expect(n.c!.largura).toBeGreaterThan(n.fensor!.largura);
    expect(n.fensor!.largura).toBeGreaterThan(n.a!.largura);
    expect(n.a!.largura).toBe(120);
    expect(n.c!.atrasado).toBe(true);
    // na paisagem a rota anda para a direita: o quente (a) está mais adiante que o frio (b) no mesmo trecho
    expect(n.a!.x).toBeGreaterThan(n.b!.x);
    // o ganho atraca perto do porto
    expect(Math.hypot(n.fensor!.x - c.porto.x, n.fensor!.y - c.porto.y)).toBeLessThan(c.porto.tamanho);
  });

  it('largura pelo valor e curva suave', () => {
    expect(larguraDaNave(0, 100)).toBe(120);
    expect(larguraDaNave(100, 100)).toBe(230);
    expect(larguraDaNave(25, 100)).toBe(190);
    expect(caminhoSuave([{ x: 0, y: 0 }, { x: 10, y: 0 }])).toBe('M 0 0 C 1.7 0 8.3 0 10 0');
  });

  it('o planeta da carteira usa o planeta próprio da empresa quando existe', () => {
    expect(pecaDoPlanetaDaCarteira(['fensor', 'fensor'])).toBe('planeta-fensor');
    expect(pecaDoPlanetaDaCarteira(['algum-projeto', 'k2con'])).toBe('planeta-k2con');
    expect(pecaDoPlanetaDaCarteira(['sem-planeta'])).toMatch(/^planeta-[1-6]$/);
  });

  it('cada parte do interior (L2) usa uma peça com alfa em 512 e 1024 e descritor PromptLens em linha única', () => {
    const tipos: TipoDeParte[] = ['proposta', 'contrato', 'contatos', 'reunioes', 'whatsapp', 'atividades', 'passo'];
    const pastaPublic = join(process.cwd(), 'public/painel/comercial');
    const pastaDescritores = join(process.cwd(), '../../assets-src/comercial');
    for (const tipo of tipos) {
      const id = PECA_DA_PARTE[tipo];
      expect(id).toBe(`parte-${tipo}`);
      const peca = PECAS[id];
      expect(peca.imagem).toBe(`/painel/comercial/parte-${tipo}.webp`);
      expect(existsSync(join(pastaPublic, `parte-${tipo}.webp`))).toBe(true);
      expect(existsSync(join(pastaPublic, `parte-${tipo}-512.webp`))).toBe(true);
      expect(existsSync(join(pastaPublic, `parte-${tipo}-1024.webp`))).toBe(true);
      const descritor = JSON.parse(readFileSync(join(pastaDescritores, `parte-${tipo}.json`), 'utf8')) as {
        nome: string;
        prompt: string;
        parada?: { prompt: string; derivados: string[] };
      };
      expect(descritor.nome).toBe(`parte-${tipo}`);
      expect(descritor.prompt.includes('\n')).toBe(false);
      expect(descritor.prompt).toContain('#000000');
      expect(descritor.parada?.derivados.some((d) => d.includes('512'))).toBe(true);
      expect(descritor.parada?.derivados.some((d) => d.includes('1024'))).toBe(true);
    }
  });

  it('cada membro da equipe no L3 aponta para a peça certa do catálogo', () => {
    expect(PECA_DO_MEMBRO).toEqual({
      vega: 'estacao-vega',
      edwin: 'edwin',
      worker: 'worker',
      humano: 'astronauta',
    });
  });
});

describe('rádio comercial', () => {
  it('fala da atividade e autor', () => {
    expect(falaDaAtividade({ kind: 'task', title: 'Ligar para a diretoria pedindo o retorno', due_at: '2026-10-30T15:00:00Z', done_at: null })).toBe('Para 30 out: Ligar para a diretoria pedindo o retorno');
    expect(falaDaAtividade({ kind: 'call', title: 'Conversa com o diretor', due_at: null, done_at: null })).toBe('Ligação: Conversa com o diretor');
    expect(falaDaAtividade({ kind: 'task', title: 'Mandar a minuta', due_at: null, done_at: dias(1) })).toBe('Feito: Mandar a minuta');
    expect(autorDaAtividade('panel_agent')).toBe('Vega');
    expect(autorDaAtividade('human')).toBe('Equipe Sintetica');
  });

  it('interações das atividades e do WhatsApp, mais novas primeiro; transmissão em ordem de conversa', () => {
    const atividades = new Map([['faenol', [atividade({ kind: 'note', title: 'Diretoria pediu a proposta revisada', created_at: dias(2) })]]]);
    const mensagens = [{ slug: 'faenol', author: 'Carlos', body: 'Recebi, vou ler hoje.', sent_at: dias(1) }];
    const nomes = new Map([['faenol', 'Faenol']]);
    const lista = interacoesRecentes(atividades, mensagens, nomes);
    expect(lista.map((i) => i.quem)).toEqual(['Carlos', 'Equipe Sintetica']);
    expect(lista[0]).toMatchObject({ tipo: 'whatsapp', nome: 'Faenol', slug: 'faenol' });
    expect(interacoesRecentes(atividades, mensagens, nomes, 12, 'outra')).toEqual([]);
    const t = transmissaoDasInteracoes('Faenol', lista)!;
    expect(t.falas.map((f) => f.quem.nome)).toEqual(['Equipe Sintetica', 'Carlos']);
    expect(t.falas[1]!.quem.slug).toBe('faenol');
    expect(transmissaoDasInteracoes('comercial', lista)!.falas[0]!.quem.nome).toBe('Equipe Sintetica · Faenol');
    expect(transmissaoDasInteracoes('x', [])).toBeNull();
  });
});

// .zip mínimo (um arquivo) para testar o leitor do navegador
function zip(nome: string, conteudo: string, comprimir: boolean): Uint8Array {
  const dados = new TextEncoder().encode(conteudo);
  const corpo = comprimir ? new Uint8Array(deflateRawSync(dados)) : dados;
  const n = new TextEncoder().encode(nome);
  const local = new Uint8Array(30 + n.length);
  const lv = new DataView(local.buffer);
  lv.setUint32(0, 0x04034b50, true);
  lv.setUint16(8, comprimir ? 8 : 0, true);
  lv.setUint32(18, corpo.length, true);
  lv.setUint32(22, dados.length, true);
  lv.setUint16(26, n.length, true);
  local.set(n, 30);
  const central = new Uint8Array(46 + n.length);
  const cv = new DataView(central.buffer);
  cv.setUint32(0, 0x02014b50, true);
  cv.setUint16(10, comprimir ? 8 : 0, true);
  cv.setUint32(20, corpo.length, true);
  cv.setUint32(24, dados.length, true);
  cv.setUint16(28, n.length, true);
  cv.setUint32(42, 0, true);
  central.set(n, 46);
  const fim = new Uint8Array(22);
  const fv = new DataView(fim.buffer);
  fv.setUint32(0, 0x06054b50, true);
  fv.setUint16(8, 1, true);
  fv.setUint16(10, 1, true);
  fv.setUint32(12, central.length, true);
  fv.setUint32(16, local.length + corpo.length, true);
  const tudo = new Uint8Array(local.length + corpo.length + central.length + fim.length);
  tudo.set(local, 0);
  tudo.set(corpo, local.length);
  tudo.set(central, local.length + corpo.length);
  tudo.set(fim, local.length + corpo.length + central.length);
  return tudo;
}

describe('importação de WhatsApp', () => {
  const conversa = '[29/10/2026, 10:01:22] Ana: Bom dia!\n[29/10/2026, 10:02:00] Gabriel: Bom dia, Ana.\n';

  it('título fixo entre as partes', () => {
    expect(tituloDoArquivo('Conversa do WhatsApp com Fulano.txt')).toBe('Fulano');
    expect(tituloDoArquivo('WhatsApp Chat - Ana Paula.zip')).toBe('Ana Paula');
    expect(tituloDoArquivo('_chat.txt')).toBe('Conversa do WhatsApp');
  });

  it('acha a conversa dentro do .zip exportado', () => {
    expect(escolherTxtDoZip(['foto.jpg', '_chat.txt'])).toBe('_chat.txt');
    expect(escolherTxtDoZip(['Conversa do WhatsApp com Ana.txt', 'outro.txt'])).toBe('Conversa do WhatsApp com Ana.txt');
    expect(escolherTxtDoZip(['__MACOSX/_chat.txt', 'a.txt'])).toBe('a.txt');
    expect(escolherTxtDoZip(['foto.jpg'])).toBeNull();
    expect(entradasDoZip(zip('_chat.txt', conversa, false)).map((e) => e.nome)).toEqual(['_chat.txt']);
  });

  it('lê o .txt direto e o .zip (guardado e comprimido)', async () => {
    const txt = new File([`﻿${conversa}`], 'conversa.txt', { type: 'text/plain' });
    expect(await lerConversaExportada(txt)).toEqual({ texto: conversa, nome: 'conversa.txt', anexos: [] });
    const guardado = new File([zip('WhatsApp Chat - Ana/_chat.txt', conversa, false) as BlobPart], 'a.zip');
    expect(await lerConversaExportada(guardado)).toEqual({ texto: conversa, nome: '_chat.txt', anexos: [] });
    const comprimido = new File([zip('_chat.txt', conversa, true) as BlobPart], 'b.zip');
    expect((await lerConversaExportada(comprimido)).texto).toBe(conversa);
  });

  it('corta em partes antes de uma mensagem nova (a mensagem de várias linhas fica inteira)', () => {
    const texto = 'aaaa\nbbbb\ncccc\n';
    expect(partesDoTexto(texto, 100)).toEqual([texto]);
    expect(partesDoTexto(texto, 7)).toEqual(['aaaa\n', 'bbbb\n', 'cccc\n']);
    expect(partesDoTexto('x'.repeat(10), 4).join('')).toBe('x'.repeat(10));
    const chat = '29/10/2026 10:01 - Ana: oi\ncontinua aqui\n29/10/2026 10:02 - Bia: ok\n';
    const partes = partesDoTexto(chat, 44);
    expect(partes[0]).toBe('29/10/2026 10:01 - Ana: oi\ncontinua aqui\n');
    expect(partes.join('')).toBe(chat);
    // iPhone: a marca invisível U+200E antes do colchete também começa mensagem
    const iphone = '[29/10/2026, 10:01:00] Ana: oi\ncontinua\n‎[29/10/2026, 10:02:00] Bia: <anexado: foto.jpg>\n';
    expect(partesDoTexto(iphone, 50)[0]).toBe('[29/10/2026, 10:01:00] Ana: oi\ncontinua\n');
  });

  it('mapeadores do contrato (painel-whatsapp.md), soma das partes e período', () => {
    const a = mapearResultado({
      chat_id: 'c1',
      import_id: 'i1',
      title: 'Fulano',
      format: 'android',
      messages: { parsed: 100, inserted: 98, duplicates: 2, system: 1, media: 3 },
      participants: [{ name: 'Fulano', messages: 60, from_us: false }, { name: 'Bruno Sabino', messages: 40, from_us: true }, { name: '' }],
      period: { from: '2026-03-12T12:00:00Z', to: '2026-06-01T12:00:00Z' },
      summary: null,
      warnings: [],
    });
    expect(a.participants).toHaveLength(2);
    const b = mapearResultado({ chat_id: 'c1', import_id: 'i2', messages: { parsed: 10, inserted: 10 }, participants: [{ name: 'Fulano', messages: 10 }], period: { from: '2026-06-02T12:00:00Z', to: '2026-10-29T12:00:00Z' }, summary: 'Resumo', warnings: ['x'] });
    const s = somarResultados(a, b);
    expect(s.messages).toMatchObject({ parsed: 110, inserted: 108, duplicates: 2 });
    expect(s.participants.find((p) => p.name === 'Fulano')?.messages).toBe(70);
    expect(s.summary).toBe('Resumo');
    expect(periodoDaConversa(s.period)).toBe('12 mar 2026 a 29 out 2026');
    expect(periodoDaConversa({ from: null, to: null })).toBe('período desconhecido');
    const c = mapearConversa({ id: 'c1', title: 'Fulano', client: { slug: 'k2con', name: 'K2con' }, project: null, message_count: 812, last_from: 'them', last_message: { author: 'Fulano', body: 'fechado', sent_at: '2026-10-30T17:05:00Z', from_us: false }, imports: 2 });
    expect(c).toMatchObject({ client: { slug: 'k2con' }, project: null, last_from: 'them', message_count: 812 });
    const r = resumirMetricas([
      mapearMetrica({ client: { slug: 'a', name: 'A' }, chats: 2, weeks: [{ week_start: '2026-10-26', from_us: 3, from_them: 4 }], waiting_reply_since: '2026-10-29T12:00:00Z', response_time_min: { us: 30, them: null } }),
      mapearMetrica({ client: { slug: 'b', name: 'B' }, chats: 1, weeks: [], response_time_min: { us: 90, them: 10 } }),
      mapearMetrica({ client: null }),
    ]);
    expect(r).toMatchObject({ mensagensNaSemana: 7, conversas: 3, esperandoResposta: 1, nossaResposta: 60 });
    expect(r.itens).toHaveLength(2);
  });
});

describe('conversa por voz com o Vega', () => {
  it('a mensagem leva a instrução de fala curta só na conversa por voz', () => {
    const tela = { rota: '/clientes/faenol', tela: 'Carteira', secao: 'Clientes' };
    const foco = { tipo: 'Cliente', titulo: 'Faenol', dados: { cliente: 'faenol' } };
    const porVoz = montarMensagemComContexto('Como está?', tela, foco, true);
    expect(porVoz).toContain('Conversa por voz');
    expect(porVoz.endsWith('\n\nComo está?')).toBe(true);
    expect(montarMensagemComContexto('Como está?', tela, foco)).not.toContain('Conversa por voz');
  });
});
