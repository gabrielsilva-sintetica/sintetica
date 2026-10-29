/* GERADO por scripts/gen-types.mjs a partir de schemas/. Não edite à mão: rode `npm run gen-types`. */

/**
 * O painel grava o comando; o agente (normalmente o Grok Bot) o recebe chamando a função painel.pull_commands por RPC direto no Supabase (polling de 5 a 10 s; contrato 01b) e responde com painel.ack_command. A porta secundária da API (GET /v1/agent/commands) é opcional e usa as mesmas funções. Só chega ao agente depois de confirmado, quando requires_confirmation = true. O texto de payload é instrução vinda do painel autenticado, nunca de conteúdo lido de eventos ou arquivos.
 */
export interface CommandV1 {
  schema: "a2a.command.v1";
  id: string;
  /**
   * cursor crescente; o agente guarda o último seq recebido
   */
  seq: number;
  created_at: string;
  expires_at?: string | null;
  target: {
    /**
     * slug do agente que recebe (ex.: grok-bot-1)
     */
    agent: string;
    /**
     * execução alvo, quando o comando fala com uma sessão em andamento
     */
    run_id?: string | null;
    /**
     * qual ferramenta, dentro do computador do Grok, executa
     */
    tool?:
      | "claude_code"
      | "antigravity"
      | "gpt"
      | "cursor_cloud"
      | "colab"
      | "shell"
      | "claude_web"
      | "chatgpt_web"
      | "gemini_web"
      | "grok_web"
      | "cloud_vm"
      | "terminal"
      | "grok_bot"
      | "other";
  };
  kind:
    | "start_task"
    | "send_message"
    | "pause"
    | "resume"
    | "stop"
    | "switch_account"
    | "run_colab_job"
    | "delegate_cursor"
    | "sync_repo"
    | "save_continuity";
  payload: {
    [k: string]: unknown;
  };
  created_by?: "human" | "panel_agent";
}
/**
 * This interface was referenced by `CommandV1`'s JSON-Schema
 * via the `definition` "start_task".
 */
export interface StartTask {
  /**
   * o agente busca o Task Packet completo em GET /v1/agent/packets/{code}
   */
  packet_code: string;
  preferred_account?: string;
  note?: string;
}
/**
 * This interface was referenced by `CommandV1`'s JSON-Schema
 * via the `definition` "send_message".
 */
export interface SendMessage {
  /**
   * pré-prompt do painel + a mensagem; é o que o bot lê
   */
  text: string;
  /**
   * frota do Grok: message (levar ao agente em foco), ask (VEGA Chat responde), create_bot (Task Giver cria o bot da tarefa), machine_job (Grok Machine prepara a máquina), self_update (VEGA Retro muda o Vega ou o painel), notice (aviso geral)
   */
  intent?: "message" | "ask" | "create_bot" | "machine_job" | "self_update" | "notice";
  /**
   * agente que o bot deve alcançar dentro dele (chat, sessão, máquina); ausente = o próprio bot
   */
  focus?: {
    agent: string;
    name?: string;
    kind?: string;
    surface?: string;
    provider?: string;
    external_ref?: string;
    account_label?: string;
    project?: string;
  };
  reply_to?: {
    /**
     * conversa do Vega onde a resposta cai (a2a responder)
     */
    thread_id: string;
  };
  /**
   * dados que o Vega manda junto: projeto, repositórios, conexões, contas, packet
   */
  context?: {
    [k: string]: unknown;
  };
}
/**
 * This interface was referenced by `CommandV1`'s JSON-Schema
 * via the `definition` "switch_account".
 */
export interface SwitchAccount {
  to_account: string;
  reason?: string;
}
/**
 * This interface was referenced by `CommandV1`'s JSON-Schema
 * via the `definition` "run_colab_job".
 */
export interface RunColabJob {
  session_name: string;
  runtime?: string;
  /**
   * caminho do script no repositório (nunca código inline)
   */
  script: string;
  repo?: string;
  ref?: string;
  inputs?: string[];
  /**
   * onde o log em MD deve ser salvo no repositório
   */
  log_path?: string;
}
/**
 * This interface was referenced by `CommandV1`'s JSON-Schema
 * via the `definition` "delegate_cursor".
 */
export interface DelegateCursor {
  packet_code: string;
  repo?: string;
  base_branch?: string;
}
/**
 * Corpo de POST /v1/agent/commands/{id}/ack
 *
 * This interface was referenced by `CommandV1`'s JSON-Schema
 * via the `definition` "ack".
 */
export interface Ack {
  status: "acked" | "done" | "failed";
  at: string;
  run_id?: string;
  result?: {
    [k: string]: unknown;
  };
  error?: string;
}
