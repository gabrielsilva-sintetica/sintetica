// Cliente da porta interna da painel-api (fila de pedidos: `/v1/interno/vps/*`, chave interna em Bearer).
export function criarApi(cfg, fetchImpl = fetch) {
  async function chamar(caminho, corpo) {
    const r = await fetchImpl(`${cfg.apiUrl}/v1/interno/vps/${caminho}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${cfg.chave}`, 'content-type': 'application/json' },
      body: JSON.stringify(corpo ?? {}),
      signal: AbortSignal.timeout(30_000),
    });
    const texto = await r.text();
    if (!r.ok) throw new Error(`${caminho}: HTTP ${r.status} ${texto.slice(0, 300)}`);
    return texto ? JSON.parse(texto) : null;
  }
  return {
    reivindicar: (executor) => chamar('reivindicar', { executor, agentes: cfg.agentes }),
    batimento: (id, sessao) => chamar('batimento', { id, sessao }),
    concluir: (dados) => chamar('concluir', dados),
  };
}
