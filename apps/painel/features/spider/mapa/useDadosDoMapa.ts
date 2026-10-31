'use client';

// Os dados que o mapa do Spider junta além da teia e dos logs: TODAS as tarefas (`GET tasks`, a mesma lista do quadro de
// tarefas) e a carteira de empresas com os projetos de cada uma (`GET clients`). Cada fonte falha sozinha.
import { useEffect, useMemo, useState } from 'react';
import { buscarTarefas } from '../../tarefas/api';
import { buscarCarteira } from '../../clientes/api';
import type { EmpresaDeEntrada, TarefaDeEntrada } from './mundo';

export function useDadosDoMapa(ligada: boolean) {
  const [tarefas, setTarefas] = useState<TarefaDeEntrada[] | null>(null);
  const [empresas, setEmpresas] = useState<EmpresaDeEntrada[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!ligada) return;
    let vivo = true;
    let c: AbortController | null = null;
    const buscar = () => {
      c?.abort();
      const ctl = new AbortController();
      c = ctl;
      buscarTarefas(ctl.signal)
        .then((r) => {
          if (!vivo || ctl.signal.aborted) return;
          setTarefas(
            r.tasks.map((t) => ({ id: t.id, titulo: t.title, status: t.status, prioridade: t.priority, progresso: t.progress, projeto: t.project_slug, responsavel: t.assignee_agent_slug, atualizadoEm: t.updated_at })),
          );
          setErro(null);
        })
        .catch((e) => {
          if (vivo && !ctl.signal.aborted) setErro(e instanceof Error ? e.message : 'Não deu para ler as tarefas.');
        });
    };
    buscar();
    const t = window.setInterval(buscar, 30_000);
    return () => {
      vivo = false;
      window.clearInterval(t);
      c?.abort();
    };
  }, [ligada]);

  useEffect(() => {
    if (!ligada) return;
    let vivo = true;
    let c: AbortController | null = null;
    const buscar = () => {
      c?.abort();
      const ctl = new AbortController();
      c = ctl;
      buscarCarteira(ctl.signal)
        .then((r) => {
          if (!vivo || ctl.signal.aborted) return;
          setEmpresas(r.map((e) => ({ slug: e.slug, nome: e.name, status: e.status, projetos: e.projects.map((p) => ({ slug: p.slug, nome: p.name })) })));
        })
        .catch(() => {});
    };
    buscar();
    const t = window.setInterval(buscar, 120_000);
    return () => {
      vivo = false;
      window.clearInterval(t);
      c?.abort();
    };
  }, [ligada]);

  return useMemo(() => ({ tarefas, empresas, erro }), [tarefas, empresas, erro]);
}
