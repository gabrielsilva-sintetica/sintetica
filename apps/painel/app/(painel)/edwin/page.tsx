import React, { Suspense } from 'react';
import { EdwinPagina } from '../../../features/edwin/EdwinPagina';

export const metadata = {
  title: 'Edwin | Painel Sintetica',
  description: 'O gravador de bordo: gravações longas, texto e anexos viram tarefas, CRM, propostas e conversas do Vega.',
};

export default function EdwinPage() {
  return (
    <Suspense fallback={null}>
      <EdwinPagina />
    </Suspense>
  );
}
