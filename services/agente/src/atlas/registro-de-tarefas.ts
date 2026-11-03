// Registro permanente de tarefas (`painel.registro_tarefas`, contrato 03/11/2026 § 2.2): o Atlas cria e atualiza o tempo
// inteiro cada tarefa (em andamento, parada em algum ponto, finalizada), com os links dos Workers, o MD de continuidade e
// as ligações a run, máquina e VM do Colab. Usa as funções da migration (`registro_tarefa_gravar`, `registro_tarefa_estado`,
// `registro_tarefa_worker_link`, `registro_tarefas_listar`, `atlas_auditar`). A limpeza diária está em `rotinas.ts`.
// Cada gravação do Atlas entra em `painel.atlas_auditoria` (acao `registro`).
import { z } from "zod";
import { chamar, type Banco } from "./banco.ts";

export const ESTADOS = ["em_andamento", "parada", "finalizada"] as const;
export type EstadoDoRegistro = (typeof ESTADOS)[number];

export const WorkerLink = z.strictObject({
  worker: z.string().min(1).max(80),
  url: z.url().max(1000),
  titulo: z.string().max(300).optional(),
  conta_label: z.string().max(80).optional(),
  maquina: z.string().max(120).optional(),
});
export type WorkerLink = z.infer<typeof WorkerLink>;

const campos = {
  task_id: z.uuid(),
  projeto: z.string().min(1).max(120),
  titulo: z.string().min(3).max(300),
  camada: z.enum(["diretor", "gerente", "worker", "industria"]),
  agente_slug: z.string().max(120),
  maquina: z.string().max(120),
  conta_label: z.string().max(80),
  grupo: z.enum(["principal", "secundaria"]),
  run_id: z.uuid(),
  colab_job_id: z.uuid(),
  repo: z.string().max(200),
  branch: z.string().max(200),
  md_continuidade: z.string().max(400),
  worker_links: z.array(WorkerLink).max(50),
  ultimo_ponto: z.string().max(600),
  metadata: z.record(z.string(), z.unknown()),
};
const opcionais = Object.fromEntries(Object.entries(campos).map(([k, v]) => [k, v.optional()])) as { [K in keyof typeof campos]: z.ZodOptional<(typeof campos)[K]> };

/** `id` é texto e estável, escolhido por quem registra (reenviar o mesmo id atualiza); sem id, o banco gera. */
export const NovoRegistro = z.strictObject({ ...opcionais, id: z.string().min(1).max(120).optional(), projeto: campos.projeto, titulo: campos.titulo, camada: campos.camada, estado: z.enum(ESTADOS).default("em_andamento") });
export const MudancaDeRegistro = z.strictObject({ ...opcionais, projeto: campos.projeto.optional(), titulo: campos.titulo.optional() });

export interface Registro {
  id: string;
  projeto: string | null;
  titulo: string;
  estado: EstadoDoRegistro;
  camada: string | null;
  conta_label?: string | null;
  grupo?: string | null;
  agente_slug?: string | null;
  maquina?: string | null;
  colab_job_id?: string | null;
  md_continuidade?: string | null;
  worker_links?: WorkerLink[] | null;
  ultimo_ponto?: string | null;
  repo?: string | null;
  branch?: string | null;
}

export interface Auditoria {
  acao: string;
  alvo?: string;
  registros?: number;
  projetos?: string[];
  detalhes?: Record<string, unknown>;
}

export async function auditar(banco: Banco, a: Auditoria, agora: () => Date = () => new Date()): Promise<void> {
  await chamar(banco, "atlas_auditar", { quando: agora().toISOString(), ator: "atlas", acao: a.acao, alvo: a.alvo ?? null, registros: a.registros ?? 0, projetos: [...new Set(a.projetos ?? [])], detalhes: a.detalhes ?? {} });
}

export async function criarRegistro(banco: Banco, entrada: z.input<typeof NovoRegistro>, agora?: () => Date): Promise<Registro> {
  const e = NovoRegistro.parse(entrada);
  const r = await chamar<Registro>(banco, "registro_tarefa_gravar", e);
  await auditar(banco, { acao: "registro", alvo: `criado:${r.id}`, registros: 1, projetos: e.projeto ? [e.projeto] : [], detalhes: { estado: e.estado, titulo: e.titulo } }, agora);
  return r;
}

/** Muda campos do registro (a função só altera o que vem preenchido). Estado: use `marcar*`. */
export async function atualizarRegistro(banco: Banco, id: string, mudanca: z.input<typeof MudancaDeRegistro>, agora?: () => Date): Promise<Registro> {
  const m = MudancaDeRegistro.parse(mudanca);
  const r = await chamar<Registro>(banco, "registro_tarefa_gravar", { ...m, id });
  await auditar(banco, { acao: "registro", alvo: `atualizado:${id}`, registros: 1, projetos: r.projeto ? [r.projeto] : [], detalhes: { campos: Object.keys(m) } }, agora);
  return r;
}

async function mudarEstado(banco: Banco, id: string, estado: EstadoDoRegistro, ultimoPonto: string | undefined, agora?: () => Date): Promise<Registro> {
  const r = await chamar<Registro>(banco, "registro_tarefa_estado", { id, estado, ...(ultimoPonto ? { ultimo_ponto: ultimoPonto } : {}) });
  await auditar(banco, { acao: "registro", alvo: `${estado}:${id}`, registros: 1, projetos: r.projeto ? [r.projeto] : [], detalhes: { estado, ...(ultimoPonto ? { ultimo_ponto: ultimoPonto } : {}) } }, agora);
  return r;
}
export const marcarFinalizada = (banco: Banco, id: string, agora?: () => Date) => mudarEstado(banco, id, "finalizada", undefined, agora);
/** Parada em algum ponto: o `ultimo_ponto` é o que a próxima máquina lê para continuar. */
export const marcarParada = (banco: Banco, id: string, ultimoPonto: string, agora?: () => Date) => mudarEstado(banco, id, "parada", ultimoPonto, agora);
export const marcarEmAndamento = (banco: Banco, id: string, ultimoPonto?: string, agora?: () => Date) => mudarEstado(banco, id, "em_andamento", ultimoPonto, agora);

/** Soma o link de um Worker (a função troca o de mesma URL; também vira `external_ref` do agente, se `agente_slug`). */
export async function anexarLinkDeWorker(banco: Banco, id: string, link: WorkerLink, agenteSlug?: string, agora?: () => Date): Promise<Registro> {
  const l = WorkerLink.parse(link);
  const r = await chamar<Registro>(banco, "registro_tarefa_worker_link", { id, ...l, ...(agenteSlug ? { agente_slug: agenteSlug } : {}) });
  await auditar(banco, { acao: "registro", alvo: `link_de_worker:${id}`, registros: 1, projetos: r.projeto ? [r.projeto] : [], detalhes: { worker: l.worker, url: l.url } }, agora);
  return r;
}

export const ligarA = (banco: Banco, id: string, lig: { run_id?: string; colab_job_id?: string; maquina?: string; task_id?: string }, agora?: () => Date) => atualizarRegistro(banco, id, lig, agora);

export async function listarRegistros(banco: Banco, filtro: { estado?: EstadoDoRegistro; conta_label?: string; projeto?: string } = {}): Promise<Registro[]> {
  return chamar<Registro[]>(banco, "registro_tarefas_listar", { ...filtro, limit: 1000 });
}
/** Em andamento e paradas (a função filtra um estado por vez). */
export async function listarAbertos(banco: Banco, filtro: { conta_label?: string } = {}): Promise<Registro[]> {
  const [a, b] = await Promise.all([listarRegistros(banco, { ...filtro, estado: "em_andamento" }), listarRegistros(banco, { ...filtro, estado: "parada" })]);
  return [...a, ...b];
}

/** O que o Atlas responde a "qual é o estado do registro": contagens e as abertas, sem inventar nada. */
export async function estadoDoRegistro(banco: Banco): Promise<{ total: number; por_estado: Record<string, number>; abertas: Pick<Registro, "id" | "projeto" | "titulo" | "estado" | "conta_label" | "grupo" | "ultimo_ponto">[] }> {
  const todos = await listarRegistros(banco);
  const por_estado: Record<string, number> = {};
  for (const r of todos) por_estado[r.estado] = (por_estado[r.estado] ?? 0) + 1;
  return {
    total: todos.length,
    por_estado,
    abertas: todos.filter((r) => r.estado !== "finalizada").map(({ id, projeto, titulo, estado, conta_label, grupo, ultimo_ponto }) => ({ id, projeto, titulo, estado, conta_label, grupo, ultimo_ponto })),
  };
}
