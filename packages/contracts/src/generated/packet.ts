/* GERADO por scripts/gen-types.mjs a partir de schemas/. Não edite à mão: rode `npm run gen-types`. */

/**
 * Unidade de troca entre agentes (Standard Process 11_TASK_PACKET). Sem acceptance verificável não se despacha. Critério de sucesso: outra IA executa o packet sem perguntar o que é o projeto.
 */
export interface PacketV1 {
  schema: "a2a.packet.v1";
  code: string;
  /**
   * slug do projeto
   */
  project: string;
  title: string;
  assignee: {
    tool: "claude_code" | "antigravity" | "gpt" | "cursor_cloud" | "colab";
    preferred_account?: string;
    /**
     * por que esta ferramenta (ver contratos/07, tabela de roteamento)
     */
    reason?: string;
  };
  /**
   * ex.: gabrielsilva-sintetica/sintetica
   */
  repo: string;
  branch: string;
  ref_commit: string;
  objective_md: string;
  /**
   * Lista EXATA do que ler antes de agir (regra E7). Nada fora dela.
   *
   * @minItems 1
   */
  read: [string, ...string[]];
  /**
   * @minItems 1
   */
  touch: [string, ...string[]];
  do_not_touch: string[];
  /**
   * O que não pode mudar, por extenso (sem códigos internos de regra).
   */
  invariants: string[];
  /**
   * @minItems 1
   */
  acceptance: [
    {
      id: string;
      check: string;
      verify: "command" | "manual" | "file_exists" | "grep";
      command?: string;
      expected?: string;
    },
    ...{
      id: string;
      check: string;
      verify: "command" | "manual" | "file_exists" | "grep";
      command?: string;
      expected?: string;
    }[],
  ];
  budget_hint: {
    /**
     * scout=Haiku, worker=Sonnet, manager=Opus (no Cursor/Antigravity/GPT: nível equivalente)
     */
    layer: "scout" | "worker" | "manager";
    max_minutes?: number;
    max_usd?: number;
  };
  delegation?: {
    may_delegate_to?: ("cursor_cloud" | "colab")[];
    report_every_minutes?: number;
  };
  rituals?: {
    /**
     * MD de execução criado no ato 1 e atualizado a cada tópico
     */
    execution_md_path?: string;
    close_with_git_state?: boolean;
  };
  depends_on?: string[];
  /**
   * Corpo dual: a versão para leitura humana do mesmo packet.
   */
  body_human_md?: string;
}
