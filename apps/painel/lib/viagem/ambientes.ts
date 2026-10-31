// Os ambientes criativos do painel e como se viaja entre eles. É o contrato com o chat do Universo: quando o motor
// do `/universo` existir, ele só troca `pronto` para true e passa a usar `viajar` para cruzar portais.

export type AmbienteId = 'galaxia' | 'spider' | 'universo';

export interface Ambiente {
  id: AmbienteId;
  nome: string;
  rota: string;
  /** Cor da luz do ambiente (a dobra mistura a do que sai com a do que chega). */
  cor: [number, number, number];
  /** Alt + tecla: viaja direto para ele. */
  tecla: string;
  /** Aparece no HUD só quando a rota existe. */
  pronto: boolean;
  som: 'ambienteGalaxia' | 'ambienteSpider' | 'ambienteUniverso';
}

export const AMBIENTES: readonly Ambiente[] = [
  { id: 'galaxia', nome: 'Galáxia', rota: '/', cor: [168, 120, 255], tecla: '1', pronto: true, som: 'ambienteGalaxia' },
  { id: 'spider', nome: 'Mapa do Spider', rota: '/spider', cor: [90, 230, 255], tecla: '2', pronto: true, som: 'ambienteSpider' },
  { id: 'universo', nome: 'Universo', rota: '/universo', cor: [255, 190, 110], tecla: '3', pronto: false, som: 'ambienteUniverso' },
];

export function ambienteDe(id: AmbienteId): Ambiente {
  return AMBIENTES.find((a) => a.id === id) ?? AMBIENTES[0];
}

/** Qual ambiente é dono de uma rota (null fora dos ambientes criativos). */
export function ambienteDaRota(caminho: string): Ambiente | null {
  const limpo = caminho.split('?')[0].replace(/\/+$/, '') || '/';
  return AMBIENTES.find((a) => a.rota === limpo || (a.rota !== '/' && limpo.startsWith(`${a.rota}/`))) ?? null;
}

/** O endereço de um ambiente com o foco (`?foco=<chave>`: planeta, estação, agente, projeto ou empresa). */
export function rotaDoAmbiente(id: AmbienteId, foco?: string | null): string {
  const a = ambienteDe(id);
  return foco ? `${a.rota}?foco=${encodeURIComponent(foco)}` : a.rota;
}
