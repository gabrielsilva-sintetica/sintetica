'use client';

// A base das ligações (ligacoes.ts) com dado real: as conexões da tela /conexoes (cache comum de 20 s), as execuções do
// Spider (`GET spider/execucoes`, 60 s), o dossiê de logs (se a tela ainda não tem) e a teia. Cada fonte falha sozinha:
// sem a rota, a lista fica vazia e as aranhas que dependiam dela ficam em casa (sem log ou sem conexão, não há aranha).
import { useEffect, useMemo, useState } from 'react';
import type { Teia } from '../../../components/spider/spider-api';
import { useEmDemonstracao } from '../../../lib/use-demo';
import { buscarConexoesEmCache } from '../../conexoes/cache-de-conexoes';
import type { ConnectionRecord } from '../../conexoes/types';
import { buscarExecucoes, buscarLogs, buscarReorganizado, type ExecucaoDoSpider, type LogsDoSpider } from '../api';
import type { Reorganizado } from './reorganizado';
import type { AgenteConhecido, BaseDasLigacoes, ConexaoConhecida } from './ligacoes';

export const INTERVALO_DAS_EXECUCOES_MS = 60_000;

export const conexaoConhecida = (c: ConnectionRecord): ConexaoConhecida => ({
  slug: c.slug,
  nome: c.name,
  estado: c.status,
  checadaEm: c.last_check_at ?? null,
  mensagem: c.last_check_result?.message ?? null,
});

/** Monta a base a partir do que a tela tem (puro: o teste usa o mesmo caminho). */
export function montarBase(d: {
  teia: Pick<Teia, 'nos' | 'ronda' | 'cicloEm'> | null;
  logs: LogsDoSpider | null;
  conexoes: readonly ConexaoConhecida[];
  execucoes: readonly ExecucaoDoSpider[];
  projetos?: Iterable<string>;
  reorganizado?: Reorganizado | null;
  agora?: number;
}): BaseDasLigacoes {
  const agentes = new Map<string, AgenteConhecido>();
  for (const n of d.teia?.nos ?? []) agentes.set(n.slug, { slug: n.slug, nome: n.nome, camada: n.camada, status: n.status, ultimoSinal: n.ultimoSinal, saude: n.saude });
  return {
    agentes,
    conexoes: new Map(d.conexoes.map((c) => [c.slug, c])),
    projetos: new Set(d.projetos ?? []),
    logs: d.logs,
    execucoes: d.execucoes,
    ronda: d.teia?.ronda ? { em: d.teia.ronda.em, alerta: d.teia.ronda.alerta, aviso: d.teia.ronda.aviso, info: d.teia.ronda.info, sondas: d.teia.ronda.sondas } : null,
    cicloEm: d.teia?.cicloEm ?? null,
    reorganizado: d.reorganizado ?? null,
    agora: d.agora ?? Date.now(),
  };
}

function usarPeriodico<T>(buscar: (s: AbortSignal) => Promise<T>, intervaloMs: number, ligado: boolean): T | null {
  const [dados, setDados] = useState<T | null>(null);
  useEffect(() => {
    if (!ligado) return;
    let emCurso: AbortController | null = null;
    const rodar = () => {
      emCurso?.abort();
      const c = new AbortController();
      emCurso = c;
      buscar(c.signal)
        .then((d) => {
          if (!c.signal.aborted) setDados(d);
        })
        .catch(() => undefined);
    };
    rodar();
    const t = window.setInterval(rodar, intervaloMs);
    return () => {
      window.clearInterval(t);
      emCurso?.abort();
    };
    // `buscar` é estável nos usos abaixo (funções de módulo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intervaloMs, ligado]);
  return dados;
}

const buscarConexoesDaBase = (s: AbortSignal) => buscarConexoesEmCache(s).then((l) => l.map(conexaoConhecida));
const buscarLogsDaBase = (s: AbortSignal) => buscarLogs(6, s);

/**
 * A base das ligações ao vivo. `logs` vem da tela quando ela já tem o dossiê (`undefined` = busca aqui). `projetos` são os
 * projetos que a tela conhece (planetas da galáxia, clusters do mapa).
 */
export function useBaseDasLigacoes(entrada: { teia: Teia | null; logs?: LogsDoSpider | null; projetos?: Iterable<string>; /** false = não busca `connections` (a tela já busca por conta própria) */ conexoes?: boolean }): BaseDasLigacoes {
  // na demonstração nada vai à API (o dado de exemplo não tem log nem conexão reais: as aranhas ficam em casa)
  const ligado = !useEmDemonstracao();
  const conexoes = usarPeriodico(buscarConexoesDaBase, 60_000, ligado && entrada.conexoes !== false);
  const execucoes = usarPeriodico(buscarExecucoes, INTERVALO_DAS_EXECUCOES_MS, ligado);
  const reorganizado = usarPeriodico(buscarReorganizado, 60_000, ligado);
  const logsBuscados = usarPeriodico(buscarLogsDaBase, 60_000, ligado && entrada.logs === undefined);
  const logs = entrada.logs === undefined ? logsBuscados : entrada.logs;
  const projetosChave = entrada.projetos ? [...entrada.projetos].sort().join('|') : '';
  return useMemo(
    () => montarBase({ teia: entrada.teia, logs, conexoes: conexoes ?? [], execucoes: execucoes ?? [], projetos: projetosChave ? projetosChave.split('|') : [], reorganizado }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entrada.teia, logs, conexoes, execucoes, projetosChave, reorganizado],
  );
}
