// Cache comum do GET connections (galáxia e tela de Conexões): TTL, busca única em voo e invalidação. Sem rede.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { instalarApiFalsa, lista } from './helpers/fake-api';
import { CONEXAO } from './helpers/dados';
import { buscarConexoesEmCache, invalidarConexoes, TTL_DAS_CONEXOES_MS } from '../../features/conexoes/cache-de-conexoes';

beforeEach(() => {
  vi.useFakeTimers();
  invalidarConexoes();
});
afterEach(() => vi.useRealTimers());

describe('cache de conexões', () => {
  it('duas leituras seguidas fazem uma busca só', async () => {
    const api = instalarApiFalsa([lista('connections', [CONEXAO])]);
    const a = await buscarConexoesEmCache();
    const b = await buscarConexoesEmCache();
    expect(api.chamadasPara('connections')).toHaveLength(1);
    expect(b).toBe(a);
  });

  it('leituras ao mesmo tempo dividem a busca em voo', async () => {
    const api = instalarApiFalsa([lista('connections', [CONEXAO])]);
    await Promise.all([buscarConexoesEmCache(), buscarConexoesEmCache()]);
    expect(api.chamadasPara('connections')).toHaveLength(1);
  });

  it('passado o TTL, busca de novo', async () => {
    const api = instalarApiFalsa([lista('connections', [CONEXAO])]);
    await buscarConexoesEmCache();
    vi.advanceTimersByTime(TTL_DAS_CONEXOES_MS + 1);
    await buscarConexoesEmCache();
    expect(api.chamadasPara('connections')).toHaveLength(2);
  });

  it('invalidar força a próxima leitura à API', async () => {
    const api = instalarApiFalsa([lista('connections', [CONEXAO])]);
    await buscarConexoesEmCache();
    invalidarConexoes();
    await buscarConexoesEmCache();
    expect(api.chamadasPara('connections')).toHaveLength(2);
  });

  it('cancelar um chamador não derruba a busca do outro', async () => {
    const api = instalarApiFalsa([lista('connections', [CONEXAO])]);
    const c = new AbortController();
    const cancelada = buscarConexoesEmCache(c.signal);
    const outra = buscarConexoesEmCache();
    c.abort();
    await expect(cancelada).rejects.toMatchObject({ name: 'AbortError' });
    await expect(outra).resolves.toHaveLength(1);
    expect(api.chamadasPara('connections')).toHaveLength(1);
  });
});
