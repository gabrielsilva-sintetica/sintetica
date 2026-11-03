// Acordar o Atlas (Fly `sintetica-atlas`, que dorme sem uso): toda execução de qualquer agente chama o /healthz dele
// (regra do Gabriel, 03/11). Chamada curta e sem esperar: o Atlas acordando nunca bloqueia nem derruba o pedido.
export function acordarAtlas(cfg, f = fetch) {
  if (!cfg.atlasUrl) return Promise.resolve(false);
  return f(`${cfg.atlasUrl}/healthz`, { signal: AbortSignal.timeout(8000) }).then((r) => r.ok, () => false);
}
