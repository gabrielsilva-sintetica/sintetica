import { describe, expect, it } from 'vitest';
import { ApiError, apiList, apiRequest } from '../../lib/http';
import { mockMarcado } from '../../lib/mock-flag';
import { erroDaApi, instalarApiFalsa, redeCaida } from './helpers/fake-api';

async function falha(promessa: Promise<unknown>): Promise<ApiError> {
  return (await promessa.then(
    () => null,
    (e: unknown) => e,
  )) as ApiError;
}

describe('apiRequest', () => {
  it('devolve o JSON da resposta e chama o BFF em /api/<caminho>', async () => {
    const api = instalarApiFalsa([{ caminho: 'projects', resposta: [{ id: 'p1' }] }]);
    const r = await apiRequest<{ id: string }[]>('projects');
    expect(r).toEqual([{ id: 'p1' }]);
    expect(api.chamadas[0]).toMatchObject({ metodo: 'GET', caminho: 'projects' });
  });

  it('envia corpo JSON em POST', async () => {
    const api = instalarApiFalsa([{ metodo: 'POST', caminho: 'tasks/1/move', resposta: { id: '1', status: 'ready' } }]);
    await apiRequest('tasks/1/move', { method: 'POST', json: { status: 'ready' } });
    expect(api.chamadas[0].corpo).toEqual({ status: 'ready' });
  });

  it('erro do servidor vira ApiError com a mensagem do envelope', async () => {
    instalarApiFalsa([{ caminho: 'tasks', ...erroDaApi(502, 'upstream_failed', 'Falha de comunicação com o serviço de retaguarda.') }]);
    const erro = await falha(apiRequest('tasks'));
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.status).toBe(502);
    expect(erro.code).toBe('upstream_failed');
    expect(erro.message).toContain('retaguarda');
  });

  it('queda de rede vira ApiError network, nunca um valor de exemplo', async () => {
    redeCaida();
    const erro = await falha(apiRequest('tasks'));
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.code).toBe('network');
  });

  it('resposta 2xx que não é JSON é erro', async () => {
    instalarApiFalsa([{ caminho: 'agents', resposta: null, corpoCru: '<html>oops</html>' }]);
    await expect(apiRequest('agents')).rejects.toMatchObject({ code: 'invalid_response' });
  });

  it('marca a demonstração quando o BFF devolve X-Painel-Mock: 1', async () => {
    instalarApiFalsa([{ caminho: 'agents', resposta: [], cabecalhos: { 'X-Painel-Mock': '1' } }]);
    expect(mockMarcado()).toBe(false);
    await apiRequest('agents');
    expect(mockMarcado()).toBe(true);
  });
});

describe('apiList', () => {
  it('só aceita lista', async () => {
    instalarApiFalsa([{ caminho: 'runs', resposta: { nao: 'e lista' } }]);
    await expect(apiList('runs')).rejects.toMatchObject({ code: 'invalid_response' });
  });

  it('lista vazia é lista vazia (resposta válida)', async () => {
    instalarApiFalsa([{ caminho: 'runs', resposta: [] }]);
    await expect(apiList('runs')).resolves.toEqual([]);
  });
});
