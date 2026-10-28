/* GERADO por scripts/gen-types.mjs a partir de schemas/. Não edite à mão: rode `npm run gen-types`. */

/**
 * Todo MD de sessão/execução/log vai para o repositório (Git) E uma versão estruturada deste contrato vai para o painel, para que outro agente retome o trabalho (ex.: troca de conta quando o limite de 5 horas estoura). Quem salva é o Grok Bot, mesmo quando o autor do MD foi o Claude Code. Segredos nunca entram.
 */
export interface ContinuityV1 {
  schema: "a2a.continuity.v1";
  project: string;
  repo: string;
  path: string;
  kind: "session_md" | "execution_md" | "ritual" | "log" | "colab_log" | "report";
  commit_sha?: string;
  /**
   * sha256 do conteúdo do MD
   */
  content_hash: string;
  /**
   * slug do agente que enviou
   */
  saved_by: string;
  /**
   * agente/ferramenta que escreveu o MD, se diferente
   */
  authored_by?: string;
  content_md?: string;
  structured: {
    summary: string;
    done?: string[];
    in_progress?: string[];
    /**
     * o que NÃO foi feito, com o motivo
     */
    not_done?: string[];
    /**
     * ato seguinte explícito; sem isso a sessão conta como abandonada
     */
    next_act: string;
    decisions?: string[];
    risks?: string[];
    key_files?: string[];
    /**
     * linha de estado do Git no momento (branch, limpo/sujo, à frente/atrás)
     */
    git_state?: string;
  };
}
