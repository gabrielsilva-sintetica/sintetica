// Repositório de uma chamada: o que o modelo pediu, ou o padrão. Sem lista de permitidos aqui (decisão do Gabriel,
// 2026-10-28): qualquer repositório que o token da painel-api alcance vale; `AGENTE_REPOS_PERMITIDOS=*` é o padrão.
import type { ToolCtx } from "./tipos.ts";

export const REPO_PADRAO = "gabrielsilva-sintetica/sintetica";

export function repoDaChamada(ctx: Pick<ToolCtx, "config">, repo: string | undefined): string {
  return repo ?? ctx.config.reposPermitidos.find((r) => r !== "*") ?? REPO_PADRAO;
}
