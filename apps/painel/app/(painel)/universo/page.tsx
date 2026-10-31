import React, { Suspense } from 'react';
import { UniversoPagina } from '../../../features/universo/UniversoPagina';

export const metadata = {
  title: 'Universo | Painel Sintetica',
  description: 'Os ambientes criativos do painel num só mundo: a galáxia da frota e o mapa do Spider, ligados por portais reais.',
};

export default function UniversoPage() {
  return (
    <Suspense fallback={null}>
      <UniversoPagina />
    </Suspense>
  );
}
