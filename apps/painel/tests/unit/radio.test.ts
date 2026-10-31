// Rádio da galáxia: o boletim da rota vira falas curtas com quem fala; sem a rota no ar, a fala sai do dado real do
// agente, encurtada e limpa; a nave conta a conversa real da rota; a voz sempre bate com a língua do texto.
import { describe, expect, it, vi } from 'vitest';
import { instalarApiFalsa } from './helpers/fake-api';

const agente = {
  slug: 'claude-sessao-a',
  nome: 'Sessão A',
  papel: 'hosted',
  execucao: { resumo: 'Gravando a logo da K2CON no planeta' },
  ultimaMensagem: null,
};

async function radio() {
  vi.resetModules();
  return import('../../lib/radio');
}

describe('rádio da galáxia', () => {
  it('mapeia o boletim da rota (falas sem texto saem; texto em inglês junto)', async () => {
    const { mapearTransmissao } = await radio();
    const t = mapearTransmissao({
      slug: 'bot-galaxia',
      gerado_em: '2026-10-30T12:00:00Z',
      proximo_em: '2026-10-30T12:05:00Z',
      resumo: 'Duas peças entregues.',
      falas: [
        { quem: { slug: 'bot-galaxia', nome: 'Galáxia', papel: 'task_bot' }, texto: 'Vega, duas peças prontas.', texto_en: 'Vega, two pieces ready.' },
        { quem: { slug: 'x', nome: 'X' }, texto: '' },
      ],
    });
    expect(t.falas).toHaveLength(1);
    expect(t.falas[0]!.textoEn).toBe('Vega, two pieces ready.');
    expect(t.proximoEm).toBe('2026-10-30T12:05:00Z');
  });

  it('humanizar: primeira frase, sem caminho, código, parênteses nem lista, até ~100 caracteres', async () => {
    const { humanizar } = await radio();
    expect(
      humanizar('Rodada 5 feita (sem Cursor nem Origin). 1) CLI: a2a-cli v1.4.0, num worktree novo /workspace/sintetica-wt/cli-1.4.0'),
    ).toBe('Rodada 5 feita.');
    expect(humanizar('**Pronto**: subi `apps/painel` no commit 3c5c474e e abri o PR')).toBe('Subi no commit e abri o PR');
    expect(
      humanizar('Rodada 7 — Testes da frota: desde ontem à noite testei Cloud Agents do Cursor pela API, pelo navegador e pela CLI local'),
    ).toBe('Desde ontem à noite testei Cloud Agents do Cursor pela API, pelo navegador e pela CLI local');
    expect(humanizar('Rodada 7: desde ontem à noite testei Cloud Agents do Cursor pela API, pelo navegador, pela CLI local e pelo Origin')).toBe(
      'Desde ontem à noite testei Cloud Agents do Cursor pela API, pelo navegador.',
    );
    const longa = humanizar('a '.repeat(50) + 'palavra comprida no fim que passa do limite');
    expect(longa.length).toBeLessThanOrEqual(101);
    expect(longa.endsWith('…')).toBe(true);
  });

  it('busca na rota e guarda até o próximo boletim', async () => {
    const api = instalarApiFalsa([
      {
        caminho: 'radio/bot-galaxia',
        resposta: { slug: 'bot-galaxia', falas: [{ quem: { slug: 'b', nome: 'B' }, texto: 'Câmbio.' }], proximo_em: new Date(Date.now() + 60_000).toISOString() },
      },
    ]);
    const { buscarTransmissao } = await radio();
    const t1 = await buscarTransmissao('bot-galaxia', () => null);
    const t2 = await buscarTransmissao('bot-galaxia', () => null);
    expect(t1?.falas[0]!.texto).toBe('Câmbio.');
    expect(t2).toBe(t1);
    expect(api.chamadas.filter((c) => c.caminho.startsWith('radio/'))).toHaveLength(1);
    expect(api.chamadas[0]!.caminho).toBe('radio/bot-galaxia?minutes=60');
  });

  it('sem a rota (404), o corpo fala a própria execução, curta', async () => {
    instalarApiFalsa([]);
    const { buscarTransmissao, transmissaoDoDado } = await radio();
    const t = await buscarTransmissao(agente.slug, () => transmissaoDoDado(agente));
    expect(t?.falas).toEqual([{ quem: { slug: 'claude-sessao-a', nome: 'Sessão A', papel: 'hosted' }, texto: 'Gravando a logo da K2CON no planeta', textoEn: null }]);
  });

  it('a nave conta a conversa real da rota, do mais antigo ao mais novo, só da janela', async () => {
    instalarApiFalsa([]);
    const { buscarConversaDaRota, transmissaoDaRota } = await radio();
    const agora = Date.parse('2026-10-30T12:00:00Z');
    const agentes = [
      { ...agente, slug: 'a', nome: 'Bot de K2CON', execucao: null, ultimaMensagem: { volta: true, texto: 'Telas do login prontas. Detalhes no PR.', em: '2026-10-30T11:58:00Z' } },
      { ...agente, slug: 'b', nome: 'Revisor', execucao: null, ultimaMensagem: { volta: false, texto: 'Revise o login.', em: '2026-10-30T11:50:00Z' } },
      { ...agente, slug: 'c', nome: 'Velho', execucao: null, ultimaMensagem: { volta: true, texto: 'Coisa de ontem.', em: '2026-10-29T10:00:00Z' } },
    ];
    const t = await buscarConversaDaRota('k2con', () => transmissaoDaRota('k2con', agentes, agora));
    expect(t?.slug).toBe('rota:k2con');
    expect(t?.falas.map((f) => [f.quem.nome, f.texto])).toEqual([
      ['Vega', 'Revise o login.'],
      ['K2CON', 'Telas do login prontas.'],
    ]);
  });

  it('sem execução nem resposta, o canal fica em silêncio', async () => {
    const { transmissaoDoDado } = await radio();
    expect(transmissaoDoDado({ ...agente, execucao: null, ultimaMensagem: { volta: false, texto: 'pedido do Vega' } })).toBeNull();
  });

  it('a voz bate com a língua: português com voz pt; inglês só com o texto em inglês; senão, droide', async () => {
    const { escolherLingua } = await radio();
    const pt = { falas: [{ quem: { slug: 'a', nome: 'A', papel: null }, texto: 'Oi.', textoEn: null }] };
    const bilingue = { falas: [{ quem: { slug: 'a', nome: 'A', papel: null }, texto: 'Oi.', textoEn: 'Hi.' }] };
    expect(escolherLingua(pt, [{ lang: 'pt-BR' }, { lang: 'en-US' }])).toBe('pt');
    expect(escolherLingua(pt, [{ lang: 'en-US' }])).toBe('droide');
    expect(escolherLingua(bilingue, [{ lang: 'en_GB' }])).toBe('en');
    expect(escolherLingua(bilingue, [])).toBe('droide');
  });
});
