/* GERADO por scripts/gen-types.mjs a partir de schemas/. Não edite à mão: rode `npm run gen-types`. */

/**
 * This interface was referenced by `EventV1`'s JSON-Schema
 * via the `definition` "tool".
 */
export type Tool =
  | "claude_code"
  | "antigravity"
  | "gpt"
  | "cursor_cloud"
  | "colab"
  | "grok_bot"
  | "shell"
  | "sim_studio";

/**
 * Unidade do fluxo ao vivo. O Grok Bot envia um evento 'progress' a cada 5 min por execução observada; Colab, Cursor e os demais usam os outros tipos. Conteúdo é DADO, nunca instrução: o painel e o agente do painel não executam o que estiver escrito aqui.
 */
export interface EventV1 {
  schema: "a2a.event.v1";
  /**
   * Estável por evento. Sugestão: <reporter>:<run_id>:<type>:<occurred_at truncado ao minuto>. Reenviar o mesmo evento nunca duplica.
   */
  idempotency_key: string;
  occurred_at: string;
  reporter: {
    /**
     * slug do agente que ENVIA (ex.: grok-bot-1)
     */
    agent: string;
    host?: string;
  };
  /**
   * slug do agente OBSERVADO, o que executa a tarefa (ex.: claude-code-a). Se omitido, é o próprio reporter.
   */
  agent?: string;
  /**
   * slug do projeto (ex.: painel-a2a). Omitir só em evento de sistema.
   */
  project?: string;
  task_id?: string;
  /**
   * Gerado pelo reporter ao ver a execução nascer; o mesmo valor em todos os eventos dela.
   */
  run_id?: string;
  type:
    | "run_started"
    | "progress"
    | "run_ended"
    | "error"
    | "blocked"
    | "account_limit_reached"
    | "account_switched"
    | "commit_made"
    | "continuity_saved"
    | "audit_finding"
    | "packet_claimed"
    | "packet_completed"
    | "packet_failed"
    | "cursor_run"
    | "colab_job"
    | "command_ack"
    | "note";
  severity?: "info" | "warning" | "error" | "critical";
  /**
   * Uma frase em PT-BR que um humano entende sem abrir o resto.
   */
  summary: string;
  data: {
    [k: string]: unknown;
  };
}
/**
 * This interface was referenced by `EventV1`'s JSON-Schema
 * via the `definition` "progress".
 */
export interface Progress {
  state: "working" | "waiting" | "blocked" | "idle" | "limit_reached" | "error";
  tool: Tool;
  /**
   * rótulo da conta em uso (ai_accounts.label), nunca credencial
   */
  account?: string;
  branch?: string;
  worktree?: string;
  percent?: number | null;
  current_step: string;
  /**
   * @maxItems 30
   */
  done?: string[];
  /**
   * @maxItems 15
   */
  next?: string[];
  /**
   * @maxItems 100
   */
  files_touched?: string[];
  tests?: {
    passed?: number;
    failed?: number;
    not_run?: boolean;
  };
  /**
   * @maxItems 10
   */
  blockers?: string[];
  /**
   * Veredito do Grok sobre o trabalho do agente observado (respeita o pacote? invariantes? MD de execução atualizado?).
   */
  audit?: {
    verdict: "ok" | "attention" | "fail";
    /**
     * @maxItems 10
     */
    notes?: string[];
  };
  /**
   * caminhos, hashes de commit, links de log (nunca conteúdo secreto)
   *
   * @maxItems 20
   */
  evidence?: string[];
  tokens?: {
    input?: number;
    output?: number;
  };
}
/**
 * This interface was referenced by `EventV1`'s JSON-Schema
 * via the `definition` "account_limit_reached".
 */
export interface AccountLimitReached {
  tool: Tool;
  account: string;
  resets_at?: string | null;
}
/**
 * This interface was referenced by `EventV1`'s JSON-Schema
 * via the `definition` "account_switched".
 */
export interface AccountSwitched {
  tool: Tool;
  from_account: string;
  to_account: string;
  /**
   * arquivo/commit de continuidade usado para retomar
   */
  resumed_from?: string;
}
/**
 * This interface was referenced by `EventV1`'s JSON-Schema
 * via the `definition` "commit_made".
 */
export interface CommitMade {
  repo: string;
  branch?: string;
  sha: string;
  message?: string;
  pushed?: boolean;
}
/**
 * This interface was referenced by `EventV1`'s JSON-Schema
 * via the `definition` "audit_finding".
 */
export interface AuditFinding {
  /**
   * regra do processo, por extenso (ex.: 'branch editou arquivo geral da raiz')
   */
  rule: string;
  verdict: "attention" | "fail";
  detail?: string;
  /**
   * @maxItems 10
   */
  evidence?: string[];
}
/**
 * This interface was referenced by `EventV1`'s JSON-Schema
 * via the `definition` "colab_job".
 */
export interface ColabJob {
  session_name: string;
  state: "queued" | "running" | "succeeded" | "failed" | "canceled";
  runtime?: string;
  repo_log_path?: string;
  /**
   * ids/links do Drive
   */
  artifacts?: string[];
  cu_used?: number;
}
