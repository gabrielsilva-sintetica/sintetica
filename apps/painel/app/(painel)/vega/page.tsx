import type { Metadata } from 'next';
import { VegaPagina } from './vega-pagina';

export const metadata: Metadata = {
  title: 'Vega',
  description: 'O agente do painel: símbolo, estados, reações, camada garra e preferências.',
};

export default function Page() {
  return <VegaPagina />;
}
