'use client';

// Tudo o que a carta comercial precisa, montado a partir dos dados do CRM: a página `/clientes/comercial` e o ambiente do
// `/universo` usam este mesmo gancho (o mesmo dado, o mesmo desenho). Puro por dentro (carta.ts, mundo.ts, radio-comercial.ts).

import { useEffect, useMemo, useState } from 'react';
import { metricasDoComercial, montarCarta, type Formato } from './carta';
import { montarMundoDaCarta } from './mundo';
import { interacoesRecentes, transmissaoDasInteracoes, type Interacao } from './radio-comercial';
import { useComercial } from './useComercial';

/** Relógio da carta: o brilho e os atrasos andam sozinhos (um passo por minuto). */
export function useMinuto(): number {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return agora;
}

export function useCartaComercial(formato: Formato) {
  const agora = useMinuto();
  const dados = useComercial();
  const { deals, clientes, atividades, whatsapp, versoes, pedidos } = dados;

  const metricas = useMemo(() => (deals ? metricasDoComercial(deals, atividades, whatsapp.metricas, agora) : null), [deals, atividades, whatsapp.metricas, agora]);
  const carta = useMemo(
    () => (deals && clientes ? montarCarta({ deals, clientes, atividades, whatsapp: whatsapp.metricas, formato, agora }) : null),
    [deals, clientes, atividades, whatsapp.metricas, formato, agora],
  );
  const mundo = useMemo(
    () => (carta && deals && clientes ? montarMundoDaCarta({ carta, deals, clientes, atividades, versoes, whatsapp: whatsapp.metricas, pedidos, agora }) : null),
    [carta, deals, clientes, atividades, versoes, whatsapp.metricas, pedidos, agora],
  );
  const nomes = useMemo(() => {
    const m = new Map<string, string>();
    clientes?.forEach((c) => m.set(c.slug, c.name));
    deals?.forEach((d) => m.set(d.client.slug, d.client.name));
    return m;
  }, [clientes, deals]);
  const recentes = useMemo(() => interacoesRecentes(atividades, whatsapp.mensagens, nomes, 10), [atividades, whatsapp.mensagens, nomes]);
  const porEmpresa = useMemo(() => {
    const m = new Map<string, Interacao[]>();
    nomes.forEach((_, slug) => m.set(slug, interacoesRecentes(atividades, whatsapp.mensagens, nomes, 6, slug)));
    return m;
  }, [atividades, whatsapp.mensagens, nomes]);
  const canalGeral = useMemo(() => transmissaoDasInteracoes('comercial', recentes), [recentes]);

  return { ...dados, agora, metricas, carta, mundo, recentes, porEmpresa, canalGeral };
}
