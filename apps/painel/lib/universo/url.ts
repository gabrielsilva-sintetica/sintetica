/**
 * A URL do Universo depois de uma viagem: `?ambiente=` é o ambiente em que se chegou e `?foco=` é o id do portal
 * atravessado (`projeto:<slug>`, `agente:<slug>`, `empresa:<slug>`). O id do portal é o próprio dado dos dois
 * lados (`portais.ts`): na volta, o mesmo `foco` já aponta o corpo do dado na galáxia, então não se converte.
 * Sem portal (zoom puro para o quadro de tudo), o `foco` sai da URL.
 */
export function urlDoEstado(href: string, ambiente: string, portalId: string | null): string {
  const u = new URL(href);
  u.searchParams.set('ambiente', ambiente);
  if (portalId) u.searchParams.set('foco', portalId);
  else u.searchParams.delete('foco');
  return u.toString();
}
