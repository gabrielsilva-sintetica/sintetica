// Acordar o Atlas (Fly `sintetica-atlas`, que dorme sem uso): todo turno do agente chama o /healthz dele (regra do Gabriel,
// 03/11: toda execução de qualquer agente acorda o Atlas). Chamada curta, sem esperar e no máximo uma por minuto.
// `ATLAS_URL` vazio desliga; sem a variável vale o endereço do Fly.
const URL_PADRAO = "https://sintetica-atlas.fly.dev";
let ultima = 0;

export function acordarAtlas(env: Record<string, string | undefined> = process.env, f: typeof fetch = fetch, agora: () => number = Date.now): void {
  const url = (env["ATLAS_URL"] ?? URL_PADRAO).replace(/\/+$/, "");
  if (!url || env["NODE_TEST_CONTEXT"] || agora() - ultima < 60_000) return; // nos testes do agente ninguém chama a rede
  ultima = agora();
  f(`${url}/healthz`, { signal: AbortSignal.timeout(8000) }).catch(() => undefined);
}

/** Só para teste. */
export const esquecerUltimaChamada = () => {
  ultima = 0;
};
