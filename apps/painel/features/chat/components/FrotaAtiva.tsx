'use client';

// O que está ativo agora, separado pelas camadas da frota (Vega, Diretores, Gerentes, Agentes, VMs, Workers), com os
// agentes que a API devolve (GET fleet, ao vivo) e o nome das camadas do Manual de Bordo. Troca o desenho antigo de
// roteamento (nós fixos). A camada que está recebendo o despacho do turno acende.
import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Factory, Plane, RadioTower, Rocket, Sparkles, Sun, type LucideIcon } from 'lucide-react';
import { COR_DA_CAMADA, useManualDeBordo, type Camada } from '../../../lib/camadas';
import { useEmDemonstracao } from '../../../lib/use-demo';
import { useFrota } from '../../agentes/frota/useFrota';
import { NOME_DO_STATUS, NOME_DO_TIPO, haQuanto } from '../../agentes/frota/frota-api';
import { LogoDoAgente } from '../../../components/vega/LogoDoAgente';
import type { AgentTarget } from '../types';
import { CAMADA_DO_ALVO, oQueFazAgora, resumirFrota, type CamadaDaGaveta } from '../lib/frota-ativa';
import f from '../frota.module.css';

const ICONE: Record<Camada, LucideIcon> = { sol: Sun, diretor: RadioTower, gerente: Rocket, agente: Sparkles, fabrica: Factory, worker: Plane };

interface FrotaAtivaProps {
  activeAgent?: AgentTarget | null;
  lastDispatchedAgent?: AgentTarget | null;
  isDispatching?: boolean;
}

export const FrotaAtiva: React.FC<FrotaAtivaProps> = ({ activeAgent = null, lastDispatchedAgent = null, isDispatching = false }) => {
  const demo = useEmDemonstracao();
  const { frota, carregando, erro, recarregar } = useFrota(!demo);
  const { manual } = useManualDeBordo(!demo);
  const camadas = useMemo(() => (frota ? resumirFrota(frota, manual) : []), [frota, manual]);
  const alvo = activeAgent ?? lastDispatchedAgent;
  const camadaDoAlvo = alvo ? CAMADA_DO_ALVO[alvo] : null;
  const [abertas, setAbertas] = useState<Set<Camada>>(() => new Set());
  const alternar = (k: Camada) =>
    setAbertas((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const totalTrabalhando = camadas.reduce((n, k) => n + k.trabalhando, 0);
  const totalNoAr = camadas.reduce((n, k) => n + k.noAr, 0);

  return (
    <section data-testid="frota-ativa" aria-label="Frota ativa agora, por camada" className={f.frota}>
      <div className={f.topo}>
        <span className={f.rotulo}>Frota agora</span>
        {frota ? (
          <span className={f.resumo} data-testid="frota-resumo">
            {totalTrabalhando} trabalhando · {totalNoAr} no ar
          </span>
        ) : null}
        {isDispatching ? <span className={f.despachando}>Despachando…</span> : null}
      </div>

      {demo ? (
        <p className={f.aviso}>Demonstração: a frota real aparece aqui quando o painel está ligado à API.</p>
      ) : carregando && !frota ? (
        <p className={f.aviso} data-testid="frota-carregando">
          Lendo a frota…
        </p>
      ) : erro && !frota ? (
        <p className={f.aviso} data-testid="frota-erro">
          Não consegui ler a frota ({erro}).{' '}
          <button type="button" className={f.link} onClick={recarregar}>
            Tentar de novo
          </button>
        </p>
      ) : (
        <ol className={f.lista}>
          {camadas.map((k) => (
            <LinhaDaCamada
              key={k.camada}
              k={k}
              aberta={abertas.has(k.camada)}
              onAlternar={() => alternar(k.camada)}
              recebendo={camadaDoAlvo === k.camada}
              despachando={isDispatching}
            />
          ))}
        </ol>
      )}
    </section>
  );
};

function LinhaDaCamada({
  k,
  aberta,
  onAlternar,
  recebendo,
  despachando,
}: {
  k: CamadaDaGaveta;
  aberta: boolean;
  onAlternar: () => void;
  recebendo: boolean;
  despachando: boolean;
}) {
  const Icone = ICONE[k.camada];
  const cor = COR_DA_CAMADA[k.camada];
  const trabalhando = k.ativos.filter((a) => a.status === 'busy');
  const mostrados = aberta ? k.ativos : trabalhando;
  const vivo = k.trabalhando > 0;
  const expansivel = k.ativos.length > trabalhando.length;
  return (
    <li
      data-testid={`frota-camada-${k.camada}`}
      data-recebendo={recebendo ? 'sim' : undefined}
      className={`${f.camada} ${recebendo ? f.recebendo : ''}`}
      style={{ ['--cor-da-camada' as string]: cor }}
    >
      <button type="button" className={f.cabeca} onClick={onAlternar} aria-expanded={aberta} disabled={!expansivel}>
        <span className={`${f.icone} ${vivo || (recebendo && despachando) ? f.iconeVivo : ''}`} aria-hidden="true">
          <Icone size={15} />
        </span>
        <span className={f.nomes}>
          <span className={f.nome}>{k.nome}</span>
          {k.narrativa ? <span className={f.legenda}>{k.narrativa}</span> : null}
        </span>
        <span className={f.contagem}>
          {k.total === 0 ? (
            <span className={f.vazia}>nenhum cadastrado</span>
          ) : (
            <>
              <b data-testid={`frota-trabalhando-${k.camada}`}>{k.trabalhando}</b> trab. · <b>{k.noAr}</b> no ar
              {k.comErro > 0 ? <span className={f.erro}> · {k.comErro} com erro</span> : null}
              <span className={f.total}> de {k.total}</span>
            </>
          )}
        </span>
        {expansivel ? aberta ? <ChevronDown size={13} aria-hidden="true" /> : <ChevronRight size={13} aria-hidden="true" /> : <span className={f.seta} />}
      </button>

      {mostrados.length > 0 ? (
        <ul className={f.agentes}>
          {mostrados.map((a) => (
            <li key={a.slug} className={f.agente} data-status={a.status} title={a.descricao ?? undefined}>
              <LogoDoAgente tipo={a.tipo} provedor={a.provedor} tamanho={14} />
              <span className={f.agenteTexto}>
                <span className={f.agenteNome}>{a.nome}</span>
                <span className={f.agenteDetalhe}>
                  {NOME_DO_TIPO[a.tipo] ?? a.tipo} · {NOME_DO_STATUS[a.status]}
                  {oQueFazAgora(a) ? ` · ${oQueFazAgora(a)}` : ''}
                  {a.vistoEm && a.status !== 'busy' ? ` · visto ${haQuanto(a.vistoEm)}` : ''}
                </span>
              </span>
              <span className={f.ponto} aria-hidden="true" />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
