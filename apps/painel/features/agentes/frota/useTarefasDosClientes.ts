'use client';

// Tarefas em aberto de cada cliente, pelo slug do projeto dele (GET clients, o mesmo da Carteira): a galáxia usa para
// pôr na fila do Task Giver, do que tem mais tarefa para o que tem menos, os clientes que ainda não têm agente. Sem a
// carteira (erro ou ainda carregando) devolve undefined e a galáxia segue o nome, dizendo isso no porquê do planeta.
import { useEffect, useState } from 'react';
import { buscarCarteira } from '../../clientes/api';

const REVISAO_MS = 2 * 60_000;

export function useTarefasDosClientes(ligada = true): Map<string, number> | undefined {
  const [abertas, setAbertas] = useState<Map<string, number>>();

  useEffect(() => {
    if (!ligada) return;
    let vivo = true;
    let corrente: AbortController | null = null;
    const buscar = () => {
      corrente?.abort();
      const c = new AbortController();
      corrente = c;
      buscarCarteira(c.signal)
        .then((clientes) => {
          if (!vivo) return;
          const m = new Map<string, number>();
          for (const cl of clientes) for (const p of cl.projects) m.set(p.slug, cl.tasks.open);
          setAbertas((antes) => (antes && antes.size === m.size && [...m].every(([k, v]) => antes.get(k) === v) ? antes : m));
        })
        .catch(() => {});
    };
    buscar();
    const t = window.setInterval(buscar, REVISAO_MS);
    return () => {
      vivo = false;
      window.clearInterval(t);
      corrente?.abort();
    };
  }, [ligada]);

  return abertas;
}
