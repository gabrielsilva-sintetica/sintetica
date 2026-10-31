// `viajar({de, para, foco})`: o evento único de viagem. Quem cruza um portal ou clica em "Viajar para…" chama
// `viajar`; o `ViagemDoShell` (montado no layout) toca a dobra, navega no ponto de maior velocidade e avisa os ouvintes.

import { type AmbienteId, ambienteDaRota, rotaDoAmbiente } from './ambientes';

export interface PedidoDeViagem {
  /** Ambiente de origem; omitido, vem da rota atual. */
  de?: AmbienteId;
  para: AmbienteId;
  foco?: string | null;
  /** Rota explícita (ganha de `para`+`foco`), para destinos que não são ambiente. */
  rota?: string;
}

export type FaseDaViagem = 'parada' | 'partida' | 'cruzeiro' | 'chegada';

export interface EstadoDaViagem {
  fase: FaseDaViagem;
  de: AmbienteId | null;
  para: AmbienteId | null;
  foco: string | null;
}

type Navegador = (rota: string) => Promise<void>;
type Ouvinte = (estado: EstadoDaViagem) => void;

const PARADA: EstadoDaViagem = { fase: 'parada', de: null, para: null, foco: null };
let estado: EstadoDaViagem = PARADA;
let navegador: Navegador | null = null;
let cena: ((p: Omit<PedidoDeViagem, 'de'> & { rota: string; de: AmbienteId | null }) => Promise<void>) | null = null;
const ouvintes = new Set<Ouvinte>();

export function estadoDaViagem(): EstadoDaViagem {
  return estado;
}

export function viagemAtiva(): boolean {
  return estado.fase !== 'parada';
}

export function definirEstado(novo: EstadoDaViagem): void {
  estado = novo;
  ouvintes.forEach((o) => o(estado));
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('sintetica:viagem', { detail: estado }));
}

/** Ouve cada mudança de fase (partida, cruzeiro, chegada, parada). Devolve quem cancela. */
export function aoViajar(ouvinte: Ouvinte): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

/** O shell registra aqui como navegar (router.push) e como encenar a viagem. */
export function registrarViagem(nav: Navegador, encenar: NonNullable<typeof cena>): () => void {
  navegador = nav;
  cena = encenar;
  return () => {
    if (navegador === nav) navegador = null;
    if (cena === encenar) cena = null;
  };
}

export async function navegarPelaCamada(rota: string): Promise<void> {
  if (navegador) await navegador(rota);
  else if (typeof window !== 'undefined') window.location.assign(rota);
}

/** Viaja de A para B. Sem o shell montado (ou durante outra viagem), navega direto. */
export async function viajar(pedido: PedidoDeViagem): Promise<void> {
  const rota = pedido.rota ?? rotaDoAmbiente(pedido.para, pedido.foco);
  if (viagemAtiva()) return;
  const de = pedido.de ?? (typeof window !== 'undefined' ? (ambienteDaRota(window.location.pathname)?.id ?? null) : null);
  if (!cena) return navegarPelaCamada(rota);
  await cena({ ...pedido, rota, de });
}
