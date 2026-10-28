// Ícones da esteira e das temperaturas (SVG no traço dos ícones do A6, em public/painel/clientes/icones). Entram
// como máscara, então pegam a cor do texto em volta (currentColor), como os do lucide que substituem.

import React from 'react';
import type { Etapa, Temperatura } from '../types';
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
