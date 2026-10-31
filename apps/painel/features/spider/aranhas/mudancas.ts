// O que MUDOU de verdade entre duas leituras dos dados: tarefa que trocou de situação ou andou no progresso, nó que ficou preso
// ou voltou. É isso que manda as aranhas ao lugar: elas só "consertam" e "modificam" o que os dados dizem que mudou.
// Fonte única das aranhas (mapa da /spider e galáxia): só pede o mínimo de cada leitura, sem a geometria de quem desenha.

export interface TarefaLida {
  id: string;
  titulo: string;
  responsavel: string | null;
  status: string;
  progresso: number;
}

export interface NoLido {
  id: string;
  nome: string;
  saude: string;
}

export interface Leitura {
  tarefas: ReadonlyMap<string, TarefaLida>;
  nos: ReadonlyMap<string, NoLido>;
}

export interface MudancaDeTarefa {
  tipo: 'tarefa';
  id: string;
  titulo: string;
  responsavel: string | null;
  de: string;
  para: string;
  progressoDe: number;
  progressoPara: number;
}

export interface MudancaDeNo {
  tipo: 'no';
  id: string;
  nome: string;
  de: string;
  para: string;
}

export type Mudanca = MudancaDeTarefa | MudancaDeNo;

/** Quanto o progresso precisa andar (em pontos) para contar como mudança. */
export const PASSO_DE_PROGRESSO = 10;

export function diferencas(antes: Leitura | null, depois: Leitura, limite = 8): Mudanca[] {
  // a primeira leitura não é mudança de nada
  if (!antes || antes.nos.size === 0 || antes.tarefas.size === 0) return [];
  const saida: Mudanca[] = [];
  for (const t of depois.tarefas.values()) {
    const a = antes.tarefas.get(t.id);
    if (!a) continue;
    if (a.status !== t.status || Math.abs(a.progresso - t.progresso) >= PASSO_DE_PROGRESSO) {
      saida.push({ tipo: 'tarefa', id: t.id, titulo: t.titulo, responsavel: t.responsavel, de: a.status, para: t.status, progressoDe: a.progresso, progressoPara: t.progresso });
    }
  }
  for (const n of depois.nos.values()) {
    const a = antes.nos.get(n.id);
    if (a && a.saude !== n.saude) saida.push({ tipo: 'no', id: n.id, nome: n.nome, de: a.saude, para: n.saude });
  }
  return saida.slice(0, limite);
}

/** O que a aranha diz que está fazendo, em palavras, para a mudança. */
export function falaDaObra(m: Mudanca): string {
  const curto = (t: string) => (t.length > 40 ? `${t.slice(0, 39)}…` : t);
  if (m.tipo === 'no') return m.para === 'preso' ? `socorrendo ${m.nome} (ficou preso)` : `soldando o fio de ${m.nome} (voltou a andar)`;
  if (m.para === 'done') return `fechando "${curto(m.titulo)}" (concluída)`;
  if (m.para === 'failed' || m.para === 'blocked') return `escorando "${curto(m.titulo)}" (${m.para === 'failed' ? 'falhou' : 'bloqueada'})`;
  if (m.para === 'running' && m.de !== 'running') return `armando "${curto(m.titulo)}" (começou)`;
  return `avançando "${curto(m.titulo)}" (${m.progressoDe}% → ${m.progressoPara}%)`;
}
