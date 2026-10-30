// Rádio da galáxia: o boletim da rota vira transmissão (falas com quem fala); sem a rota no ar, a transmissão sai do
// dado real do agente (execução ou última resposta), e sem dado nenhum o canal fica em silêncio.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { instalarApiFalsa } from './helpers/fake-api';

const agente = {
  slug: 'claude-sessao-a',
  nome: 'Sessão A',
  papel: 'hosted',
  execucao: { resumo: 'Gravando a logo da K2CON no planeta' },
  ultimaMensagem: null,
  pai: { slug: 'bot-galaxia', nome: 'Bot da galáxia', papel: 'task_bot' },
};

async function radio() {
  vi.resetModules();
  return import('../../lib/radio');
}

describe('rádio da galáxia', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('mapeia o boletim da rota (falas sem texto saem)', async () => {
    const { mapearTransmissao } = await radio();
    const t = mapearTransmissao({
      slug: 'bot-galaxia',
      gerado_em: '2026-10-30T12:00:00Z',
      proximo_em: '2026-10-30T12:05:00Z',
      novidade: true,
      resumo: 'Duas peças entregues.',
      falas: [
        { quem: { slug: 'bot-galaxia', nome: 'Bot da galáxia', papel: 'task_bot' }, texto: 'Estação para Vega, duas peças no casco.' },
        { quem: { slug: 'x', nome: 'X' }, texto: '' },
      ],
      audio_url: null,
    });
    expect(t.falas).toHaveLength(1);
    expect(t.falas[0]!.quem.nome).toBe('Bot da galáxia');
    expect(t.proximoEm).toBe('2026-10-30T12:05:00Z');
  });

  it('busca na rota e guarda até o próximo boletim', async () => {
    const api = instalarApiFalsa([
      { caminho: 'radio/bot-galaxia', resposta: { slug: 'bot-galaxia', resumo: 'ok', falas: [{ quem: { slug: 'b', nome: 'B' }, texto: 'Câmbio.' }], proximo_em: new Date(Date.now() + 60_000).toISOString() } },
    ]);
    const { buscarTransmissao } = await radio();
    const t1 = await buscarTransmissao('bot-galaxia', () => null);
    const t2 = await buscarTransmissao('bot-galaxia', () => null);
    expect(t1?.falas[0]!.texto).toBe('Câmbio.');
    expect(t2).toBe(t1);
    expect(api.chamadas.filter((c) => c.caminho.startsWith('radio/'))).toHaveLength(1);
    expect(api.chamadas[0]!.caminho).toBe('radio/bot-galaxia?minutes=5');
  });

  it('sem a rota (404), fala o dado real do agente para o bot pai', async () => {
    instalarApiFalsa([]);
    const { buscarTransmissao, transmissaoDoDado } = await radio();
    const t = await buscarTransmissao(agente.slug, () => transmissaoDoDado(agente));
    expect(t?.falas[0]!.texto).toBe('Sessão A para Bot da galáxia: Gravando a logo da K2CON no planeta Câmbio.');
    expect(t?.audioUrl).toBeNull();
  });

  it('sem execução nem resposta, o canal fica em silêncio', async () => {
    const { transmissaoDoDado } = await radio();
    expect(transmissaoDoDado({ ...agente, execucao: null, ultimaMensagem: { volta: false, texto: 'pedido do Vega' } })).toBeNull();
  });
});
