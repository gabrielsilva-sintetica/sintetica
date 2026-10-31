// Ícones da esteira e das temperaturas (SVG no traço dos ícones do A6, em public/painel/clientes/icones) e
// ícones-ilustração das seis ações do Vega e das quatro faixas do Radar do CRM (WebP 512 px com alfa em
// public/clientes/acoes).

import React from 'react';
import type { FaixaDoRadar } from '../api';
import type { AcaoDoVega, Etapa, Temperatura } from '../types';
import estilos from './pecas.module.css';

const ARQUIVO_DA_ETAPA: Record<Etapa, string> = {
  inbound: 'etapa-entrada',
  contacted: 'etapa-em-contato',
  follow_up: 'etapa-follow-up',
  proposal: 'etapa-em-proposta',
  closed: 'etapa-fechado',
};

const ARQUIVO_DA_TEMPERATURA: Record<Temperatura, string> = {
  hot: 'temperatura-quente',
  warm: 'temperatura-morno',
  cold: 'temperatura-frio',
};

export const ARQUIVO_DA_ACAO: Record<AcaoDoVega, string> = {
  pesquisa: 'pesquisa',
  follow_up: 'follow-up',
  reuniao: 'reuniao',
  proposta: 'proposta',
  referencia: 'referencia',
  decisor: 'decisor',
};

export const ARQUIVO_DA_FAIXA: Record<FaixaDoRadar, string> = {
  vencidos: 'vencido',
  parados: 'parado',
  tarefas: 'tarefa-vencida',
  sem_decisor: 'sem-decisor',
};

function IconeDeMascara({ arquivo, tamanho, className }: { arquivo: string; tamanho: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`${estilos.icone} ${className ?? ''}`}
      style={{ ['--icone' as string]: `url(/painel/clientes/icones/${arquivo}.svg)`, width: tamanho, height: tamanho }}
    />
  );
}

export function IconeDaEtapa({ etapa, tamanho = 16, className }: { etapa: Etapa; tamanho?: number; className?: string }) {
  return <IconeDeMascara arquivo={ARQUIVO_DA_ETAPA[etapa]} tamanho={tamanho} className={className} />;
}

export function IconeDaTemperatura({ t, tamanho = 12, className }: { t: Temperatura; tamanho?: number; className?: string }) {
  return <IconeDeMascara arquivo={ARQUIVO_DA_TEMPERATURA[t]} tamanho={tamanho} className={className} />;
}

export function IconeDaAcao({ acao, tamanho = 28, className }: { acao: AcaoDoVega; tamanho?: number; className?: string }) {
  return (
    <img
      src={`/clientes/acoes/${ARQUIVO_DA_ACAO[acao]}.webp`}
      alt=""
      width={tamanho}
      height={tamanho}
      decoding="async"
      aria-hidden="true"
      className={`${estilos.iconeArte} ${className ?? ''}`}
    />
  );
}

export function IconeDaFaixaDoRadar({ faixa, tamanho = 28, className }: { faixa: FaixaDoRadar; tamanho?: number; className?: string }) {
  return (
    <img
      src={`/clientes/acoes/${ARQUIVO_DA_FAIXA[faixa]}.webp`}
      alt=""
      width={tamanho}
      height={tamanho}
      decoding="async"
      aria-hidden="true"
      className={`${estilos.iconeArte} ${className ?? ''}`}
    />
  );
}
