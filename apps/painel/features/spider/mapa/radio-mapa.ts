// O rádio entre as aranhas do mapa. Quem fala é gente real da frota: as transmissões vêm de `lib/radio.ts` (o Grok escreve
// as falas a partir das mensagens e execuções reais; sem elas, a reserva usa a última mensagem de cada agente). Aqui cada
// transmissão vira uma sequência de PULSOS: a cada fala, os anéis de rádio saem de quem fala e o pacote de voz corre até
// quem responde, com o texto da fala num balão.
import type { Transmissao } from '../../../lib/radio';
import type { Pulso } from './desenho';

export const SEGUNDOS_POR_FALA = 6;

const CORES = ['#67e8f9', '#c084fc', '#fcd34d', '#a5b4fc', '#86efac'];

const corDe = (slug: string) => {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return CORES[h % CORES.length]!;
};

/**
 * Os pulsos de uma transmissão, uma fala depois da outra. `para` é o outro lado da conversa: o próximo a falar, ou, na
 * última fala, o anterior. `fallback` diz onde fica quem não tem corpo no mapa (o centro do projeto da rota).
 */
export function pulsosDaTransmissao(t: Transmissao, inicio: number, fallback: string | null = null): Pulso[] {
  const quem = t.falas.map((f) => f.quem.slug || fallback || 'vega');
  return t.falas.map((f, i) => {
    const de = quem[i]!;
    const outro = quem.slice(i + 1).find((s) => s !== de) ?? [...quem.slice(0, i)].reverse().find((s) => s !== de) ?? null;
    return {
      id: `${t.slug}:${t.geradoEm ?? 'reserva'}:${i}`,
      de,
      para: outro,
      inicio: inicio + i * SEGUNDOS_POR_FALA,
      duracao: SEGUNDOS_POR_FALA - 0.4,
      texto: f.texto,
      cor: corDe(de),
    };
  });
}

/** A chave que diz se a transmissão é nova (cada boletim do Grok toca uma vez). */
export const chaveDaTransmissao = (t: Transmissao) => `${t.slug}|${t.geradoEm ?? t.resumo}`;
