// Registro permanente de tarefas (`painel.registro_tarefas`, contrato 03/11/2026 § 2.2): o Atlas cria e atualiza o tempo
// inteiro cada tarefa (em andamento, parada em algum ponto, finalizada), com os links dos Workers, o MD de continuidade e
// as ligações a run, máquina e VM do Colab. A limpeza diária das finalizadas está em `rotinas.ts`. Tudo o que o Atlas faz
// aqui entra em `painel.atlas_auditoria` (acao `registro`).
import { z } from "zod";
import type { Banco } from "./banco.ts";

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

export const NovoRegistro = z.strictObject({ ...opcionais, projeto: campos.projeto, titulo: campos.titulo, camada: campos.camada, estado: z.enum(ESTADOS).default("em_andamento") });
export const MudancaDeRegistro = z.strictObject({ ...opcionais, projeto: campos.projeto.optional(), estado: z.enum(ESTADOS).optional() });

export interface Registro {
  id: string;
  projeto: string;
  titulo: string;
  estado: EstadoDoRegistro;
  camada: string;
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
  await banco.inserir("atlas_auditoria", {
    quando: agora().toISOString(),
    ator: "atlas",
    acao: a.acao,
    alvo: a.alvo ?? null,
    registros: a.registros ?? 0,
    projetos: [...new Set(a.projetos ?? [])],
    detalhes: a.detalhes ?? {},
  });
}

export async function criarRegistro(banco: Banco, entrada: z.input<typeof NovoRegistro>, agora: () => Date = () => new Date()): Promise<Registro> {
  const e = NovoRegistro.parse(entrada);
  const r = await banco.inserir<Registro>("registro_tarefas", { ...e, ...(e.estado === "finalizada" ? { finalizada_em: agora().toISOString() } : {}) });
  await auditar(banco, { acao: "registro", alvo: `criado:${r.id}`, registros: 1, projetos: [e.projeto], detalhes: { estado: e.estado, titulo: e.titulo } }, agora);
  return r;
}

export async function atualizarRegistro(banco: Banco, id: string, mudanca: z.input<typeof MudancaDeRegistro>, agora: () => Date = () => new Date()): Promise<Registro> {
  const m = MudancaDeRegistro.parse(mudanca);
  const corpo: Record<string, unknown> = { ...m, atualizado_em: agora().toISOString() };
  if (m.estado === "finalizada") corpo["finalizada_em"] = agora().toISOString();
  else if (m.estado) corpo["finalizada_em"] = null;
  const r = (await banco.atualizar<Registro>("registro_tarefas", `id=eq.${id}`, corpo))[0];
  if (!r) throw new Error(`registro ${id} não existe`);
  await auditar(banco, { acao: "registro", alvo: `atualizado:${id}`, registros: 1, projetos: [r.projeto], detalhes: { campos: Object.keys(m), ...(m.estado ? { estado: m.estado } : {}) } }, agora);
  return r;
}

export const marcarFinalizada = (banco: Banco, id: string, agora?: () => Date) => atualizarRegistro(banco, id, { estado: "finalizada" }, agora);
/** Parada em algum ponto: o `ultimo_ponto` é o que a próxima máquina lê para continuar. */
export const marcarParada = (banco: Banco, id: string, ultimoPonto: string, agora?: () => Date) => atualizarRegistro(banco, id, { estado: "parada", ultimo_ponto: ultimoPonto }, agora);
export const marcarEmAndamento = (banco: Banco, id: string, agora?: () => Date) => atualizarRegistro(banco, id, { estado: "em_andamento" }, agora);

/** Soma o link de um Worker (sem duplicar a mesma URL) para a próxima máquina reabrir o mesmo chat. */
export async function anexarLinkDeWorker(banco: Banco, id: string, link: WorkerLink, agora?: () => Date): Promise<Registro> {
  const l = WorkerLink.parse(link);
  const atual = (await banco.ler<Registro>("registro_tarefas", `id=eq.${id}&select=id,worker_links`))[0];
  if (!atual) throw new Error(`registro ${id} não existe`);
  const lista = (atual.worker_links ?? []).filter((w) => w.url !== l.url);
  return atualizarRegistro(banco, id, { worker_links: [...lista, l] }, agora);
}

export const ligarA = (banco: Banco, id: string, lig: { run_id?: string; colab_job_id?: string; maquina?: string; task_id?: string }, agora?: () => Date) => atualizarRegistro(banco, id, lig, agora);

export async function listarRegistros(banco: Banco, estado?: EstadoDoRegistro | EstadoDoRegistro[]): Promise<Registro[]> {
  const filtro = estado ? `&estado=in.(${[estado].flat().join(",")})` : "";
  return banco.ler<Registro>("registro_tarefas", `select=*&order=atualizado_em.desc${filtro}`);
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
