'use client';

// Os adaptadores dos ambientes que o Universo hospeda. O mapa do Spider já fala o contrato (forwardRef com `AmbienteHandle`,
// `embutida` e `aoViajarPara`); a galáxia expõe o mesmo contrato pelo chat da galáxia (docs/integracoes/universo.md §3).
// Este arquivo é o único lugar que importa a galáxia, para o resto do Universo não depender do desenho dela.
import React from 'react';
import { GalaxiaDaFrota } from '../agentes/frota/GalaxiaDaFrota';
import type { Frota } from '../agentes/frota/frota-api';
import type { AmbienteHandle, ChaveDeDado } from '../../lib/universo/tipos';

export interface PropsDaGalaxiaNoUniverso {
  frota: Frota;
  /** dentro do /universo: sem cabeçalho de página nem tela cheia própria */
  embutida?: boolean;
  /** "Ver no mapa do Spider" viaja pelo portal do dado em vez de trocar de página */
  aoViajarPara?: (chave: ChaveDeDado) => void;
}

export const AmbienteGalaxia = GalaxiaDaFrota as unknown as React.ForwardRefExoticComponent<PropsDaGalaxiaNoUniverso & React.RefAttributes<AmbienteHandle>>;
