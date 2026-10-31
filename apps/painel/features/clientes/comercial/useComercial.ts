'use client';

// Dados da carta comercial: o CRM (negócios), a carteira (clientes), as atividades de cada empresa da rota (a página de
// cada cliente traz a linha do tempo inteira) e o WhatsApp (métricas e últimas mensagens; "ainda não ligado" enquanto
// o backend não publica as rotas). Tudo se refaz em silêncio quando chega evento ao vivo `client`.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveStream } from '../../../lib/use-live-stream';
import { buscarCliente } from '../api';
import { useCarteira, useCrm } from '../hooks';
import { listarPedidos, type PedidoDoEdwin } from '../../edwin/api';
import { buscarProposta, type VersaoDaProposta } from '../proposta/campos';
import type { Atividade } from '../types';
import { buscarMetricasDoWhatsApp, type MetricasDoWhatsApp } from '../whatsapp';
import type { MensagemDoCanal } from './radio-comercial';

export interface WhatsAppDoComercial {
  /** null = ainda buscando; false = a rota não está no ar (ou não respondeu) */
  ligado: boolean | null;
  metricas: MetricasDoWhatsApp | null;
  /** a última mensagem de cada cliente com conversa (para o rádio) */
  mensagens: MensagemDoCanal[];
}

/** Busca em lotes pequenos (a API não precisa de 12 pedidos de uma vez). */
async function emLotes<T, R>(itens: T[], tamanho: number, f: (x: T) => Promise<R>): Promise<PromiseSettledResult<R>[]> {
  const saida: PromiseSettledResult<R>[] = [];
  for (let i = 0; i < itens.length; i += tamanho) saida.push(...(await Promise.allSettled(itens.slice(i, i + tamanho).map(f))));
  return saida;
}

export function useComercial() {
  const crm = useCrm();
  const carteira = useCarteira();
  const [atividades, setAtividades] = useState<Map<string, Atividade[]>>(new Map());
  const [carregandoAtividades, setCarregandoAtividades] = useState(true);
  const [whatsapp, setWhatsapp] = useState<WhatsAppDoComercial>({ ligado: null, metricas: null, mensagens: [] });
  // versões da proposta (só dos negócios em follow-up, em proposta ou ganhos) e pedidos do Edwin: o interior e a equipe da carta
  const [versoes, setVersoes] = useState<Map<string, VersaoDaProposta[]>>(new Map());
  const [pedidos, setPedidos] = useState<PedidoDoEdwin[]>([]);

  // empresas da carta: as da rota (negócios) e as da carteira (clientes ativos)
  const slugs = useMemo(() => {
    const s = new Set<string>();
    crm.data?.forEach((d) => s.add(d.client.slug));
    carteira.data?.filter((c) => c.status === 'active').forEach((c) => s.add(c.slug));
    return [...s].sort();
  }, [crm.data, carteira.data]);
  const chave = slugs.join(',');

  const geracao = useRef(0);
  const buscarAtividades = useCallback(async () => {
    const lista = chave ? chave.split(',') : [];
    const minha = ++geracao.current;
    const r = await emLotes(lista, 4, (slug) => buscarCliente(slug).then((c) => [slug, c.activities] as const));
    if (minha !== geracao.current) return;
    setAtividades((antes) => {
      const novo = new Map(antes);
      r.forEach((x) => {
        if (x.status === 'fulfilled') novo.set(x.value[0], x.value[1]);
      });
      return novo;
    });
    setCarregandoAtividades(false);
  }, [chave]);

  const buscarWhatsapp = useCallback(async () => {
    try {
      const m = await buscarMetricasDoWhatsApp();
      setWhatsapp({
        ligado: m.ligado,
        metricas: m.ligado ? m.dado : null,
        mensagens: m.ligado
          ? m.dado.itens
              .filter((i) => i.last_message?.body && i.last_message.sent_at)
              .map((i) => ({ slug: i.client_slug, author: i.last_message!.author, body: i.last_message!.body, sent_at: i.last_message!.sent_at }))
          : [],
      });
    } catch {
      // erro de rede ou 5xx: fica como estava (a tela diz que o WhatsApp não respondeu, sem inventar nada)
      setWhatsapp((w) => (w.ligado === null ? { ...w, ligado: false } : w));
    }
  }, []);

  // negócios que têm proposta ou contrato por trás
  const comProposta = useMemo(() => (crm.data ?? []).filter((d) => d.outcome === 'won' || (d.outcome === 'open' && (d.stage === 'follow_up' || d.stage === 'proposal'))).map((d) => d.id).sort(), [crm.data]);
  const chaveDeProposta = comProposta.join(',');
  const geracaoDeProposta = useRef(0);
  const buscarVersoes = useCallback(async () => {
    const ids = chaveDeProposta ? chaveDeProposta.split(',') : [];
    const minha = ++geracaoDeProposta.current;
    const r = await emLotes(ids, 4, (id) => buscarProposta(id).then((p) => [id, p.versions] as const));
    if (minha !== geracaoDeProposta.current) return;
    setVersoes((antes) => {
      const novo = new Map(antes);
      r.forEach((x) => {
        if (x.status === 'fulfilled') novo.set(x.value[0], x.value[1]);
      });
      return novo;
    });
  }, [chaveDeProposta]);
  const buscarPedidos = useCallback(async () => {
    try {
      setPedidos(await listarPedidos());
    } catch {
      // sem o Edwin (rota fora do ar): a carta só não mostra o Edwin; nada inventado
    }
  }, []);

  useEffect(() => {
    if (!crm.data || !carteira.data) return;
    void buscarAtividades();
  }, [buscarAtividades, crm.data, carteira.data]);
  useEffect(() => {
    void buscarVersoes();
  }, [buscarVersoes]);
  useEffect(() => {
    void buscarPedidos();
  }, [buscarPedidos]);

  useEffect(() => {
    void buscarWhatsapp();
  }, [buscarWhatsapp]);

  // ao vivo: o Vega ou alguém gravou atividade, negócio ou mensagem; rajadas viram uma busca só
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  useLiveStream({
    onEvent: (ev) => {
      // `whatsapp` ainda não existe no fluxo: entra quando o backend passar a mandar (a mensagem nova chega na hora)
      if (ev.type !== 'client' && (ev.type as string) !== 'whatsapp') return;
      if (timer.current) return;
      timer.current = setTimeout(() => {
        timer.current = null;
        void buscarAtividades();
        void buscarWhatsapp();
        void buscarVersoes();
        void buscarPedidos();
      }, 800);
    },
  });

  return {
    deals: crm.data,
    clientes: carteira.data,
    atividades,
    whatsapp,
    versoes,
    pedidos,
    carregando: crm.loading || carteira.loading,
    carregandoAtividades,
    erro: crm.error ?? carteira.error,
    recarregar: () => {
      crm.reload();
      carteira.reload();
    },
    refresh: () => {
      crm.refresh();
      carteira.refresh();
      void buscarWhatsapp();
    },
  };
}
