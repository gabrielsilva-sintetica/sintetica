// Contrato do Universo (documento completo em docs/integracoes/universo.md): o que é um ambiente, um corpo e um portal.
// Só tipos e constantes: nenhuma conta aqui.
import type { Camera } from './camera';

/** Os ambientes criativos que o /universo hospeda (o próximo que entrar ganha um nome aqui e um adaptador em ambientes/). */
export type IdDoAmbiente = 'galaxia' | 'spider' | 'comercial';

/**
 * A chave de um dado que existe nos dois lados de um portal: `<tipo>:<slug>`.
 *  - `projeto:<slug do projeto>`  (planeta/estação da galáxia = cluster do projeto no mapa)
 *  - `agente:<slug do agente>`    (a lua/estação/diretor da galáxia = o nó da frota no mapa; `agente:spider` é a estação do Spider)
 *  - `empresa:<slug da empresa>`  (a nave, o planeta ou o negócio da empresa na carta comercial; na galáxia o corpo dela é o planeta do projeto do cliente)
 */
export type ChaveDeDado = `${'projeto' | 'agente' | 'empresa'}:${string}`;

export const chaveDeProjeto = (slug: string): ChaveDeDado => `projeto:${slug}`;
export const chaveDeEmpresa = (slug: string): ChaveDeDado => `empresa:${slug}`;
export const chaveDeAgente = (slug: string): ChaveDeDado => `agente:${slug}`;

/** Onde um corpo está agora, em PIXELS DE TELA do palco do ambiente (centro e raio já com o zoom). */
export interface CorpoNaTela {
  x: number;
  y: number;
  raio: number;
}

/**
 * O que cada ambiente expõe ao Universo (por `ref`). O Universo lê `camera()` e `corpo()` a cada quadro, sem callback, para saber
 * se um portal encheu a tela; e usa `aplicarCamera` e `cameraDoCorpo` para chegar e para voar.
 */
export interface AmbienteHandle {
  /** a câmera atual, nas coordenadas do mundo do próprio ambiente */
  camera(): Camera;
  /** põe a câmera; `suave` voa até lá, sem `suave` é corte seco (usado ao chegar de outro ambiente) */
  aplicarCamera(c: Camera, opts?: { suave?: boolean }): void;
  /** o palco em px (0 quando o ambiente ainda não foi medido ou está escondido) */
  tamanho(): { w: number; h: number };
  /** onde está, na tela, o corpo que representa o dado; null se o ambiente não tem esse dado */
  corpo(chave: ChaveDeDado): CorpoNaTela | null;
  /** a câmera que enquadra o corpo ocupando `ocupacao` (0 a 1) do menor lado do palco; null se não existe */
  cameraDoCorpo(chave: ChaveDeDado, ocupacao?: number): Camera | null;
  /** o enquadramento que mostra o ambiente inteiro (o de abertura) */
  cameraDeTudo(): Camera | null;
  /** os limites de zoom do ambiente (o Universo só devolve a câmera ao ambiente de origem quando se afasta além do quadro de tudo) */
  limites(): { min: number; max: number };
}

/** Os dois lados de um portal. */
export interface LadoDoPortal {
  ambiente: IdDoAmbiente;
  chave: ChaveDeDado;
}

/**
 * Um portal liga dois corpos que representam o MESMO dado. Não existe passagem decorativa: `dado` diz qual dado justifica a
 * ligação e `porque` é a frase que a tela mostra quando o portal está em foco.
 */
export interface Portal {
  id: string;
  dado: { tipo: 'projeto' | 'agente' | 'empresa'; slug: string; nome: string };
  a: LadoDoPortal;
  b: LadoDoPortal;
  porque: string;
}

/** A descrição de um ambiente para o menu e para o texto de foco. */
export interface DescricaoDoAmbiente {
  id: IdDoAmbiente;
  nome: string;
  resumo: string;
}

export const AMBIENTES: DescricaoDoAmbiente[] = [
  { id: 'galaxia', nome: 'Galáxia da frota', resumo: 'Os planetas dos clientes, as estações dos projetos da Sintetica, o cinturão dos especialistas e o Vega no centro.' },
  { id: 'spider', nome: 'Mapa do Spider', resumo: 'Empresas, projetos, todas as tarefas, a frota e as aranhas reais da teia.' },
  { id: 'comercial', nome: 'Carta comercial', resumo: 'A rota dos negócios: as naves em cada etapa do funil, o porto dos ganhos e os planetas dos clientes ativos.' },
];

export const nomeDoAmbiente = (id: IdDoAmbiente) => AMBIENTES.find((a) => a.id === id)?.nome ?? id;

// ---------------------------------------------------------------- viagem (ganchos para o chat Transições)

/** Nome do evento disparado em `window` a cada viagem entre ambientes (início e fim). Quem anima ouve este evento. */
export const EVENTO_DE_VIAGEM = 'universo:viajar';
/** Disparado enquanto um portal se aproxima do centro (`progresso` de 0 a 1): sons, HUD e brilho podem seguir. */
export const EVENTO_DE_APROXIMACAO = 'universo:aproximando';

export type DirecaoDaViagem = 'entrar' | 'sair' | 'saltar';

export interface DetalheDaViagem {
  fase: 'inicio' | 'fim';
  /** entrar = zoom para dentro de um portal; sair = zoom para fora de volta ao ambiente de origem; saltar = menu ou ?foco= (sem portal) */
  direcao: DirecaoDaViagem;
  de: IdDoAmbiente;
  para: IdDoAmbiente;
  /** o portal usado (null no salto) */
  portal: Portal | null;
  duracaoMs: number;
}

export interface DetalheDaAproximacao {
  portal: Portal;
  de: IdDoAmbiente;
  progresso: number;
}
