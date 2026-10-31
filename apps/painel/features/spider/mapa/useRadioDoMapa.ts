'use client';

// As transmissões de rádio que o mapa mostra: o boletim de cada projeto com tarefa em execução (a conversa da rota entre
// quem manda e quem recebe) e o do Vega. Busca de novo a cada 90 s (o `lib/radio` guarda em cache até o próximo boletim) e
// avisa de cada transmissão NOVA, para o mapa soltar os pulsos e tocar o rádio.
import { useEffect, useRef, useState } from 'react';
import type { AgenteDaFrota } from '../../agentes/frota/frota-api';
import { buscarConversaDaRota, buscarTransmissao, transmissaoDaRota, transmissaoDoDado, type Transmissao } from '../../../lib/radio';
import { chaveDaTransmissao } from './radio-mapa';

export interface TransmissaoDoMapa {
  chave: string;
  /** de onde veio: o slug do projeto (rota) ou do corpo */
  origem: string;
  rotulo: string;
  t: Transmissao;
  /** hora em que o mapa viu pela primeira vez */
  visto: number;
}

export function useRadioDoMapa(opts: { ligada: boolean; projetos: { slug: string; nome: string }[]; agentes: AgenteDaFrota[]; aoChegar: (t: TransmissaoDoMapa) => void }) {
  const [lista, setLista] = useState<TransmissaoDoMapa[]>([]);
  const vistas = useRef(new Set<string>());
  const agentesRef = useRef(opts.agentes);
  agentesRef.current = opts.agentes;
  const aoChegarRef = useRef(opts.aoChegar);
  aoChegarRef.current = opts.aoChegar;
  const chaveDosProjetos = opts.projetos.map((p) => p.slug).join(',');

  useEffect(() => {
    if (!opts.ligada) return;
    let vivo = true;
    const rodada = async () => {
      const novas: TransmissaoDoMapa[] = [];
      const agentes = agentesRef.current;
      const tarefas = opts.projetos.slice(0, 6).map(async (p) => {
        const doProjeto = agentes.filter((a) => a.projeto?.slug === p.slug);
        const t = await buscarConversaDaRota(p.slug, () => transmissaoDaRota(p.slug, doProjeto)).catch(() => null);
        return t ? ({ origem: p.slug, rotulo: p.nome, t } as const) : null;
      });
      const vega = buscarTransmissao('vega', () => {
        const a = agentes.find((x) => x.papel === 'vega_chat') ?? agentes[0];
        return a ? transmissaoDoDado(a) : null;
      })
        .then((t) => (t ? ({ origem: 'vega', rotulo: 'Vega', t } as const) : null))
        .catch(() => null);
      for (const r of await Promise.all([...tarefas, vega])) {
        if (!r) continue;
        const chave = chaveDaTransmissao(r.t);
        if (vistas.current.has(chave)) continue;
        vistas.current.add(chave);
        novas.push({ chave, origem: r.origem, rotulo: r.rotulo, t: r.t, visto: Date.now() });
      }
      if (!vivo || !novas.length) return;
      setLista((antes) => [...novas, ...antes].slice(0, 12));
      novas.forEach((n) => aoChegarRef.current(n));
    };
    void rodada();
    const id = window.setInterval(rodada, 90_000);
    return () => {
      vivo = false;
      window.clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.ligada, chaveDosProjetos]);

  return lista;
}
