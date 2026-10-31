'use client';

// Ganchos da seção Clientes. Cada um busca pela API e se atualiza sozinho quando chega evento ao vivo `client`
// (o Vega ou o Grok gravou cliente, negócio, atividade ou rotina) ou `task` (tarefa de um projeto do cliente andou).

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { buscarCarteira, buscarCliente, buscarCrm, buscarRotinas, consultaComFiltros, lerFiltrosDoEndereco, opcoesDeFiltro } from './api';
import type { Cliente, ClienteDetalhe, NegocioDoCrm, Rotina } from './types';

/** Refaz a busca em silêncio (sem piscar a tela) quando chega um dos tipos de evento, agrupando rajadas. */
export function useAtualizarAoVivo(refresh: () => void, tipos: string[]) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const agendar = useCallback(() => {
    if (timer.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      refresh();
    }, 500);
  }, [refresh]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useLiveStream({
    onEvent: (ev) => {
      if (tipos.includes(ev.type)) agendar();
    },
    onResync: agendar,
  });
}

export function useCarteira() {
  const r = useResource<Cliente[]>({ load: buscarCarteira });
  useAtualizarAoVivo(r.refresh, ['client', 'task']);
  return r;
}

export function useCliente(slug: string) {
  const load = useCallback((signal: AbortSignal) => buscarCliente(slug, signal), [slug]);
  const r = useResource<ClienteDetalhe>({ load, key: slug });
  useAtualizarAoVivo(r.refresh, ['client', 'task', 'run']);
  return r;
}

export function useCrm() {
  const r = useResource<NegocioDoCrm[]>({ load: buscarCrm });
  useAtualizarAoVivo(r.refresh, ['client']);
  return r;
}

export function useRotinas() {
  const r = useResource<Rotina[]>({ load: buscarRotinas });
  useAtualizarAoVivo(r.refresh, ['client']);
  return r;
}

/**
 * Filtros de cidade e ferramenta da Carteira e do CRM. O valor vive no endereço (`?city=`/`?tool=`), então o link
 * copiado abre filtrado. `unidade` é o que a contagem de cada opção conta (cliente, negócio, empresa).
 * `seletorCidade` e `seletorFerramenta` trazem as props do `Seletor` (menos o `className`, que é de cada tela).
 */
export function useFiltrosDaCarteira(
  itens: { city: string | null; tools: string[] }[],
  unidades: { cidade: [string, string]; ferramenta: [string, string]; rotuloFerramenta: string },
) {
  const router = useRouter();
  const caminho = usePathname();
  const q = useSearchParams();
  const { cidade, ferramenta } = lerFiltrosDoEndereco(q);
  const opcoes = useMemo(() => opcoesDeFiltro(itens), [itens]);

  const gravar = useCallback(
    (c: string, f: string) => {
      const consulta = consultaComFiltros(window.location.search.replace(/^\?/, ''), c, f);
      router.replace(consulta ? `${caminho}?${consulta}` : caminho, { scroll: false });
    },
    [router, caminho],
  );

  const detalhe = (n: number, [um, varios]: [string, string]) => `${n} ${n === 1 ? um : varios}`;
  return {
    cidade,
    ferramenta,
    opcoes,
    limpar: () => gravar('', ''),
    seletorCidade: {
      variante: 'filtro' as const,
      rotulo: 'Filtrar por cidade',
      valor: cidade,
      opcoes: [
        { valor: '', rotulo: 'Todas as cidades' },
        ...opcoes.cidades.map((c) => ({ valor: c.nome, rotulo: c.nome, detalhe: detalhe(c.n, unidades.cidade) })),
      ],
      aoMudar: (v: string) => gravar(v, ferramenta),
    },
    seletorFerramenta: {
      variante: 'filtro' as const,
      rotulo: unidades.rotuloFerramenta,
      valor: ferramenta,
      opcoes: [
        { valor: '', rotulo: 'Todas as ferramentas' },
        ...opcoes.ferramentas.map((f) => ({ valor: f.nome, rotulo: f.nome, detalhe: detalhe(f.n, unidades.ferramenta) })),
      ],
      aoMudar: (v: string) => gravar(cidade, v),
    },
  };
}
