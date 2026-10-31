// `viajar({de, para, foco})`: o evento único de viagem. Quem cruza um portal ou clica em "Viajar para…" chama
// `viajar`; o `ViagemDoShell` (montado no layout) toca a dobra, navega no ponto de maior velocidade e avisa os ouvintes.

import { type AmbienteId, ambienteDaRota, rotaDoAmbiente } from './ambientes';

/** O corpo que viaja: o que foi clicado (planeta, estação, agente, tarefa, cartão). Posição em pixels da tela de partida. */
export interface CorpoViajante {
  x: number;
  y: number;
  /** Raio visível em px. */
  r: number;
  cor?: [number, number, number];
  /** Peça com alfa (ex.: o planeta); sem ela, vai a esfera de luz na cor do corpo. */
  imagem?: string;
}

export interface PedidoDeViagem {
  /** O corpo clicado: sai do ponto clicado, atravessa a dobra e pousa no mesmo corpo da tela seguinte. */
  corpo?: CorpoViajante;
  /** Ambiente de origem; omitido, vem da rota atual. */
  de?: AmbienteId;
  para: AmbienteId;
  foco?: string | null;
  /** Rota explícita (ganha de `para`+`foco`), para destinos que não são ambiente. */
  rota?: string;
  /**
   * Troca a tela sem navegar (os ambientes dentro do `/universo`): prepara o destino e devolve a função que corta para ele.
   * O shell chama no cruzeiro e corta dentro de uma View Transition.
   */
  trocar?: () => Promise<() => void>;
}

/** Quem hospeda vários ambientes numa rota só (o `/universo`): o HUD mostra o ambiente de dentro e viaja por ele. */
export interface AnfitriaoDeAmbientes {
  atual(): AmbienteId;
  hospeda(id: AmbienteId): boolean;
  ir(id: AmbienteId): void;
}

let anfitriao: AnfitriaoDeAmbientes | null = null;

export function hospedarAmbientes(a: AnfitriaoDeAmbientes): () => void {
  anfitriao = a;
  return () => {
    if (anfitriao === a) anfitriao = null;
  };
}

export function anfitriaoDeAmbientes(): AnfitriaoDeAmbientes | null {
  return anfitriao;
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

let destino: { x: number; y: number; r: number } | null = null;

/** A tela de chegada diz onde o mesmo corpo está (px da janela) assim que a câmera pousa; sem isso, o corpo pousa no centro, para onde a câmera voa. */
export function declararDestino(d: { x: number; y: number; r: number }): void {
  destino = d;
}

export function destinoDeclarado(): { x: number; y: number; r: number } | null {
  return destino;
}

export function limparDestino(): void {
  destino = null;
}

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

/** O shell está montado e encena a viagem (sem ele, `viajar` só navega). */
export function viagemEncenada(): boolean {
  return cena !== null;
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
