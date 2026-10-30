'use client';

// Placar da velocidade na página inicial: entrega de tarefas e demandas (lead time e ciclo), execução dos agentes
// (duração e quantas agora), packets (despacho até alguém pegar, e até terminar) e o ritmo por dia. Tudo de
// GET metrics/speed; sem amostra a tela diz isso. Mesma linguagem do Centro de comando: rótulo [NN · Seção] e números
// grandes, no tema da galáxia.
import React from 'react';
import { Skeleton } from '@painel/ui';
import { IconeDaPeca } from '../../components/pecas/IconeDaPeca';
import { NOME_DO_TIPO } from '../agentes/frota/frota-api';
import { duracao, type Velocidade } from './velocidade';
import e from './inicio.module.css';

function Numero({ rotulo, valor, nota, icone }: { rotulo: string; valor: string; nota?: string; icone?: string }) {
  const vazio = valor === 'sem amostra';
  return (
    <div className={e.numero} data-vazio={vazio}>
      <span className={e.numeroRotulo}>
        {icone ? <IconeDaPeca id={icone} tamanho={14} /> : null}
        {rotulo}
      </span>
      <strong className={e.numeroValor}>{valor}</strong>
      {nota ? <span className={e.numeroNota}>{nota}</span> : null}
    </div>
  );
}

/** Barras do ritmo de entrega por dia (o número de cada dia está no título da barra e na legenda). */
function Ritmo({ dias }: { dias: Velocidade['tarefas']['porDia'] }) {
  if (dias.length === 0) return null;
  const max = Math.max(1, ...dias.map((d) => d.entregues));
  return (
    <div className={e.ritmo} role="img" aria-label={`Tarefas entregues por dia: ${dias.map((d) => `${d.dia} ${d.entregues}`).join(', ')}`}>
      {dias.map((d) => (
        <span key={d.dia} className={e.ritmoBarra} style={{ height: `${Math.max(6, (d.entregues / max) * 100)}%` }} title={`${d.dia}: ${d.entregues} entregue${d.entregues === 1 ? '' : 's'} · lead ${duracao(d.leadP50)}`} />
      ))}
    </div>
  );
}

export function PainelDeVelocidade({
  velocidade,
  carregando,
  erro,
  semRota = false,
}: {
  velocidade: Velocidade | null;
  carregando: boolean;
  erro: string | null;
  /** a painel-api ainda não publicou GET metrics/speed */
  semRota?: boolean;
}) {
  if (carregando && !velocidade) {
    return (
      <section className={e.velocidade} aria-busy="true">
        <Skeleton height={140} />
      </section>
    );
  }
  if (!velocidade) {
    return (
      <section className={e.velocidade}>
        <p className={e.rotulo}>[02 · Velocidade]</p>
        <p className={e.aviso}>
          {semRota
            ? 'A medição de velocidade entra assim que a painel-api publicar a rota metrics/speed (tempos de tarefas, execuções e packets que o Grok registra).'
            : `A medição de velocidade não respondeu agora${erro ? `: ${erro}` : ''}. A galáxia segue ao vivo.`}
        </p>
      </section>
    );
  }
  const v = velocidade;
  const ferramentas = [...v.execucoes.porFerramenta].sort((a, b) => b.terminadas - a.terminadas).slice(0, 4);
  return (
    <section className={e.velocidade} aria-label="Velocidade de execução e de entrega">
      <p className={e.rotulo}>
        [02 · Velocidade]<span className={e.rotuloDim}>últimos {v.janelaDias} dias</span>
      </p>
      <div className={e.placar}>
        <Numero icone="planeta-1" rotulo="Entrega de tarefa" valor={duracao(v.tarefas.leadP50)} nota={`mediana do pedido à entrega · 9 em 10 até ${duracao(v.tarefas.leadP90)}`} />
        <Numero icone="estacao" rotulo="Ciclo de trabalho" valor={duracao(v.tarefas.cicloP50)} nota="mediana do início à entrega" />
        <Numero icone="satelite" rotulo="Execução de agente" valor={duracao(v.execucoes.duracaoP50)} nota={`mediana por execução · ${v.execucoes.ativasAgora} rodando agora${v.execucoes.esquecidas ? ` · ${v.execucoes.esquecidas} esquecida${v.execucoes.esquecidas === 1 ? '' : 's'} (sem sinal há 12 h)` : ''}`} />
        <Numero icone="nave" rotulo="Packet até alguém pegar" valor={duracao(v.packets.despachoAteClaimP50)} nota={`e até terminar: ${duracao(v.packets.claimAteFimP50)}`} />
        <Numero icone="estacao-vega" rotulo="Entrega de demanda" valor={duracao(v.demandas.leadP50)} nota={`${v.demandas.entregues} demanda${v.demandas.entregues === 1 ? '' : 's'} entregue${v.demandas.entregues === 1 ? '' : 's'}`} />
      </div>
      <div className={e.rodapeVelocidade}>
        <div className={e.bloco}>
          <span className={e.blocoTitulo}>
            {v.tarefas.entregues} tarefa{v.tarefas.entregues === 1 ? '' : 's'} entregue{v.tarefas.entregues === 1 ? '' : 's'} · {v.tarefas.emAndamento} em andamento
            {v.tarefas.importadas ? ` · ${v.tarefas.importadas} importada${v.tarefas.importadas === 1 ? '' : 's'} já pronta${v.tarefas.importadas === 1 ? '' : 's'} (fora da conta)` : ''}
          </span>
          <Ritmo dias={v.tarefas.porDia} />
        </div>
        {ferramentas.length ? (
          <ul className={e.ferramentas} aria-label="Duração mediana por ferramenta">
            {ferramentas.map((f) => (
              <li key={f.ferramenta}>
                <span>{NOME_DO_TIPO[f.ferramenta] ?? f.ferramenta}</span>
                <strong>{duracao(f.duracaoP50)}</strong>
                <em>{f.terminadas} exec.</em>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
